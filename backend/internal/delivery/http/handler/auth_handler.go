package handler

import (
	"errors"

	"github.com/gin-gonic/gin"

	"github.com/salesview/detect-qr/internal/domain"
	"github.com/salesview/detect-qr/internal/usecase"
	"github.com/salesview/detect-qr/pkg/response"
)

// AuthHandler exposes authentication endpoints.
type AuthHandler struct {
	uc *usecase.AuthUsecase
}

// NewAuthHandler creates an AuthHandler.
func NewAuthHandler(uc *usecase.AuthUsecase) *AuthHandler {
	return &AuthHandler{uc: uc}
}

// Register godoc
// POST /api/auth/register
func (h *AuthHandler) Register(c *gin.Context) {
	var req domain.RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	result, err := h.uc.Register(c.Request.Context(), &req)
	if err != nil {
		if errors.Is(err, usecase.ErrEmailTaken) {
			response.BadRequest(c, err.Error())
			return
		}
		response.InternalError(c, "registration failed")
		return
	}

	response.Created(c, result)
}

// Login godoc
// POST /api/auth/login
func (h *AuthHandler) Login(c *gin.Context) {
	var req domain.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		response.BadRequest(c, err.Error())
		return
	}

	result, err := h.uc.Login(c.Request.Context(), &req)
	if err != nil {
		if errors.Is(err, usecase.ErrInvalidCreds) {
			response.Unauthorized(c, err.Error())
			return
		}
		response.InternalError(c, "login failed")
		return
	}

	response.OK(c, result)
}

// Profile godoc
// GET /api/auth/me
func (h *AuthHandler) Profile(c *gin.Context) {
	userIDVal, _ := c.Get("userID")
	userID, ok := userIDVal.(string)
	if !ok || userID == "" {
		response.Unauthorized(c, "not authenticated")
		return
	}

	user, err := h.uc.GetProfile(c.Request.Context(), userID)
	if err != nil {
		response.NotFound(c, "user not found")
		return
	}

	response.OK(c, user)
}
