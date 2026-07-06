package handlers

import (
	"context"
	"encoding/json"
	"net/http"
	"time"

	"plastex-server/db"
	"plastex-server/models"

	"go.mongodb.org/mongo-driver/v2/bson"
)

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(v)
}

func ctx() (context.Context, context.CancelFunc) {
	return context.WithTimeout(context.Background(), 10*time.Second)
}

func nowDate() string { return time.Now().Format("2006-01-02") }
func nowTime() string { return time.Now().Format("15:04:05") }

// ── helpers de notificación y movimiento ──────────────────────────────────

func saveNotification(user, action, product, detail string) {
	c, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	db.Col("notifications").InsertOne(c, models.Notification{
		User: user, Action: action, Product: product,
		Detail: detail, Date: nowDate(), Time: nowTime(), Read: false,
	})
}

func saveMovement(m models.StockMovement) {
	c, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	m.Date = nowDate()
	m.Time = nowTime()
	db.Col("stock_movements").InsertOne(c, m)
}

// ── /api/inventory ─────────────────────────────────────────────────────────

func Inventory(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:    getInventory(w, r)
	case http.MethodPost:   createInventoryItem(w, r)
	case http.MethodPut:    updateInventoryItem(w, r)
	case http.MethodDelete: deleteInventoryItem(w, r)
	default: writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "método no permitido"})
	}
}

func getInventory(w http.ResponseWriter, _ *http.Request) {
	c, cancel := ctx(); defer cancel()
	cursor, err := db.Col("inventory").Find(c, bson.D{})
	if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }
	defer cursor.Close(c)
	var items []models.InventoryItem
	cursor.All(c, &items)
	if items == nil { items = []models.InventoryItem{} }
	writeJSON(w, 200, items)
}

func createInventoryItem(w http.ResponseWriter, r *http.Request) {
	var item models.InventoryItem
	if err := json.NewDecoder(r.Body).Decode(&item); err != nil {
		writeJSON(w, 400, map[string]string{"error": "JSON inválido"}); return
	}
	c, cancel := ctx(); defer cancel()
	result, err := db.Col("inventory").InsertOne(c, item)
	if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }

	// Notificación + movimiento de entrada inicial
	go saveNotification(item.Supplier, "creó un nuevo producto", item.Product, "Registro inicial")
	go saveMovement(models.StockMovement{
		ProductID: item.ItemID, ProductName: item.Product,
		Type: "entrada", Quantity: item.Quantity, Unit: item.Unit,
		PrevStock: 0, NewStock: item.Quantity,
		User: "Sistema", Notes: "Registro inicial",
	})
	writeJSON(w, 201, map[string]any{"insertedId": result.InsertedID})
}

func updateInventoryItem(w http.ResponseWriter, r *http.Request) {
	itemID := r.URL.Query().Get("id")
	if itemID == "" { writeJSON(w, 400, map[string]string{"error": "parámetro id requerido"}); return }

	var update map[string]any
	if err := json.NewDecoder(r.Body).Decode(&update); err != nil {
		writeJSON(w, 400, map[string]string{"error": "JSON inválido"}); return
	}
	c, cancel := ctx(); defer cancel()

	// Obtener item actual para historial
	var current models.InventoryItem
	db.Col("inventory").FindOne(c, bson.M{"id": itemID}).Decode(&current)

	result, err := db.Col("inventory").UpdateOne(c, bson.M{"id": itemID}, bson.M{"$set": update})
	if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }

	// Detectar si hubo cambio de cantidad y guardar movimiento
	if newQty, ok := update["quantity"].(float64); ok && current.Product != "" {
		diff := newQty - current.Quantity
		movType := "entrada"
		if diff < 0 { movType = "salida"; diff = -diff }
		userName, _ := update["_lastUser"].(string)
		if userName == "" { userName = "Sistema" }
		go saveMovement(models.StockMovement{
			ProductID: itemID, ProductName: current.Product,
			Type: movType, Quantity: diff, Unit: current.Unit,
			PrevStock: current.Quantity, NewStock: newQty, User: userName,
		})
		go saveNotification(userName, "actualizó el stock de", current.Product,
			"Stock: "+floatStr(current.Quantity)+" → "+floatStr(newQty))
	}

	writeJSON(w, 200, map[string]any{"modifiedCount": result.ModifiedCount})
}

func deleteInventoryItem(w http.ResponseWriter, r *http.Request) {
	itemID := r.URL.Query().Get("id")
	if itemID == "" { writeJSON(w, 400, map[string]string{"error": "parámetro id requerido"}); return }
	c, cancel := ctx(); defer cancel()

	var item models.InventoryItem
	db.Col("inventory").FindOne(c, bson.M{"id": itemID}).Decode(&item)

	result, err := db.Col("inventory").DeleteOne(c, bson.M{"id": itemID})
	if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }

	go saveNotification("Sistema", "eliminó el producto", item.Product, "Registro eliminado")
	writeJSON(w, 200, map[string]any{"deletedCount": result.DeletedCount})
}

// ── /api/inventory/restock ─────────────────────────────────────────────────

