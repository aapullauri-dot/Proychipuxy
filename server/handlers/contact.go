package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"strings"
	"time"

	"plastex-server/db"

	"go.mongodb.org/mongo-driver/v2/bson"
)

type ContactMessage struct {
	ID        bson.ObjectID `bson:"_id,omitempty" json:"_id,omitempty"`
	Name      string        `bson:"name"          json:"name"`
	Email     string        `bson:"email"         json:"email"`
	Phone     string        `bson:"phone"         json:"phone"`
	Company   string        `bson:"company"       json:"company"`
	Subject   string        `bson:"subject"       json:"subject"`
	Message   string        `bson:"message"       json:"message"`
	CreatedAt string        `bson:"createdAt"     json:"createdAt"`
}

func Contact(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSON(w, http.StatusMethodNotAllowed, map[string]string{"error": "método no permitido"})
		return
	}

	var msg ContactMessage
	if err := json.NewDecoder(r.Body).Decode(&msg); err != nil {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "JSON inválido"})
		return
	}

	// Validaciones básicas
	msg.Name    = strings.TrimSpace(msg.Name)
	msg.Email   = strings.TrimSpace(msg.Email)
	msg.Message = strings.TrimSpace(msg.Message)

	if msg.Name == "" || msg.Email == "" || msg.Message == "" {
		writeJSON(w, http.StatusBadRequest, map[string]string{"error": "Nombre, correo y mensaje son requeridos"})
		return
	}

	msg.CreatedAt = time.Now().Format("2006-01-02 15:04:05")

	c, cancel := ctx()
	defer cancel()

	_, err := db.Col("contact_messages").InsertOne(c, msg)
	if err != nil {
		log.Printf("Error guardando mensaje de contacto: %v", err)
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "Error al enviar el mensaje"})
		return
	}

	log.Printf("📩 Mensaje de contacto recibido de %s <%s>", msg.Name, msg.Email)
	writeJSON(w, http.StatusOK, map[string]string{"message": "Mensaje enviado correctamente"})
}
