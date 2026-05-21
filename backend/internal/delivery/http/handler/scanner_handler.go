package handler

import (
	"io"
	"net/http"
	"os"
	"path/filepath"

	"github.com/gin-gonic/gin"

	"github.com/salesview/detect-qr/internal/delivery/http/middleware"
	"github.com/salesview/detect-qr/internal/usecase"
	"github.com/salesview/detect-qr/pkg/response"
	"github.com/salesview/detect-qr/pkg/storage"
)

// ScannerHandler exposes image-upload scanning endpoints (WebSocket scanning is
// handled separately by the WebSocket hub).
type ScannerHandler struct {
	uc      *usecase.ScannerUsecase
	storage *storage.Service
}

// NewScannerHandler creates a ScannerHandler.
func NewScannerHandler(uc *usecase.ScannerUsecase, store *storage.Service) *ScannerHandler {
	return &ScannerHandler{uc: uc, storage: store}
}

// ScanUpload godoc
// POST /api/scanner/upload
// Accepts a multipart image upload and returns decoded codes.
func (h *ScannerHandler) ScanUpload(c *gin.Context) {
	file, header, err := c.Request.FormFile("image")
	if err != nil {
		response.BadRequest(c, "image file is required")
		return
	}
	defer file.Close()

	// Validate MIME type (only images are accepted).
	const maxSize = 10 << 20 // 10 MB
	if header.Size > maxSize {
		response.BadRequest(c, "image exceeds 10 MB limit")
		return
	}

	imgBytes, err := io.ReadAll(io.LimitReader(file, maxSize))
	if err != nil {
		response.InternalError(c, "failed to read uploaded file")
		return
	}

	// Validate that the content is actually an image.
	mime := http.DetectContentType(imgBytes)
	if mime != "image/jpeg" && mime != "image/png" && mime != "image/gif" && mime != "image/webp" {
		response.BadRequest(c, "unsupported file type: "+mime)
		return
	}

	var userIDPtr *string
	if uid, ok := middleware.GetUserID(c); ok {
		userIDPtr = &uid
	}

	// Save temporarily so the scanner can use the path-based API when needed.
	tmpFile, err := os.CreateTemp("", "scan_*.png")
	if err != nil {
		response.InternalError(c, "failed to create temp file")
		return
	}
	defer os.Remove(tmpFile.Name())

	if _, err = tmpFile.Write(imgBytes); err != nil {
		response.InternalError(c, "failed to write temp file")
		return
	}
	tmpFile.Close()

	result, err := h.uc.ScanUpload(c.Request.Context(), filepath.Clean(tmpFile.Name()), userIDPtr)
	if err != nil {
		response.InternalError(c, "scan failed: "+err.Error())
		return
	}

	response.OK(c, result)
}
