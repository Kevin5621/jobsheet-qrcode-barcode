package websocket

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"

	"github.com/salesview/detect-qr/internal/usecase"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024 * 64,
	WriteBufferSize: 1024 * 16,
	CheckOrigin: func(r *http.Request) bool {
		// Allow all origins in development; tighten for production via env.
		return true
	},
}

// Client represents a single connected WebSocket scanner session.
type Client struct {
	conn    *websocket.Conn
	send    chan []byte
	userID  *string
	hub     *Hub
}

// Hub manages the set of active scanner clients.
type Hub struct {
	clients    map[*Client]struct{}
	mu         sync.RWMutex
	scannerUC  *usecase.ScannerUsecase
}

// NewHub creates a new WebSocket hub.
func NewHub(scannerUC *usecase.ScannerUsecase) *Hub {
	return &Hub{
		clients:   make(map[*Client]struct{}),
		scannerUC: scannerUC,
	}
}

// ServeWS upgrades an HTTP connection to WebSocket and registers the client.
func (h *Hub) ServeWS(c *gin.Context) {
	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.Printf("ws: upgrade error: %v", err)
		return
	}

	var userID *string
	if uid, exists := c.Get("userID"); exists {
		if s, ok := uid.(string); ok {
			userID = &s
		}
	}

	client := &Client{
		conn:   conn,
		send:   make(chan []byte, 64),
		userID: userID,
		hub:    h,
	}

	h.register(client)
	go client.writePump()
	go client.readPump(h)
}

func (h *Hub) register(c *Client) {
	h.mu.Lock()
	defer h.mu.Unlock()
	h.clients[c] = struct{}{}
}

func (h *Hub) unregister(c *Client) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if _, ok := h.clients[c]; ok {
		delete(h.clients, c)
		close(c.send)
	}
}

// IncomingMessage is the wire format sent by the frontend for each frame.
type IncomingMessage struct {
	Type    string `json:"type"`   // "frame"
	Payload string `json:"payload"` // base64-encoded image bytes
}

// OutgoingMessage is the wire format returned per scan result.
type OutgoingMessage struct {
	Type      string      `json:"type"` // "result" | "error" | "ack"
	Payload   interface{} `json:"payload"`
	Timestamp time.Time   `json:"timestamp"`
}

// readPump processes inbound messages from the client.
func (c *Client) readPump(h *Hub) {
	defer func() {
		h.unregister(c)
		c.conn.Close()
	}()

	c.conn.SetReadLimit(10 << 20) // 10 MB max frame size
	c.conn.SetReadDeadline(time.Now().Add(60 * time.Second))
	c.conn.SetPongHandler(func(string) error {
		c.conn.SetReadDeadline(time.Now().Add(60 * time.Second))
		return nil
	})

	for {
		_, msgBytes, err := c.conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("ws: read error: %v", err)
			}
			break
		}

		var msg IncomingMessage
		if err = json.Unmarshal(msgBytes, &msg); err != nil {
			c.sendError("invalid message format")
			continue
		}

		if msg.Type != "frame" {
			c.sendError("unsupported message type: " + msg.Type)
			continue
		}

		// Decode base64 image payload.
		imgBytes, err := decodeBase64Frame(msg.Payload)
		if err != nil {
			c.sendError("invalid image payload: " + err.Error())
			continue
		}

		result, err := h.scannerUC.ProcessFrame(context.Background(), imgBytes, c.userID)
		if err != nil {
			c.sendError("scan failed: " + err.Error())
			continue
		}

		out, _ := json.Marshal(OutgoingMessage{
			Type:      "result",
			Payload:   result,
			Timestamp: time.Now().UTC(),
		})
		c.send <- out
	}
}

// writePump delivers queued outbound messages to the client.
func (c *Client) writePump() {
	ticker := time.NewTicker(54 * time.Second)
	defer func() {
		ticker.Stop()
		c.conn.Close()
	}()

	for {
		select {
		case msg, ok := <-c.send:
			c.conn.SetWriteDeadline(time.Now().Add(10 * time.Second))
			if !ok {
				c.conn.WriteMessage(websocket.CloseMessage, []byte{})
				return
			}
			if err := c.conn.WriteMessage(websocket.TextMessage, msg); err != nil {
				return
			}

		case <-ticker.C:
			c.conn.SetWriteDeadline(time.Now().Add(10 * time.Second))
			if err := c.conn.WriteMessage(websocket.PingMessage, nil); err != nil {
				return
			}
		}
	}
}

func (c *Client) sendError(msg string) {
	out, _ := json.Marshal(OutgoingMessage{
		Type:      "error",
		Payload:   msg,
		Timestamp: time.Now().UTC(),
	})
	select {
	case c.send <- out:
	default:
	}
}
