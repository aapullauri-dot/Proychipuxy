package db

import (
	"database/sql"
	"log"
	"os"
	"time"

	_ "github.com/lib/pq"
)

var PG *sql.DB

func ConnectPostgres() {
	dsn := os.Getenv("POSTGRES_DSN")
	if dsn == "" {
		dsn = "host=postgres port=5432 user=plastex password=plastex123 dbname=plastex_users sslmode=disable"
	}

	var err error
	// Reintentar hasta 15 veces — Postgres tarda en arrancar
	for i := 0; i < 15; i++ {
		PG, err = sql.Open("postgres", dsn)
		if err == nil {
			if pingErr := PG.Ping(); pingErr == nil {
				break
			}
		}
		log.Printf("⏳ Esperando PostgreSQL... intento %d/15", i+1)
		time.Sleep(2 * time.Second)
	}
	if err != nil {
		log.Fatalf("❌ No se pudo conectar a PostgreSQL: %v", err)
	}
	if err = PG.Ping(); err != nil {
		log.Fatalf("❌ PostgreSQL no responde: %v", err)
	}

	PG.SetMaxOpenConns(25)
	PG.SetMaxIdleConns(5)
	PG.SetConnMaxLifetime(5 * time.Minute)

	log.Println("✅ Conectado a PostgreSQL — base de datos: plastex_users")
	createPostgresTables()
}

func createPostgresTables() {
	queries := []string{
		// Tabla de usuarios
		`CREATE TABLE IF NOT EXISTS users (
			id         SERIAL PRIMARY KEY,
			email      VARCHAR(255) UNIQUE NOT NULL,
			password_hash VARCHAR(255) NOT NULL,
			name       VARCHAR(255) NOT NULL,
			role       VARCHAR(50)  NOT NULL DEFAULT 'inventario',
			initials   VARCHAR(5)   NOT NULL DEFAULT '',
			avatar     TEXT         DEFAULT '',
			active     BOOLEAN      NOT NULL DEFAULT TRUE,
			created_at TIMESTAMP    NOT NULL DEFAULT NOW(),
			updated_at TIMESTAMP    NOT NULL DEFAULT NOW()
		)`,

		// Tabla de sesiones activas
		`CREATE TABLE IF NOT EXISTS sessions (
			id         SERIAL PRIMARY KEY,
			user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
			token_hash VARCHAR(255) NOT NULL,
			ip_address VARCHAR(50),
			user_agent TEXT,
			created_at TIMESTAMP NOT NULL DEFAULT NOW(),
			expires_at TIMESTAMP NOT NULL
		)`,

		// Tabla de auditoría
		`CREATE TABLE IF NOT EXISTS audit_log (
			id          SERIAL PRIMARY KEY,
			admin_email VARCHAR(255) NOT NULL,
			admin_name  VARCHAR(255) NOT NULL,
			action      VARCHAR(100) NOT NULL,
			target_user VARCHAR(255) NOT NULL,
			detail      TEXT,
			ip_address  VARCHAR(50),
			created_at  TIMESTAMP NOT NULL DEFAULT NOW()
		)`,
	}

	for _, q := range queries {
		if _, err := PG.Exec(q); err != nil {
			log.Printf("⚠️  Error creando tabla PostgreSQL: %v", err)
		}
	}
	log.Println("✅ Tablas PostgreSQL listas")
}
