package websocket

import (
	"context"
	"encoding/base64"
	"fmt"
	"net"
)

// decodeBase64Frame decodes a base64-encoded image string into raw bytes.
// The payload may optionally include a data URI prefix (data:image/...;base64,).
func decodeBase64Frame(payload string) ([]byte, error) {
	if len(payload) == 0 {
		return nil, fmt.Errorf("empty payload")
	}

	// Strip data URI prefix if present.
	for i := 0; i < len(payload); i++ {
		if payload[i] == ',' {
			payload = payload[i+1:]
			break
		}
	}

	decoded, err := base64.StdEncoding.DecodeString(payload)
	if err != nil {
		// Try URL-safe variant.
		decoded, err = base64.URLEncoding.DecodeString(payload)
		if err != nil {
			return nil, fmt.Errorf("base64 decode: %w", err)
		}
	}

	return decoded, nil
}

// netConn wraps net.Conn with a Context so the scanner usecase can carry a
// per-request context when processing frames.
type netConn struct {
	net.Conn
	ctx context.Context
}
