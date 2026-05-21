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

// QRHandler exposes QR code generation endpoints.
type QRHandler struct {
	uc *usecase.QRUsecase
}

// NewQRHandler creates a QRHandler.
func NewQRHandler(uc *usecase.QRUsecase) *QRHandler {
	return &QRHandler{uc: uc}
}

// Generate godoc
// POST /api/qr/generate
func (h *QRHandler) Generate(c *gin.Context) {
	var req domain.GenerateQRRequest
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
		response.InternalError(c, "QR generation failed: "+err.Error())
		return
	}

	response.Created(c, record)
}

// GetByID godoc
// GET /api/qr/:id
func (h *QRHandler) GetByID(c *gin.Context) {
	id := c.Param("id")
	record, err := h.uc.GetByID(c.Request.Context(), id)
	if err != nil || record == nil {
		response.NotFound(c, "QR code not found")
		return
	}
	response.OK(c, record)
}

// List godoc
// GET /api/qr
func (h *QRHandler) List(c *gin.Context) {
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
		response.InternalError(c, "failed to list QR codes")
		return
	}

	response.OK(c, gin.H{
		"items":      items,
		"total":      total,
		"page":       page,
		"page_size":  pageSize,
	})
}
