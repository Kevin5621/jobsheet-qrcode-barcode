package repository

import (
	"context"
	"errors"

	"github.com/google/uuid"
	"gorm.io/gorm"

	"github.com/salesview/detect-qr/internal/domain"
)

type qrRepo struct {
	db *gorm.DB
}

// NewQRRepository returns a GORM-backed QRRepository.
func NewQRRepository(db *gorm.DB) QRRepository {
	return &qrRepo{db: db}
}

func (r *qrRepo) Create(ctx context.Context, qr *domain.QRCode) error {
	return r.db.WithContext(ctx).Create(qr).Error
}

func (r *qrRepo) FindByID(ctx context.Context, id uuid.UUID) (*domain.QRCode, error) {
	var qr domain.QRCode
	err := r.db.WithContext(ctx).First(&qr, "id = ?", id).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, nil
	}
	return &qr, err
}

func (r *qrRepo) ListByUser(ctx context.Context, userID uuid.UUID, page, pageSize int) ([]*domain.QRCode, int64, error) {
	var items []*domain.QRCode
	var total int64

	q := r.db.WithContext(ctx).Model(&domain.QRCode{}).Where("user_id = ?", userID)
	if err := q.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	offset := (page - 1) * pageSize
	err := q.Order("created_at DESC").Offset(offset).Limit(pageSize).Find(&items).Error
	return items, total, err
}
