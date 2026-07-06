package seed

import (
	"context"
	"log"
	"time"

	"plastex-server/db"
	"plastex-server/models"
)

func Run() {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	seedInventory(ctx)
	seedReconstructions(ctx)
	seedMonthlyMovement(ctx)
	seedCategoryDistribution(ctx)
	seedTopProducts(ctx)

	log.Println("✅ Seed completado")
}

func seedInventory(ctx context.Context) {
	col := db.Col("inventory")
	count, _ := col.CountDocuments(ctx, map[string]any{})
	if count > 0 {
		log.Println("📦 Inventario ya existe, omitiendo seed")
		return
	}

	items := []any{
		models.InventoryItem{ItemID: "INV-001", Product: "Pallet Plástico 4 Entradas 1200x1000", SKU: "PAL-4E-1200", Category: "Pallets", Quantity: 245, MinStock: 50, MaxStock: 500, Location: "Bodega A-1", LastUpdate: "2026-06-18", Status: "ok", UnitPrice: 75, TotalValue: 18375, Supplier: "Plásticos del Norte", Unit: "unidad"},
		models.InventoryItem{ItemID: "INV-002", Product: "Gaveta Industrial GI-45 Azul", SKU: "GAV-45L-AZ", Category: "Gavetas", Quantity: 89, MinStock: 100, MaxStock: 300, Location: "Bodega A-2", LastUpdate: "2026-06-19", Status: "low", UnitPrice: 55, TotalValue: 4895, Supplier: "InduPlast S.A.", Unit: "unidad"},
		models.InventoryItem{ItemID: "INV-003", Product: "Balde Industrial 20L con Tapa", SKU: "BAL-20L-T", Category: "Baldes", Quantity: 12, MinStock: 50, MaxStock: 200, Location: "Bodega B-1", LastUpdate: "2026-06-20", Status: "critical", UnitPrice: 18, TotalValue: 216, Supplier: "EcoPlast EC", Unit: "unidad"},
		models.InventoryItem{ItemID: "INV-004", Product: "Tanque Vertical 2000L", SKU: "TAN-2000V", Category: "Tanques", Quantity: 34, MinStock: 20, MaxStock: 100, Location: "Bodega C-1", LastUpdate: "2026-06-17", Status: "ok", UnitPrice: 320, TotalValue: 10880, Supplier: "TanquePlast", Unit: "unidad"},
		models.InventoryItem{ItemID: "INV-005", Product: "Caja Agrícola CA-30 Naranja", SKU: "CAJ-30-NA", Category: "Cajas Agrícolas", Quantity: 580, MinStock: 100, MaxStock: 600, Location: "Bodega A-3", LastUpdate: "2026-06-18", Status: "excess", UnitPrice: 12, TotalValue: 6960, Supplier: "AgroPlast EC", Unit: "unidad"},
		models.InventoryItem{ItemID: "INV-006", Product: "Contenedor IBC 1000L", SKU: "IBC-1000", Category: "Contenedores", Quantity: 8, MinStock: 15, MaxStock: 60, Location: "Bodega D-1", LastUpdate: "2026-06-15", Status: "critical", UnitPrice: 450, TotalValue: 3600, Supplier: "ContainerPlast", Unit: "unidad"},
		models.InventoryItem{ItemID: "INV-007", Product: "Pallet Plástico Semipesado 1200x800", SKU: "PAL-SP-1200", Category: "Pallets", Quantity: 167, MinStock: 50, MaxStock: 400, Location: "Bodega A-1", LastUpdate: "2026-06-20", Status: "ok", UnitPrice: 55, TotalValue: 9185, Supplier: "Plásticos del Norte", Unit: "unidad"},
		models.InventoryItem{ItemID: "INV-008", Product: "Gaveta Apilable GA-20 Roja", SKU: "GAV-20L-RJ", Category: "Gavetas", Quantity: 203, MinStock: 80, MaxStock: 350, Location: "Bodega A-2", LastUpdate: "2026-06-19", Status: "ok", UnitPrice: 35, TotalValue: 7105, Supplier: "InduPlast S.A.", Unit: "unidad"},
		models.InventoryItem{ItemID: "INV-009", Product: "Balde Industrial 12L sin Tapa", SKU: "BAL-12L", Category: "Baldes", Quantity: 145, MinStock: 60, MaxStock: 300, Location: "Bodega B-1", LastUpdate: "2026-06-18", Status: "ok", UnitPrice: 12, TotalValue: 1740, Supplier: "EcoPlast EC", Unit: "unidad"},
		models.InventoryItem{ItemID: "INV-010", Product: "Tanque Horizontal 5000L", SKU: "TAN-5000H", Category: "Tanques", Quantity: 6, MinStock: 10, MaxStock: 30, Location: "Bodega C-2", LastUpdate: "2026-06-16", Status: "low", UnitPrice: 780, TotalValue: 4680, Supplier: "TanquePlast", Unit: "unidad"},
		models.InventoryItem{ItemID: "INV-011", Product: "Caja Agrícola Ventilada CV-15", SKU: "CAJ-V15", Category: "Cajas Agrícolas", Quantity: 312, MinStock: 100, MaxStock: 500, Location: "Bodega A-3", LastUpdate: "2026-06-20", Status: "ok", UnitPrice: 8.5, TotalValue: 2652, Supplier: "AgroPlast EC", Unit: "unidad"},
		models.InventoryItem{ItemID: "INV-012", Product: "Tote Flexitank 500L", SKU: "TOT-500", Category: "Contenedores", Quantity: 22, MinStock: 20, MaxStock: 80, Location: "Bodega D-1", LastUpdate: "2026-06-17", Status: "ok", UnitPrice: 185, TotalValue: 4070, Supplier: "ContainerPlast", Unit: "unidad"},
		models.InventoryItem{ItemID: "INV-013", Product: "Geomembrana HDPE 1mm 5x10m", SKU: "GEO-HDPE-1", Category: "Geomembranas", Quantity: 18, MinStock: 10, MaxStock: 50, Location: "Bodega E-1", LastUpdate: "2026-06-14", Status: "ok", UnitPrice: 120, TotalValue: 2160, Supplier: "MembranaPlast", Unit: "rollo"},
		models.InventoryItem{ItemID: "INV-014", Product: "Cajón Cosechero Industrial CC-50", SKU: "CCO-50", Category: "Cajas Agrícolas", Quantity: 44, MinStock: 50, MaxStock: 200, Location: "Bodega A-3", LastUpdate: "2026-06-18", Status: "low", UnitPrice: 28, TotalValue: 1232, Supplier: "AgroPlast EC", Unit: "unidad"},
		models.InventoryItem{ItemID: "INV-015", Product: "Pallet Plástico Exportación 1200x1000 Pesado", SKU: "PAL-EXP-PES", Category: "Pallets", Quantity: 73, MinStock: 30, MaxStock: 200, Location: "Bodega A-1", LastUpdate: "2026-06-19", Status: "ok", UnitPrice: 95, TotalValue: 6935, Supplier: "Plásticos del Norte", Unit: "unidad"},
	}

	_, err := col.InsertMany(ctx, items)
	if err != nil {
		log.Printf("⚠️  Error insertando inventario: %v", err)
		return
	}
	log.Printf("📦 Inventario: %d items insertados", len(items))
}

