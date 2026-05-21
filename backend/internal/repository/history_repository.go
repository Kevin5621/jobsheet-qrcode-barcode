package repository

import (
	"context"

	"gorm.io/gorm"

	"github.com/salesview/detect-qr/internal/domain"
)

type historyRepo struct {
	db *gorm.DB
}

// NewHistoryRepository returns a GORM-backed HistoryRepository.
func NewHistoryRepository(db *gorm.DB) HistoryRepository {
	return &historyRepo{db: db}
}

func (r *historyRepo) Create(ctx context.Context, h *domain.ScanHistory) error {
	return r.db.WithContext(ctx).Create(h).Error
}

func (r *historyRepo) List(ctx context.Context, filter domain.HistoryFilter) (*domain.HistoryPage, error) {
	var items []*domain.ScanHistory
	var total int64

	q := r.db.WithContext(ctx).Model(&domain.ScanHistory{})

	if filter.UserID != nil {
		q = q.Where("user_id = ?", *filter.UserID)
	}
	if filter.ScanType != "" {
		q = q.Where("scan_type = ?", filter.ScanType)
	}
	if filter.Source != "" {
		q = q.Where("source = ?", filter.Source)
	}

	if err := q.Count(&total).Error; err != nil {
		return nil, err
	}

	pageSize := filter.PageSize
	if pageSize <= 0 {
		pageSize = 20
	}
	page := filter.Page
	if page <= 0 {
		page = 1
	}
	offset := (page - 1) * pageSize

	err := q.Order("scanned_at DESC").Offset(offset).Limit(pageSize).Find(&items).Error
	if err != nil {
		return nil, err
	}

	return &domain.HistoryPage{
		Items:      items,
		TotalCount: total,
		Page:       page,
		PageSize:   pageSize,
	}, nil
}
