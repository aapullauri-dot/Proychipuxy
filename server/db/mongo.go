package db

import (
	"context"
	"log"
	"os"
	"time"

	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

var Client *mongo.Client
var Database *mongo.Database

func Connect() {
	uri := os.Getenv("MONGO_URI")
	if uri == "" {
		uri = "mongodb://mongo:27017"
	}

	dbName := os.Getenv("MONGO_DB")
	if dbName == "" {
		dbName = "plastex"
	}

	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()

	client, err := mongo.Connect(options.Client().ApplyURI(uri))
	if err != nil {
		log.Fatalf("❌ Error conectando a MongoDB: %v", err)
	}

	// Ping para verificar conexión
	if err := client.Ping(ctx, nil); err != nil {
		log.Fatalf("❌ MongoDB no responde: %v", err)
	}

	Client = client
	Database = client.Database(dbName)
	log.Printf("✅ Conectado a MongoDB — base de datos: %s", dbName)
}

func Col(name string) *mongo.Collection {
	return Database.Collection(name)
}
