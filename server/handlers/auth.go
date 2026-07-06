package handlers

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"os"
	"strings"
	"time"

	"plastex-server/db"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

func jwtSecret() []byte {
	s := os.Getenv("JWT_SECRET")
	if s == "" {
		s = "plastex-dev-secret-cambia-en-produccion"
	}
	return []byte(s)
}

// ── /api/auth/login ────────────────────────────────────────────────────────

func Login(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, 405, map[string]string{"error": "método no permitido"})
		return
	}

	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSON(w, 400, map[string]string{"error": "JSON inválido"})
		return
	}
	body.Email = strings.TrimSpace(strings.ToLower(body.Email))
	if body.Email == "" || body.Password == "" {
		writeJSON(w, 400, map[string]string{"error": "Correo y contraseña son requeridos"})
		return
	}

	// Buscar usuario en PostgreSQL
	var (
		id           int
		passwordHash string
		name         string
		role         string
		initials     string
		avatar       sql.NullString
		active       bool
	)
	err := db.PG.QueryRow(
		`SELECT id, password_hash, name, role, initials, avatar, active
		 FROM users WHERE email = $1`, body.Email,
	).Scan(&id, &passwordHash, &name, &role, &initials, &avatar, &active)

	if err == sql.ErrNoRows || err != nil {
		writeJSON(w, 401, map[string]string{"error": "Credenciales incorrectas"})
		return
	}
	if !active {
		writeJSON(w, 401, map[string]string{"error": "Cuenta inactiva. Contacta al administrador."})
		return
	}
	if err := bcrypt.CompareHashAndPassword([]byte(passwordHash), []byte(body.Password)); err != nil {
		writeJSON(w, 401, map[string]string{"error": "Credenciales incorrectas"})
		return
	}

	// JWT — expira en 8 horas
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"sub":      id,
		"email":    body.Email,
		"name":     name,
		"role":     role,
		"initials": initials,
		"avatar":   avatar.String,
		"exp":      time.Now().Add(8 * time.Hour).Unix(),
		"iat":      time.Now().Unix(),
	})
	tokenStr, err := token.SignedString(jwtSecret())
	if err != nil {
		writeJSON(w, 500, map[string]string{"error": "Error generando sesión"})
		return
	}

	// Registrar sesión en PostgreSQL
	go func() {
		db.PG.Exec(
			`INSERT INTO sessions (user_id, token_hash, ip_address, expires_at)
			 VALUES ($1, $2, $3, $4)`,
			id, tokenStr[:32], r.RemoteAddr, time.Now().Add(8*time.Hour),
		)
	}()

	writeJSON(w, 200, map[string]any{
		"token": tokenStr,
		"user": map[string]any{
			"email":    body.Email,
			"name":     name,
			"role":     role,
			"initials": initials,
			"avatar":   avatar.String,
		},
	})
}

// ── /api/auth/me ───────────────────────────────────────────────────────────

func Me(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSON(w, 405, map[string]string{"error": "método no permitido"})
		return
	}
	claims, ok := ValidateToken(r)
	if !ok {
		writeJSON(w, 401, map[string]string{"error": "Token inválido o expirado"})
		return
	}
	writeJSON(w, 200, map[string]any{
		"email":    claims["email"],
		"name":     claims["name"],
		"role":     claims["role"],
		"initials": claims["initials"],
		"avatar":   claims["avatar"],
	})
}

// ── ValidateToken ──────────────────────────────────────────────────────────

func ValidateToken(r *http.Request) (jwt.MapClaims, bool) {
	authHeader := r.Header.Get("Authorization")
	if !strings.HasPrefix(authHeader, "Bearer ") {
		return nil, false
	}
	tokenStr := strings.TrimPrefix(authHeader, "Bearer ")
	token, err := jwt.Parse(tokenStr, func(t *jwt.Token) (any, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, jwt.ErrSignatureInvalid
		}
		return jwtSecret(), nil
	})
	if err != nil || !token.Valid {
		return nil, false
	}
	claims, ok := token.Claims.(jwt.MapClaims)
	return claims, ok
}
