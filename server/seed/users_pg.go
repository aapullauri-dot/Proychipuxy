package seed

import (
	"context"
	"log"
	"strings"

	"plastex-server/db"
	"golang.org/x/crypto/bcrypt"
)

type seedUser struct {
	Email    string
	Password string
	Name     string
	Role     string
	Initials string
}

var defaultUsers = []seedUser{
	{"admin@plastex.com.ec",     "admin1234",   "Administrador PLASTEX", "admin",      "AD"},
	{"cmendoza@plastex.com.ec",  "Carlos2024!", "Carlos Mendoza",        "inventario", "CM"},
	{"agutierrez@plastex.com.ec","Ana2024!",    "Ana Gutiérrez",         "reportes",   "AG"},
	{"ltorres@plastex.com.ec",   "Luis2024!",   "Luis Torres",           "inventario", "LT"},
}

func SeedPostgresUsers(_ context.Context) {
	var count int
	err := db.PG.QueryRow("SELECT COUNT(*) FROM users").Scan(&count)
	if err != nil {
		log.Printf("⚠️  Error consultando usuarios PG: %v", err)
		return
	}
	if count > 0 {
		log.Println("👤 Usuarios PG ya existen, omitiendo seed")
		return
	}

	for _, u := range defaultUsers {
		hash, err := bcrypt.GenerateFromPassword([]byte(u.Password), bcrypt.DefaultCost)
		if err != nil {
			log.Printf("⚠️  Error hasheando contraseña de %s: %v", u.Email, err)
			continue
		}
		initials := u.Initials
		if initials == "" {
			words := strings.Fields(u.Name)
			for _, w := range words {
				if len(w) > 0 { initials += strings.ToUpper(string(w[0])) }
			}
			if len(initials) > 2 { initials = initials[:2] }
		}

		_, err = db.PG.Exec(
			`INSERT INTO users (email, password_hash, name, role, initials, active)
			 VALUES ($1, $2, $3, $4, $5, TRUE)
			 ON CONFLICT (email) DO NOTHING`,
			u.Email, string(hash), u.Name, u.Role, initials,
		)
		if err != nil {
			log.Printf("⚠️  Error insertando usuario %s: %v", u.Email, err)
		}
	}
	log.Printf("👤 Usuarios PostgreSQL: %d usuarios creados", len(defaultUsers))
}