func seedReconstructions(ctx context.Context) {
	col := db.Col("reconstructions")
	count, _ := col.CountDocuments(ctx, map[string]any{})
	if count > 0 {
		log.Println("🔧 Reconstrucciones ya existen, omitiendo seed")
		return
	}

	records := []any{
		models.ReconstructionRecord{RecordID: "REC-005", Date: "2026-06-20", BaseInventory: "INV-SNAPSHOT-MAY", CreatedBy: "Carlos Mendoza", ChangesCount: 8, TotalVariation: "+12.4%", Status: "completed"},
		models.ReconstructionRecord{RecordID: "REC-004", Date: "2026-05-15", BaseInventory: "INV-SNAPSHOT-ABR", CreatedBy: "Ana Gutiérrez", ChangesCount: 5, TotalVariation: "-3.2%", Status: "completed"},
		models.ReconstructionRecord{RecordID: "REC-003", Date: "2026-04-10", BaseInventory: "INV-SNAPSHOT-MAR", CreatedBy: "Carlos Mendoza", ChangesCount: 11, TotalVariation: "+8.7%", Status: "completed"},
		models.ReconstructionRecord{RecordID: "REC-002", Date: "2026-03-08", BaseInventory: "INV-SNAPSHOT-FEB", CreatedBy: "Luis Torres", ChangesCount: 4, TotalVariation: "-1.5%", Status: "completed"},
		models.ReconstructionRecord{RecordID: "REC-001", Date: "2026-02-05", BaseInventory: "INV-SNAPSHOT-ENE", CreatedBy: "Ana Gutiérrez", ChangesCount: 7, TotalVariation: "+5.1%", Status: "completed"},
	}

	_, err := col.InsertMany(ctx, records)
	if err != nil {
		log.Printf("⚠️  Error insertando reconstrucciones: %v", err)
		return
	}
	log.Printf("🔧 Reconstrucciones: %d registros insertados", len(records))
}

