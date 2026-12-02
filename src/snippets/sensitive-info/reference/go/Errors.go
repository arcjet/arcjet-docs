package main

import (
	"io"
	"log"
	"net/http"
	"os"

	"github.com/arcjet/arcjet-go"
	"github.com/arcjet/arcjet-go/sensitiveinfo/rampart"
)

var backend = must(rampart.New(rampart.Options{}))

var aj = must(arcjet.NewClient(arcjet.Config{
	Key: os.Getenv("ARCJET_KEY"),
	Rules: []arcjet.Rule{
		arcjet.SensitiveInfo(arcjet.SensitiveInfoOptions{
			Mode:    arcjet.ModeLive,
			Deny:    []arcjet.EntityType{arcjet.SensitiveInfoEmail},
			Backend: backend,
		}),
	},
}))

func handler(w http.ResponseWriter, r *http.Request) {
	message, err := io.ReadAll(r.Body)
	if err != nil {
		// A partial body would be scanned as if it were complete.
		http.Error(w, "bad request", http.StatusBadRequest)
		return
	}
	decision, err := aj.Protect(r.Context(), r, arcjet.WithSensitiveInfoValue(string(message)))
	if err != nil {
		log.Printf("arcjet: %v", err)
	}
	if err != nil || decision.IsErrored() {
		// Arcjet couldn't screen the text, so fail closed.
		http.Error(w, "service unavailable", http.StatusServiceUnavailable)
		return
	}
	if decision.IsDenied() {
		http.Error(w, "bad request", http.StatusBadRequest)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func must[T any](v T, err error) T {
	if err != nil {
		log.Fatal(err)
	}
	return v
}
