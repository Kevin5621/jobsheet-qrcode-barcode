package domain

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/datatypes"
)

// BarcodeType enumerates the supported barcode formats.
type BarcodeType string

const (
	BarcodeTypeCODE128 BarcodeType = "CODE128"
	BarcodeTypeEAN13   BarcodeType = "EAN13"
	BarcodeTypeUPCA    BarcodeType = "UPC-A"
	BarcodeTypeCODE39  BarcodeType = "CODE39"
	BarcodeTypeQR2D    BarcodeType = "QR"
)

// Barcode represents a generated barcode record.
type Barcode struct {
	ID          uuid.UUID      `json:"id"           gorm:"type:uuid;primaryKey;default:gen_random_uuid()"`
	UserID      *uuid.UUID     `json:"user_id"      gorm:"type:uuid"`
	Content     string         `json:"content"      gorm:"not null"`
	BarcodeType string         `json:"barcode_type" gorm:"default:'CODE128'"`
	Format      string         `json:"format"       gorm:"default:'png'"`
	ImagePath   string         `json:"image_path"`
	SVGPath     string         `json:"svg_path"`
	Metadata    datatypes.JSON `json:"metadata"     gorm:"type:jsonb;default:'{}'"`
	CreatedAt   time.Time      `json:"created_at"`
}

// GenerateBarcodeRequest is the payload to generate a barcode.
type GenerateBarcodeRequest struct {
	Content     string `json:"content"      binding:"required"`
	BarcodeType string `json:"barcode_type"`
	Format      string `json:"format"`
}
