package main

import (
	"context"
	"crypto/sha256"
	"fmt"

	"github.com/arcjet/arcjet-go/redact"
)

func example(ctx context.Context) error {
	r, err := redact.New(ctx, redact.Options{
		// Each replacement must be unique to its value, or Redact returns
		// redact.ErrNotReversible. A hash of the value is.
		Replace: func(entity, plaintext string) (string, bool) {
			if entity == redact.EntityEmail {
				sum := sha256.Sum256([]byte(plaintext))
				return fmt.Sprintf("<email %x>", sum[:6]), true
			}
			return "", false
		},
	})
	if err != nil {
		return err
	}
	defer r.Close(ctx)
	_, _, err = r.Redact(ctx, "Contact me at test@example.com")
	return err
}
