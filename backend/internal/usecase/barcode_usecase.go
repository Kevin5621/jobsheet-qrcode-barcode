package usecase

import (
	"bytes"
	"encoding/base64"
	"fmt"
	"image"
	"image/color"
	"image/png"
	"strconv"

	"github.com/boombuler/barcode"
	"github.com/boombuler/barcode/code128"
	"github.com/boombuler/barcode/code39"
	"github.com/boombuler/barcode/ean"
	"github.com/boombuler/barcode/upce"
	"github.com/google/uuid"

	"context"

	"github.com/salesview/detect-qr/internal/domain"
	"github.com/salesview/detect-qr/internal/repository"
	"github.com/salesview/detect-qr/pkg/storage"
)

// BarcodeUsecase handles barcode generation and retrieval.
type BarcodeUsecase struct {
	repo    repository.BarcodeRepository
	storage *storage.Service
}

// NewBarcodeUsecase constructs a BarcodeUsecase.
func NewBarcodeUsecase(repo repository.BarcodeRepository, store *storage.Service) *BarcodeUsecase {
	return &BarcodeUsecase{repo: repo, storage: store}
}

// Generate creates a barcode image, persists metadata, and returns the record.
func (uc *BarcodeUsecase) Generate(ctx context.Context, req *domain.GenerateBarcodeRequest, userID *uuid.UUID) (*domain.Barcode, error) {
	bType := coalesce(req.BarcodeType, "CODE128")

	pngBytes, err := uc.renderBarcode(req.Content, bType)
	if err != nil {
		return nil, fmt.Errorf("barcode render: %w", err)
	}

	imagePath, err := uc.storage.SaveBarcode(pngBytes)
	if err != nil {
		return nil, err
	}

	record := &domain.Barcode{
		UserID:      userID,
		Content:     req.Content,
		BarcodeType: bType,
		Format:      coalesce(req.Format, "png"),
		ImagePath:   imagePath,
	}

	if err = uc.repo.Create(ctx, record); err != nil {
		return nil, err
	}

	return record, nil
}

// GetByID returns a single barcode record.
func (uc *BarcodeUsecase) GetByID(ctx context.Context, id string) (*domain.Barcode, error) {
	uid, err := uuid.Parse(id)
	if err != nil {
		return nil, ErrUserNotFound
	}
	return uc.repo.FindByID(ctx, uid)
}

// ListByUser returns paginated barcodes for a user.
func (uc *BarcodeUsecase) ListByUser(ctx context.Context, userID uuid.UUID, page, pageSize int) ([]*domain.Barcode, int64, error) {
	return uc.repo.ListByUser(ctx, userID, page, pageSize)
}

// renderBarcode encodes content using the requested barcode type and returns PNG bytes.
func (uc *BarcodeUsecase) renderBarcode(content, bType string) ([]byte, error) {
	var (
		bc  barcode.Barcode
		err error
	)

	switch bType {
	case "CODE128":
		bc, err = code128.Encode(content)
	case "CODE39":
		bc, err = code39.Encode(content, true, true)
	case "EAN13":
		bc, err = ean.Encode(content)
	case "UPC-E", "UPCE":
		bc, err = upce.Encode(content)
	default:
		bc, err = code128.Encode(content)
	}

	if err != nil {
		return nil, err
	}

	// Scale to a readable size.
	scaled, err := barcode.Scale(bc, 400, 100)
	if err != nil {
		return nil, err
	}

	// Render to PNG.
	var buf bytes.Buffer
	if err = png.Encode(&buf, scaled); err != nil {
		return nil, err
	}

	return buf.Bytes(), nil
}

// ─── shared helpers ────────────────────────────────────────────

func coalesce(s, fallback string) string {
	if s == "" {
		return fallback
	}
	return s
}

func itoa(n int) string {
	return strconv.Itoa(n)
}

func encodeBase64(b []byte) string {
	return base64.StdEncoding.EncodeToString(b)
}

// Ensure image package is referenced (used by callers of this file).
var _ = image.NewRGBA
var _ = color.Black
