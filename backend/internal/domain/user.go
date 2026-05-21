package domain

import (
	"time"

	"github.com/google/uuid"
)

// User represents an application account.
type User struct {
	ID           uuid.UUID `json:"id"            gorm:"type:uuid;primaryKey;default:gen_random_uuid()"`
	Name         string    `json:"name"          gorm:"not null"`
	Email        string    `json:"email"         gorm:"uniqueIndex;not null"`
	PasswordHash string    `json:"-"             gorm:"not null"`
	Role         string    `json:"role"          gorm:"default:'user'"`
	IsActive     bool      `json:"is_active"     gorm:"default:true"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// RegisterRequest contains the fields required to create a new user account.
type RegisterRequest struct {
	Name     string `json:"name"     binding:"required,min=2,max=255"`
	Email    string `json:"email"    binding:"required,email"`
	Password string `json:"password" binding:"required,min=8"`
}

// LoginRequest contains credentials for authentication.
type LoginRequest struct {
	Email    string `json:"email"    binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

// AuthResponse is returned on successful login or registration.
type AuthResponse struct {
	Token string `json:"token"`
	User  *User  `json:"user"`
}
