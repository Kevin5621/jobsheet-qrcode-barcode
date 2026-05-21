package handler

import (
	"strconv"

	"github.com/gin-gonic/gin"

	"github.com/salesview/detect-qr/internal/delivery/http/middleware"
	"github.com/salesview/detect-qr/internal/usecase"
	"github.com/salesview/detect-qr/pkg/response"
)

// HistoryHandler exposes history query endpoints.
type HistoryHandler struct {
	uc *usecase.HistoryUsecase
}

// NewHistoryHandler creates a HistoryHandler.
func NewHistoryHandler(uc *usecase.HistoryUsecase) *HistoryHandler {
	return &HistoryHandler{uc: uc}
}

// ListScans godoc
// GET /api/history/scans
func (h *HistoryHandler) ListScans(c *gin.Context) {
	userID, _ := middleware.GetUserID(c)
	scanType := c.Query("type")
	source := c.Query("source")
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "20"))

	result, err := h.uc.ListScans(c.Request.Context(), userID, scanType, source, page, pageSize)
	if err != nil {
		response.InternalError(c, "failed to retrieve history")
		return
	}

	response.OK(c, result)
}

// ListQRCodes godoc
// GET /api/history/qr
func (h *HistoryHandler) ListQRCodes(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, "not authenticated")
		return
	}

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "20"))

	items, total, err := h.uc.ListQRCodes(c.Request.Context(), userID, page, pageSize)
	if err != nil {
		response.InternalError(c, "failed to retrieve QR history")
		return
	}

	response.OK(c, gin.H{
		"items":     items,
		"total":     total,
		"page":      page,
		"page_size": pageSize,
	})
}

// ListBarcodes godoc
// GET /api/history/barcodes
func (h *HistoryHandler) ListBarcodes(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, "not authenticated")
		return
	}

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "20"))

	items, total, err := h.uc.ListBarcodes(c.Request.Context(), userID, page, pageSize)
	if err != nil {
		response.InternalError(c, "failed to retrieve barcode history")
		return
	}

	response.OK(c, gin.H{
		"items":     items,
		"total":     total,
		"page":      page,
		"page_size": pageSize,
	})
}
