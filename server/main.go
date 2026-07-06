package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"time"

	"plastex-server/db"
	"plastex-server/handlers"
	"plastex-server/seed"

	"github.com/rs/cors"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" { port = "8080" }

	// ── Conexiones a bases de datos ───────────────────────────────────────
	db.Connect()          // MongoDB  — inventario, movimientos, notificaciones
	db.ConnectPostgres()  // PostgreSQL — usuarios, sesiones, auditoría

	// ── Seeds ─────────────────────────────────────────────────────────────
	ctx, cancel := context.WithTimeout(context.Background(), 60*time.Second)
	defer cancel()
	seed.SeedPostgresUsers(ctx) // usuarios en PostgreSQL
	seed.Run()                  // datos de inventario en MongoDB

	// ── Rutas ─────────────────────────────────────────────────────────────
	mux := http.NewServeMux()

	// Auth (PostgreSQL)
	mux.HandleFunc("/api/auth/login",       handlers.Login)
	mux.HandleFunc("/api/auth/me",          handlers.Me)

	// Usuarios y auditoría (PostgreSQL)
	mux.HandleFunc("/api/users",            handlers.Users)
	mux.HandleFunc("/api/users/update",     handlers.UpdateUser)
	mux.HandleFunc("/api/users/profile",    handlers.UpdateProfile)
	mux.HandleFunc("/api/audit",            handlers.AuditLog)

	// Inventario (MongoDB)
	mux.HandleFunc("/api/inventory",        handlers.Inventory)
	mux.HandleFunc("/api/inventory/restock",handlers.Restock)
	mux.HandleFunc("/api/movements",        handlers.Movements)
	mux.HandleFunc("/api/notifications",    handlers.Notifications)
	mux.HandleFunc("/api/reconstructions",  handlers.Reconstructions)
	mux.HandleFunc("/api/reports",          handlers.Reports)
	mux.HandleFunc("/api/contact",          handlers.Contact)
	mux.HandleFunc("/health",               handlers.Health)

	// Frontend SPA
	distDir := "./dist"
	fs := http.FileServer(http.Dir(distDir))
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		if _, err := os.Stat(distDir + r.URL.Path); os.IsNotExist(err) {
			http.ServeFile(w, r, distDir+"/index.html")
			return
		}
		fs.ServeHTTP(w, r)
	})

	handler := cors.New(cors.Options{
		AllowedOrigins: []string{"*"},
		AllowedMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowedHeaders: []string{"Content-Type", "Authorization"},
	}).Handler(mux)

	log.Printf("🚀 PLASTEX en http://0.0.0.0:%s", port)
	log.Println("📦 MongoDB  → inventario, movimientos, notificaciones")
	log.Println("🐘 PostgreSQL → usuarios, sesiones, auditoría")
	if err := http.ListenAndServe(":"+port, handler); err != nil {
		log.Fatalf("Error: %v", err)
	}
}