func seedMonthlyMovement(ctx context.Context) {
	col := db.Col("monthly_movement")
	count, _ := col.CountDocuments(ctx, map[string]any{})
	if count > 0 {
		return
	}

	rows := []any{
		models.MonthlyMovement{Month: "Ene", Entradas: 420, Salidas: 380, Stock: 1240},
		models.MonthlyMovement{Month: "Feb", Entradas: 380, Salidas: 410, Stock: 1210},
		models.MonthlyMovement{Month: "Mar", Entradas: 510, Salidas: 460, Stock: 1260},
		models.MonthlyMovement{Month: "Abr", Entradas: 445, Salidas: 390, Stock: 1315},
		models.MonthlyMovement{Month: "May", Entradas: 490, Salidas: 520, Stock: 1285},
		models.MonthlyMovement{Month: "Jun", Entradas: 360, Salidas: 290, Stock: 1355},
	}
	col.InsertMany(ctx, rows)
	log.Println("📊 Movimientos mensuales insertados")
}

func seedCategoryDistribution(ctx context.Context) {
	col := db.Col("category_distribution")
	count, _ := col.CountDocuments(ctx, map[string]any{})
	if count > 0 {
		return
	}

	rows := []any{
		models.CategoryDistribution{Name: "Pallets", Value: 485, Fill: "#2563EB"},
		models.CategoryDistribution{Name: "Gavetas", Value: 292, Fill: "#16A34A"},
		models.CategoryDistribution{Name: "Cajas Agrícolas", Value: 936, Fill: "#F59E0B"},
		models.CategoryDistribution{Name: "Baldes", Value: 157, Fill: "#8B5CF6"},
		models.CategoryDistribution{Name: "Tanques", Value: 40, Fill: "#06B6D4"},
		models.CategoryDistribution{Name: "Contenedores", Value: 30, Fill: "#EF4444"},
	}
	col.InsertMany(ctx, rows)
	log.Println("🥧 Distribución por categoría insertada")
}

func seedTopProducts(ctx context.Context) {
	col := db.Col("top_products")
	count, _ := col.CountDocuments(ctx, map[string]any{})
	if count > 0 {
		return
	}

	rows := []any{
		models.TopProduct{Product: "Caja Agrícola CA-30", Movement: 94},
		models.TopProduct{Product: "Pallet 4 Entradas", Movement: 78},
		models.TopProduct{Product: "Gaveta GA-20 Roja", Movement: 65},
		models.TopProduct{Product: "Balde 12L", Movement: 58},
		models.TopProduct{Product: "Caja Ventilada CV-15", Movement: 52},
	}
	col.InsertMany(ctx, rows)
	log.Println("🏆 Top productos insertados")
}


