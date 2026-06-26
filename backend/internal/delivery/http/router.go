package http

import (
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"github.com/salesview/detect-qr/internal/delivery/http/handler"
	"github.com/salesview/detect-qr/internal/delivery/http/middleware"
	"github.com/salesview/detect-qr/internal/delivery/websocket"
	"github.com/salesview/detect-qr/pkg/jwtutil"
)

// RouterDeps bundles all handler and middleware dependencies.
type RouterDeps struct {
	Auth    *handler.AuthHandler
	QR      *handler.QRHandler
	Barcode *handler.BarcodeHandler
	Scanner *handler.ScannerHandler
	History *handler.HistoryHandler
	WSHub   *websocket.Hub
	JWT     *jwtutil.Manager
	UploadDir string
}

// NewRouter builds and returns the Gin engine.
func NewRouter(deps RouterDeps) *gin.Engine {
	r := gin.New()
	r.Use(gin.Logger(), gin.Recovery())

	// ── CORS ──────────────────────────────────────────────────
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000", "http://frontend:3000"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	// ── Global rate limit ─────────────────────────────────────
	r.Use(middleware.RateLimit(100, time.Minute))

	// Serve generated media files directly from the upload directory.
	if deps.UploadDir != "" {
		r.Static("/uploads", deps.UploadDir)
	}

	// ── Health check ──────────────────────────────────────────
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// ── WebSocket ─────────────────────────────────────────────
	r.GET("/ws/scanner", deps.WSHub.ServeWS)

	api := r.Group("/api")

	// ── Auth (public) ─────────────────────────────────────────
	auth := api.Group("/auth")
	{
		auth.POST("/register", deps.Auth.Register)
		auth.POST("/login", deps.Auth.Login)
		auth.GET("/me", middleware.Auth(deps.JWT), deps.Auth.Profile)
	}

	// ── QR ────────────────────────────────────────────────────
	qr := api.Group("/qr")
	qr.Use(middleware.RateLimit(30, time.Minute))
	{
		qr.POST("/generate", middleware.OptionalAuth(deps.JWT), deps.QR.Generate)
		qr.GET("/:id", deps.QR.GetByID)
		qr.GET("", middleware.Auth(deps.JWT), deps.QR.List)
	}

	// ── Barcode ───────────────────────────────────────────────
	bc := api.Group("/barcode")
	bc.Use(middleware.RateLimit(30, time.Minute))
	{
		bc.POST("/generate", middleware.OptionalAuth(deps.JWT), deps.Barcode.Generate)
		bc.GET("/:id", deps.Barcode.GetByID)
		bc.GET("", middleware.Auth(deps.JWT), deps.Barcode.List)
	}

	// ── Scanner (upload) ──────────────────────────────────────
	scanner := api.Group("/scanner")
	{
		scanner.POST("/upload", middleware.OptionalAuth(deps.JWT), deps.Scanner.ScanUpload)
	}

	// ── History ───────────────────────────────────────────────
	history := api.Group("/history")
	history.Use(middleware.Auth(deps.JWT))
	{
		history.GET("/scans", deps.History.ListScans)
		history.GET("/qr", deps.History.ListQRCodes)
		history.GET("/barcodes", deps.History.ListBarcodes)
	}

	return r
}
