package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/salesview/detect-qr/internal/domain"
)

// UserRepository defines persistence operations for users.
type UserRepository interface {
	Create(ctx context.Context, user *domain.User) error
	FindByEmail(ctx context.Context, email string) (*domain.User, error)
	FindByID(ctx context.Context, id uuid.UUID) (*domain.User, error)
}

// QRRepository defines persistence operations for QR codes.
type QRRepository interface {
	Create(ctx context.Context, qr *domain.QRCode) error
	FindByID(ctx context.Context, id uuid.UUID) (*domain.QRCode, error)
	ListByUser(ctx context.Context, userID uuid.UUID, page, pageSize int) ([]*domain.QRCode, int64, error)
}

// BarcodeRepository defines persistence operations for barcodes.
type BarcodeRepository interface {
	Create(ctx context.Context, b *domain.Barcode) error
	FindByID(ctx context.Context, id uuid.UUID) (*domain.Barcode, error)
	ListByUser(ctx context.Context, userID uuid.UUID, page, pageSize int) ([]*domain.Barcode, int64, error)
}

// HistoryRepository defines persistence operations for scan histories.
type HistoryRepository interface {
	Create(ctx context.Context, h *domain.ScanHistory) error
	List(ctx context.Context, filter domain.HistoryFilter) (*domain.HistoryPage, error)
}
