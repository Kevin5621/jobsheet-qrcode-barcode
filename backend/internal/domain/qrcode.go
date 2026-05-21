package domain

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/datatypes"
)

// QRCode represents a generated QR code record.
type QRCode struct {
	ID        uuid.UUID      `json:"id"         gorm:"type:uuid;primaryKey;default:gen_random_uuid()"`
	UserID    *uuid.UUID     `json:"user_id"    gorm:"type:uuid"`
	Content   string         `json:"content"    gorm:"not null"`
	Format    string         `json:"format"     gorm:"default:'png'"`
	Size      int            `json:"size"       gorm:"default:256"`
	ImagePath string         `json:"image_path"`
	SVGPath   string         `json:"svg_path"`
	Metadata  datatypes.JSON `json:"metadata"   gorm:"type:jsonb;default:'{}'"`
	CreatedAt time.Time      `json:"created_at"`
}

// GenerateQRRequest is the payload sent by clients to generate a QR code.
type GenerateQRRequest struct {
	Content string `json:"content" binding:"required,url|min=1"`
	Size    int    `json:"size"`
	Format  string `json:"format"`
}