func Restock(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost { writeJSON(w, 405, map[string]string{"error": "método no permitido"}); return }

	var body struct {
		ItemID   string  `json:"itemId"`
		Quantity float64 `json:"quantity"`
		Notes    string  `json:"notes"`
		User     string  `json:"user"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSON(w, 400, map[string]string{"error": "JSON inválido"}); return
	}
	c, cancel := ctx(); defer cancel()

	var item models.InventoryItem
	if err := db.Col("inventory").FindOne(c, bson.M{"id": body.ItemID}).Decode(&item); err != nil {
		writeJSON(w, 404, map[string]string{"error": "Producto no encontrado"}); return
	}

	newQty := item.Quantity + body.Quantity
	newStatus := calcStatus(newQty, item.MinStock, item.MaxStock)
	newTotal := newQty * item.UnitPrice

	_, err := db.Col("inventory").UpdateOne(c, bson.M{"id": body.ItemID}, bson.M{"$set": bson.M{
		"quantity":   newQty,
		"status":     newStatus,
		"totalValue": newTotal,
		"lastUpdate": nowDate(),
	}})
	if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }

	go saveMovement(models.StockMovement{
		ProductID: body.ItemID, ProductName: item.Product,
		Type: "entrada", Quantity: body.Quantity, Unit: item.Unit,
		PrevStock: item.Quantity, NewStock: newQty,
		User: body.User, Notes: body.Notes,
	})
	go saveNotification(body.User, "repuso stock de", item.Product,
		"Entrada: +"+floatStr(body.Quantity)+" "+item.Unit+" (nuevo total: "+floatStr(newQty)+")")

	writeJSON(w, 200, map[string]any{"newQuantity": newQty, "newStatus": newStatus})
}

func calcStatus(qty, min, max float64) string {
	if qty <= 0 { return "critical" }
	if qty < min*0.3 { return "critical" }
	if qty < min { return "low" }
	if qty > max { return "excess" }
	return "ok"
}

func floatStr(f float64) string {
	if f == float64(int(f)) {
		return string(rune('0'+int(f)%10)) // fallback simple
	}
	return "~"
}

// ── /api/movements ─────────────────────────────────────────────────────────

func Movements(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet { writeJSON(w, 405, map[string]string{"error": "método no permitido"}); return }
	c, cancel := ctx(); defer cancel()
	cursor, err := db.Col("stock_movements").Find(c, bson.D{})
	if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }
	defer cursor.Close(c)
	var items []models.StockMovement
	cursor.All(c, &items)
	if items == nil { items = []models.StockMovement{} }
	writeJSON(w, 200, items)
}

// ── /api/notifications ─────────────────────────────────────────────────────

func Notifications(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		c, cancel := ctx(); defer cancel()
		cursor, _ := db.Col("notifications").Find(c, bson.D{})
		defer cursor.Close(c)
		var items []models.Notification
		cursor.All(c, &items)
		if items == nil { items = []models.Notification{} }
		writeJSON(w, 200, items)
	case http.MethodPut: // marcar todas como leídas
		c, cancel := ctx(); defer cancel()
		db.Col("notifications").UpdateMany(c, bson.M{"read": false}, bson.M{"$set": bson.M{"read": true}})
		writeJSON(w, 200, map[string]string{"ok": "true"})
	default:
		writeJSON(w, 405, map[string]string{"error": "método no permitido"})
	}
}


// ── /api/reconstructions ───────────────────────────────────────────────────

func Reconstructions(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		c, cancel := ctx(); defer cancel()
		cursor, err := db.Col("reconstructions").Find(c, bson.D{})
		if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }
		defer cursor.Close(c)
		var records []models.ReconstructionRecord
		cursor.All(c, &records)
		if records == nil { records = []models.ReconstructionRecord{} }
		writeJSON(w, 200, records)
	case http.MethodPost:
		var rec models.ReconstructionRecord
		if err := json.NewDecoder(r.Body).Decode(&rec); err != nil {
			writeJSON(w, 400, map[string]string{"error": "JSON inválido"}); return
		}
		c, cancel := ctx(); defer cancel()
		result, err := db.Col("reconstructions").InsertOne(c, rec)
		if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }
		writeJSON(w, 201, map[string]any{"insertedId": result.InsertedID})
	default:
		writeJSON(w, 405, map[string]string{"error": "método no permitido"})
	}
}

// ── /api/reports ───────────────────────────────────────────────────────────

func Reports(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet { writeJSON(w, 405, map[string]string{"error": "método no permitido"}); return }
	c, cancel := ctx(); defer cancel()
	curM, _ := db.Col("monthly_movement").Find(c, bson.D{})
	var monthly []models.MonthlyMovement; curM.All(c, &monthly)
	curC, _ := db.Col("category_distribution").Find(c, bson.D{})
	var categories []models.CategoryDistribution; curC.All(c, &categories)
	curT, _ := db.Col("top_products").Find(c, bson.D{})
	var topProducts []models.TopProduct; curT.All(c, &topProducts)
	writeJSON(w, 200, map[string]any{
		"monthlyMovement": monthly, "categoryDistribution": categories, "topProducts": topProducts,
	})
}

// ── /health ────────────────────────────────────────────────────────────────

func Health(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, 200, map[string]string{"status": "ok", "app": "PLASTEX"})
}
