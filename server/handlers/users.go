package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"

	"plastex-server/db"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

// ── /api/users ─────────────────────────────────────────────────────────────

func Users(w http.ResponseWriter, r *http.Request) {
	claims, ok := ValidateToken(r)
	if !ok { writeJSON(w, 401, map[string]string{"error": "No autorizado"}); return }
	if role, _ := claims["role"].(string); role != "admin" {
		writeJSON(w, 403, map[string]string{"error": "Acceso denegado"}); return
	}
	switch r.Method {
	case http.MethodGet:  listUsers(w)
	case http.MethodPost: createUser(w, r, claims)
	default:              writeJSON(w, 405, map[string]string{"error": "método no permitido"})
	}
}

func listUsers(w http.ResponseWriter) {
	rows, err := db.PG.Query(
		`SELECT id, email, name, role, initials, COALESCE(avatar,''), active, created_at
		 FROM users ORDER BY created_at ASC`,
	)
	if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }
	defer rows.Close()

	type safeUser struct {
		ID        int    `json:"id"`
		Email     string `json:"email"`
		Name      string `json:"name"`
		Role      string `json:"role"`
		Initials  string `json:"initials"`
		Avatar    string `json:"avatar"`
		Active    bool   `json:"active"`
		CreatedAt string `json:"createdAt"`
	}
	var users []safeUser
	for rows.Next() {
		var u safeUser
		rows.Scan(&u.ID, &u.Email, &u.Name, &u.Role, &u.Initials, &u.Avatar, &u.Active, &u.CreatedAt)
		users = append(users, u)
	}
	if users == nil { users = []safeUser{} }
	writeJSON(w, 200, users)
}

func createUser(w http.ResponseWriter, r *http.Request, adminClaims jwt.MapClaims) {
	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
		Name     string `json:"name"`
		Role     string `json:"role"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSON(w, 400, map[string]string{"error": "JSON inválido"}); return
	}
	body.Email = strings.TrimSpace(strings.ToLower(body.Email))
	if body.Email == "" || body.Password == "" || body.Name == "" {
		writeJSON(w, 400, map[string]string{"error": "Email, contraseña y nombre son requeridos"}); return
	}
	if len(body.Password) < 6 {
		writeJSON(w, 400, map[string]string{"error": "Contraseña mínimo 6 caracteres"}); return
	}

	initials := buildInitials(body.Name)
	if !map[string]bool{"admin": true, "inventario": true, "reportes": true}[body.Role] {
		body.Role = "inventario"
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(body.Password), bcrypt.DefaultCost)
	if err != nil { writeJSON(w, 500, map[string]string{"error": "Error interno"}); return }

	var newID int
	err = db.PG.QueryRow(
		`INSERT INTO users (email, password_hash, name, role, initials, active)
		 VALUES ($1, $2, $3, $4, $5, TRUE) RETURNING id`,
		body.Email, string(hash), body.Name, body.Role, initials,
	).Scan(&newID)
	if err != nil {
		if strings.Contains(err.Error(), "unique") || strings.Contains(err.Error(), "duplicate") {
			writeJSON(w, 409, map[string]string{"error": "Ya existe un usuario con ese correo"})
		} else {
			writeJSON(w, 500, map[string]string{"error": err.Error()})
		}
		return
	}

	adminName, _  := adminClaims["name"].(string)
	adminEmail, _ := adminClaims["email"].(string)
	go pgAudit(adminEmail, adminName, "CREAR_USUARIO", body.Email,
		fmt.Sprintf("Nuevo usuario: %s, Rol: %s", body.Name, body.Role), r.RemoteAddr)

	writeJSON(w, 201, map[string]any{"id": newID, "initials": initials})
}

// ── /api/users/update ──────────────────────────────────────────────────────

func UpdateUser(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPut {
		writeJSON(w, 405, map[string]string{"error": "método no permitido"}); return
	}
	claims, ok := ValidateToken(r)
	if !ok { writeJSON(w, 401, map[string]string{"error": "No autorizado"}); return }
	if role, _ := claims["role"].(string); role != "admin" {
		writeJSON(w, 403, map[string]string{"error": "Solo el administrador puede realizar esta acción"}); return
	}

	var body struct {
		TargetEmail string `json:"targetEmail"`
		Name        string `json:"name"`
		NewEmail    string `json:"newEmail"`
		Password    string `json:"password"`
		Role        string `json:"role"`
		Active      *bool  `json:"active"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSON(w, 400, map[string]string{"error": "JSON inválido"}); return
	}

	adminName, _  := claims["name"].(string)
	adminEmail, _ := claims["email"].(string)
	modified := 0

	if body.Name != "" {
		initials := buildInitials(body.Name)
		res, err := db.PG.Exec(`UPDATE users SET name=$1, initials=$2, updated_at=NOW() WHERE email=$3`,
			body.Name, initials, body.TargetEmail)
		if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }
		n, _ := res.RowsAffected(); modified += int(n)
	}
	if body.NewEmail != "" {
		newEmail := strings.ToLower(strings.TrimSpace(body.NewEmail))
		res, err := db.PG.Exec(`UPDATE users SET email=$1, updated_at=NOW() WHERE email=$2`, newEmail, body.TargetEmail)
		if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }
		n, _ := res.RowsAffected(); modified += int(n)
		go pgAudit(adminEmail, adminName, "CAMBIAR_EMAIL", body.TargetEmail,
			"Nuevo email: "+newEmail, r.RemoteAddr)
	}
	if body.Role != "" {
		res, err := db.PG.Exec(`UPDATE users SET role=$1, updated_at=NOW() WHERE email=$2`, body.Role, body.TargetEmail)
		if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }
		n, _ := res.RowsAffected(); modified += int(n)
	}
	if body.Active != nil {
		res, err := db.PG.Exec(`UPDATE users SET active=$1, updated_at=NOW() WHERE email=$2`, *body.Active, body.TargetEmail)
		if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }
		n, _ := res.RowsAffected(); modified += int(n)
		action := "ACTIVAR_USUARIO"
		if !*body.Active { action = "DESACTIVAR_USUARIO" }
		go pgAudit(adminEmail, adminName, action, body.TargetEmail, "", r.RemoteAddr)
	}
	if body.Password != "" {
		if len(body.Password) < 6 {
			writeJSON(w, 400, map[string]string{"error": "Contraseña mínimo 6 caracteres"}); return
		}
		hash, err := bcrypt.GenerateFromPassword([]byte(body.Password), bcrypt.DefaultCost)
		if err != nil { writeJSON(w, 500, map[string]string{"error": "Error interno"}); return }
		res, err := db.PG.Exec(`UPDATE users SET password_hash=$1, updated_at=NOW() WHERE email=$2`,
			string(hash), body.TargetEmail)
		if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }
		n, _ := res.RowsAffected(); modified += int(n)
		go pgAudit(adminEmail, adminName, "CAMBIAR_CONTRASEÑA", body.TargetEmail,
			"Contraseña actualizada por administrador (no se almacena)", r.RemoteAddr)
	}

	writeJSON(w, 200, map[string]any{"modifiedCount": modified})
}

