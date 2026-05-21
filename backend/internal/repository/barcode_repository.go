package repository

import (
	"context"
	"errors"

	"github.com/google/uuid"
	"gorm.io/gorm"

	"github.com/salesview/detect-qr/internal/domain"
)

type barcodeRepo struct {
	db *gorm.DB
}

// NewBarcodeRepository returns a GORM-backed BarcodeRepository.
func NewBarcodeRepository(db *gorm.DB) BarcodeRepository {
	return &barcodeRepo{db: db}
}

func (r *barcodeRepo) Create(ctx context.Context, b *domain.Barcode) error {
	return r.db.WithContext(ctx).Create(b).Error
}

func (r *barcodeRepo) FindByID(ctx context.Context, id uuid.UUID) (*domain.Barcode, error) {
	var b domain.Barcode
	err := r.db.WithContext(ctx).First(&b, "id = ?", id).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	return &b, err
}

func (r *barcodeRepo) ListByUser(ctx context.Context, userID uuid.UUID, page, pageSize int) ([]*domain.Barcode, int64, error) {
	var items []*domain.Barcode
	var total int64

	q := r.db.WithContext(ctx).Model(&domain.Barcode{}).Where("user_id = ?", userID)
	if err := q.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	offset := (page - 1) * pageSize
	err := q.Order("created_at DESC").Offset(offset).Limit(pageSize).Find(&items).Error
	return items, total, err
}
