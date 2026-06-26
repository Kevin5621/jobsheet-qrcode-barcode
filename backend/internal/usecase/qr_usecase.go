package usecase

import (
	"bytes"
	"context"
	"image"
	"image/png"

	"github.com/google/uuid"
	qrcode "github.com/skip2/go-qrcode"

	"github.com/salesview/detect-qr/internal/domain"
	"github.com/salesview/detect-qr/internal/repository"
	"github.com/salesview/detect-qr/pkg/storage"
)

// QRUsecase handles QR code generation and retrieval.
type QRUsecase struct {
	repo    repository.QRRepository
	storage *storage.Service
}

// NewQRUsecase constructs a QRUsecase.
func NewQRUsecase(repo repository.QRRepository, store *storage.Service) *QRUsecase {
	return &QRUsecase{repo: repo, storage: store}
}

// Generate creates a QR code image, persists metadata, and returns the record.
func (uc *QRUsecase) Generate(ctx context.Context, req *domain.GenerateQRRequest, userID *uuid.UUID) (*domain.QRCode, error) {
	size := req.Size
	if size <= 0 || size > 2048 {
		size = 256
	}

	// Generate PNG bytes via skip2/go-qrcode.
	pngBytes, err := qrcode.Encode(req.Content, qrcode.High, size)
	if err != nil {
		return nil, err
	}

	// Persist image file.
	imagePath, err := uc.storage.SaveQR(pngBytes)
	if err != nil {
		return nil, err
	}

	// Optionally generate an SVG representation.
	svgPath, _ := uc.generateSVG(req.Content, size)

	record := &domain.QRCode{
		UserID:    userID,
		Content:   req.Content,
		Format:    coalesce(req.Format, "png"),
		Size:      size,
		ImagePath: imagePath,
		SVGPath:   svgPath,
	}

	if err = uc.repo.Create(ctx, record); err != nil {
		return nil, err
	}

	return record, nil
}

// GetByID returns a single QR code record by UUID string.
func (uc *QRUsecase) GetByID(ctx context.Context, id string) (*domain.QRCode, error) {
	uid, err := uuid.Parse(id)
	if err != nil {
		return nil, ErrUserNotFound
	}
	return uc.repo.FindByID(ctx, uid)
}

// ListByUser returns paginated QR codes for a user.
func (uc *QRUsecase) ListByUser(ctx context.Context, userID uuid.UUID, page, pageSize int) ([]*domain.QRCode, int64, error) {
	return uc.repo.ListByUser(ctx, userID, page, pageSize)
}

// generateSVG produces a minimal SVG QR code using the PNG image as a data URI
// embedded in an <image> tag. A dedicated SVG renderer can replace this.
func (uc *QRUsecase) generateSVG(content string, size int) (string, error) {
	pngBytes, err := qrcode.Encode(content, qrcode.High, size)
	if err != nil {
		return "", err
	}

	// Re-encode as PNG to verify the bytes are valid.
	_, _, err = image.Decode(bytes.NewReader(pngBytes))
	if err != nil {
		return "", err
	}

	// Build a minimal inline SVG wrapping the PNG.
	var buf bytes.Buffer
	buf.WriteString(`<svg xmlns="http://www.w3.org/2000/svg" `)
	buf.WriteString(`xmlns:xlink="http://www.w3.org/1999/xlink" `)
	buf.WriteString(`viewBox="0 0 `)
	buf.WriteString(itoa(size))
	buf.WriteString(` `)
	buf.WriteString(itoa(size))
	buf.WriteString(`" width="`)
	buf.WriteString(itoa(size))
	buf.WriteString(`" height="`)
	buf.WriteString(itoa(size))
	buf.WriteString(`"><image width="`)
	buf.WriteString(itoa(size))
	buf.WriteString(`" height="`)
	buf.WriteString(itoa(size))
	buf.WriteString(`" xlink:href="data:image/png;base64,`)

	// Inline the PNG as base64.
	encoded := encodeBase64(pngBytes)
	buf.WriteString(encoded)
	buf.WriteString(`"/></svg>`)

	svgBytes := buf.Bytes()
	return uc.storage.SaveQRSVG(svgBytes)
}

// Ensure image/png is used to satisfy the import.
var _ = png.Encode
