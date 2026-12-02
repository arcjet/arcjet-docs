package main

import (
	"context"
	"fmt"
	"sync"

	"github.com/arcjet/arcjet-go/redact"
)

func example(ctx context.Context) error {
	// Number each distinct email, so every value has its own replacement and
	// the replacement reveals nothing about the value. Redact returns
	// redact.ErrNotReversible when one replacement stands for different
	// values.
	var mu sync.Mutex
	emails := map[string]string{}

	r, err := redact.New(ctx, redact.Options{
		Replace: func(entity, plaintext string) (string, bool) {
			if entity != redact.EntityEmail {
				return "", false
			}
			mu.Lock()
			defer mu.Unlock()
			replacement, ok := emails[plaintext]
			if !ok {
				replacement = fmt.Sprintf("<email %d>", len(emails)+1)
				emails[plaintext] = replacement
			}
			return replacement, true
		},
	})
	if err != nil {
		return err
	}
	defer r.Close(ctx)
	_, _, err = r.Redact(ctx, "Contact me at test@example.com")
	return err
}
