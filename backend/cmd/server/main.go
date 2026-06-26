package main

import (
	"context"
	"fmt"
	"log"
	nethttp "net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	httpdelivery "github.com/salesview/detect-qr/internal/delivery/http"
	"github.com/salesview/detect-qr/internal/delivery/http/handler"
	"github.com/salesview/detect-qr/internal/delivery/websocket"
	"github.com/salesview/detect-qr/internal/repository"
	"github.com/salesview/detect-qr/internal/usecase"
	"github.com/salesview/detect-qr/pkg/config"
	"github.com/salesview/detect-qr/pkg/database"
	"github.com/salesview/detect-qr/pkg/jwtutil"
	"github.com/salesview/detect-qr/pkg/opencv"
	"github.com/salesview/detect-qr/pkg/storage"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config: %v", err)
	}

	// ── Database ──────────────────────────────────────────────
	db, err := database.Connect(cfg)
	if err != nil {
		log.Fatalf("database: %v", err)
	}

	// ── Storage ───────────────────────────────────────────────
	store, err := storage.NewService(cfg.App.UploadDir, "/uploads")
	if err != nil {
		log.Fatalf("storage: %v", err)
	}

	// ── JWT ───────────────────────────────────────────────────
	jwtMgr := jwtutil.NewManager(cfg.JWT.Secret, cfg.JWT.JWTExpiry())

	// ── OpenCV ────────────────────────────────────────────────
	cvScanner := opencv.NewScanner()
	defer cvScanner.Close()

	// ── Repositories ─────────────────────────────────────────
	userRepo    := repository.NewUserRepository(db)
	qrRepo      := repository.NewQRRepository(db)
	barcodeRepo := repository.NewBarcodeRepository(db)
	historyRepo := repository.NewHistoryRepository(db)

	// ── Usecases ──────────────────────────────────────────────
	authUC    := usecase.NewAuthUsecase(userRepo, jwtMgr)
	qrUC      := usecase.NewQRUsecase(qrRepo, store)
	barcodeUC := usecase.NewBarcodeUsecase(barcodeRepo, store)
	scannerUC := usecase.NewScannerUsecase(historyRepo, cvScanner)
	historyUC := usecase.NewHistoryUsecase(historyRepo, qrRepo, barcodeRepo)

	// ── Handlers ──────────────────────────────────────────────
	wsHub := websocket.NewHub(scannerUC)

	deps := httpdelivery.RouterDeps{
		Auth:      handler.NewAuthHandler(authUC),
		QR:        handler.NewQRHandler(qrUC),
		Barcode:   handler.NewBarcodeHandler(barcodeUC),
		Scanner:   handler.NewScannerHandler(scannerUC, store),
		History:   handler.NewHistoryHandler(historyUC),
		WSHub:     wsHub,
		JWT:       jwtMgr,
		UploadDir: cfg.App.UploadDir,
	}

	router := httpdelivery.NewRouter(deps)

	srv := &nethttp.Server{
		Addr:         fmt.Sprintf(":%s", cfg.App.Port),
		Handler:      router,
		ReadTimeout:  30 * time.Second,
		WriteTimeout: 60 * time.Second,
		IdleTimeout:  120 * time.Second,
	}

	// ── Graceful shutdown ─────────────────────────────────────
	go func() {
		log.Printf("server listening on :%s", cfg.App.Port)
		if err = srv.ListenAndServe(); err != nil && err != nethttp.ErrServerClosed {
			log.Fatalf("server: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("shutting down server...")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err = srv.Shutdown(ctx); err != nil {
		log.Fatalf("forced shutdown: %v", err)
	}
	log.Println("server stopped")
}
