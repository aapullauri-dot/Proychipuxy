package models

import "go.mongodb.org/mongo-driver/v2/bson"

type InventoryItem struct {
	ID          bson.ObjectID `bson:"_id,omitempty"  json:"_id,omitempty"`
	ItemID      string        `bson:"id"             json:"id"`
	Product     string        `bson:"product"        json:"product"`
	SKU         string        `bson:"sku"            json:"sku"`
	Category    string        `bson:"category"       json:"category"`
	Quantity    float64       `bson:"quantity"       json:"quantity"`
	MinStock    float64       `bson:"minStock"       json:"minStock"`
	MaxStock    float64       `bson:"maxStock"       json:"maxStock"`
	Location    string        `bson:"location"       json:"location"`
	LastUpdate  string        `bson:"lastUpdate"     json:"lastUpdate"`
	Status      string        `bson:"status"         json:"status"`
	UnitPrice   float64       `bson:"unitPrice"      json:"unitPrice"`
	TotalValue  float64       `bson:"totalValue"     json:"totalValue"`
	Supplier    string        `bson:"supplier"       json:"supplier"`
	Unit        string        `bson:"unit"           json:"unit"`
}

type ReconstructionRecord struct {
	ID             bson.ObjectID `bson:"_id,omitempty"  json:"_id,omitempty"`
	RecordID       string        `bson:"id"             json:"id"`
	Date           string        `bson:"date"           json:"date"`
	BaseInventory  string        `bson:"baseInventory"  json:"baseInventory"`
	CreatedBy      string        `bson:"createdBy"      json:"createdBy"`
	ChangesCount   int           `bson:"changesCount"   json:"changesCount"`
	TotalVariation string        `bson:"totalVariation" json:"totalVariation"`
	Status         string        `bson:"status"         json:"status"`
}

type MonthlyMovement struct {
	ID       bson.ObjectID `bson:"_id,omitempty" json:"_id,omitempty"`
	Month    string        `bson:"month"         json:"month"`
	Entradas int           `bson:"entradas"      json:"entradas"`
	Salidas  int           `bson:"salidas"       json:"salidas"`
	Stock    int           `bson:"stock"         json:"stock"`
}

type CategoryDistribution struct {
	ID    bson.ObjectID `bson:"_id,omitempty" json:"_id,omitempty"`
	Name  string        `bson:"name"          json:"name"`
	Value int           `bson:"value"         json:"value"`
	Fill  string        `bson:"fill"          json:"fill"`
}

type TopProduct struct {
	ID       bson.ObjectID `bson:"_id,omitempty" json:"_id,omitempty"`
	Product  string        `bson:"product"       json:"product"`
	Movement int           `bson:"movement"      json:"movement"`
}

type User struct {
	ID           bson.ObjectID `bson:"_id,omitempty" json:"_id,omitempty"`
	Email        string        `bson:"email"         json:"email"`
	PasswordHash string        `bson:"passwordHash"  json:"-"`
	Name         string        `bson:"name"          json:"name"`
	Role         string        `bson:"role"          json:"role"`
	Initials     string        `bson:"initials"      json:"initials"`
	Avatar       string        `bson:"avatar"        json:"avatar"`
	Active       bool          `bson:"active"        json:"active"`
}

// StockMovement — historial de entradas/salidas
type StockMovement struct {
	ID          bson.ObjectID `bson:"_id,omitempty"  json:"_id,omitempty"`
	ProductID   string        `bson:"productId"      json:"productId"`
	ProductName string        `bson:"productName"    json:"productName"`
	Type        string        `bson:"type"           json:"type"`    // entrada | salida
	Quantity    float64       `bson:"quantity"       json:"quantity"`
	Unit        string        `bson:"unit"           json:"unit"`
	PrevStock   float64       `bson:"prevStock"      json:"prevStock"`
	NewStock    float64       `bson:"newStock"       json:"newStock"`
	User        string        `bson:"user"           json:"user"`
	UserEmail   string        `bson:"userEmail"      json:"userEmail"`
	Date        string        `bson:"date"           json:"date"`
	Time        string        `bson:"time"           json:"time"`
	Notes       string        `bson:"notes"          json:"notes"`
}

// Notification — actividad del sistema
type Notification struct {
	ID        bson.ObjectID `bson:"_id,omitempty" json:"_id,omitempty"`
	User      string        `bson:"user"          json:"user"`
	Action    string        `bson:"action"        json:"action"`
	Product   string        `bson:"product"       json:"product"`
	Detail    string        `bson:"detail"        json:"detail"`
	Date      string        `bson:"date"          json:"date"`
	Time      string        `bson:"time"          json:"time"`
	Read      bool          `bson:"read"          json:"read"`
}