// ── /api/users/profile ─────────────────────────────────────────────────────

func UpdateProfile(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPut {
		writeJSON(w, 405, map[string]string{"error": "método no permitido"}); return
	}
	claims, ok := ValidateToken(r)
	if !ok { writeJSON(w, 401, map[string]string{"error": "No autorizado"}); return }

	var body struct {
		Name     string `json:"name"`
		Initials string `json:"initials"`
		Avatar   string `json:"avatar"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeJSON(w, 400, map[string]string{"error": "JSON inválido"}); return
	}
	email, _ := claims["email"].(string)
	_, err := db.PG.Exec(
		`UPDATE users SET name=$1, initials=$2, avatar=$3, updated_at=NOW() WHERE email=$4`,
		body.Name, body.Initials, body.Avatar, email,
	)
	if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }
	writeJSON(w, 200, map[string]string{"ok": "true", "name": body.Name, "initials": body.Initials})
}

// ── /api/audit ─────────────────────────────────────────────────────────────

func AuditLog(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		writeJSON(w, 405, map[string]string{"error": "método no permitido"}); return
	}
	claims, ok := ValidateToken(r)
	if !ok { writeJSON(w, 401, map[string]string{"error": "No autorizado"}); return }
	if role, _ := claims["role"].(string); role != "admin" {
		writeJSON(w, 403, map[string]string{"error": "Acceso denegado"}); return
	}

	rows, err := db.PG.Query(
		`SELECT id, admin_email, admin_name, action, target_user,
		        COALESCE(detail,''), COALESCE(ip_address,''), created_at
		 FROM audit_log ORDER BY created_at DESC LIMIT 100`,
	)
	if err != nil { writeJSON(w, 500, map[string]string{"error": err.Error()}); return }
	defer rows.Close()

	type entry struct {
		ID         int    `json:"id"`
		AdminEmail string `json:"adminEmail"`
		AdminName  string `json:"adminName"`
		Action     string `json:"action"`
		TargetUser string `json:"targetUser"`
		Detail     string `json:"detail"`
		IP         string `json:"ip"`
		CreatedAt  string `json:"createdAt"`
	}
	var logs []entry
	for rows.Next() {
		var e entry
		rows.Scan(&e.ID, &e.AdminEmail, &e.AdminName, &e.Action, &e.TargetUser, &e.Detail, &e.IP, &e.CreatedAt)
		logs = append(logs, e)
	}
	if logs == nil { logs = []entry{} }
	writeJSON(w, 200, logs)
}

// ── helpers ────────────────────────────────────────────────────────────────

func buildInitials(name string) string {
	words := strings.Fields(name)
	initials := ""
	for _, w := range words {
		if len(w) > 0 { initials += strings.ToUpper(string(w[0])) }
	}
	if len(initials) > 2 { initials = initials[:2] }
	return initials
}

func pgAudit(adminEmail, adminName, action, targetUser, detail, ip string) {
	db.PG.Exec(
		`INSERT INTO audit_log (admin_email, admin_name, action, target_user, detail, ip_address)
		 VALUES ($1, $2, $3, $4, $5, $6)`,
		adminEmail, adminName, action, targetUser, detail, ip,
	)
}

