package handler

import (
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"github.com/salesview/detect-qr/internal/delivery/http/middleware"
	"github.com/salesview/detect-qr/internal/domain"
	"github.com/salesview/detect-qr/internal/usecase"
	"github.com/salesview/detect-qr/pkg/response"
)

// BarcodeHandler exposes barcode generation endpoints.
type BarcodeHandler struct {
	uc *usecase.BarcodeUsecase
}

// NewBarcodeHandler creates a BarcodeHandler.
func NewBarcodeHandler(uc *usecase.BarcodeUsecase) *BarcodeHandler {
	return &BarcodeHandler{uc: uc}
}

// Generate godoc
// POST /api/barcode/generate
func (h *BarcodeHandler) Generate(c *gin.Context) {
	var req domain.GenerateBarcodeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	var userID *uuid.UUID
	if uid, ok := middleware.GetUserID(c); ok {
		parsed, err := uuid.Parse(uid)
		if err == nil {
			userID = &parsed
		}
	}

	record, err := h.uc.Generate(c.Request.Context(), &req, userID)
	if err != nil {
		response.InternalError(c, "barcode generation failed: "+err.Error())
		return
	}

	response.Created(c, record)
}

// GetByID godoc
// GET /api/barcode/:id
func (h *BarcodeHandler) GetByID(c *gin.Context) {
	id := c.Param("id")
	record, err := h.uc.GetByID(c.Request.Context(), id)
	if err != nil || record == nil {
		response.NotFound(c, "barcode not found")
		return
	}
	response.OK(c, record)
}

// List godoc
// GET /api/barcode
func (h *BarcodeHandler) List(c *gin.Context) {
	userID, ok := middleware.GetUserID(c)
	if !ok {
		response.Unauthorized(c, "not authenticated")
		return
	}

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "20"))

	uid, err := uuid.Parse(userID)
	if err != nil {
		response.BadRequest(c, "invalid user")
		return
	}

	items, total, err := h.uc.ListByUser(c.Request.Context(), uid, page, pageSize)
	if err != nil {
		response.InternalError(c, "failed to list barcodes")
		return
	}

	response.OK(c, gin.H{
		"items":     items,
		"total":     total,
		"page":      page,
		"page_size": pageSize,
	})
}
