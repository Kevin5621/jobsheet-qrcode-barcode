package usecase

import (
	"context"

	"github.com/google/uuid"

	"github.com/salesview/detect-qr/internal/domain"
	"github.com/salesview/detect-qr/internal/repository"
)

// HistoryUsecase provides access to the aggregated scan and generation history.
type HistoryUsecase struct {
	historyRepo  repository.HistoryRepository
	qrRepo       repository.QRRepository
	barcodeRepo  repository.BarcodeRepository
}

// NewHistoryUsecase constructs a HistoryUsecase.
func NewHistoryUsecase(
	historyRepo repository.HistoryRepository,
	qrRepo repository.QRRepository,
	barcodeRepo repository.BarcodeRepository,
) *HistoryUsecase {
	return &HistoryUsecase{
		historyRepo: historyRepo,
		qrRepo:      qrRepo,
		barcodeRepo: barcodeRepo,
	}
}

// ListScans returns paginated scan history for a user.
func (uc *HistoryUsecase) ListScans(ctx context.Context, userIDStr, scanType, source string, page, pageSize int) (*domain.HistoryPage, error) {
	filter := domain.HistoryFilter{
		ScanType: scanType,
		Source:   source,
		Page:     page,
		PageSize: pageSize,
	}

	if userIDStr != "" {
		uid, err := uuid.Parse(userIDStr)
		if err == nil {
			filter.UserID = &uid
		}
	}

	return uc.historyRepo.List(ctx, filter)
}

// ListQRCodes returns paginated generated QR codes for a user.
func (uc *HistoryUsecase) ListQRCodes(ctx context.Context, userIDStr string, page, pageSize int) ([]*domain.QRCode, int64, error) {
	uid, err := uuid.Parse(userIDStr)
	if err != nil {
		return nil, 0, ErrUserNotFound
	}
	return uc.qrRepo.ListByUser(ctx, uid, page, pageSize)
}

// ListBarcodes returns paginated generated barcodes for a user.
func (uc *HistoryUsecase) ListBarcodes(ctx context.Context, userIDStr string, page, pageSize int) ([]*domain.Barcode, int64, error) {
	uid, err := uuid.Parse(userIDStr)
	if err != nil {
		return nil, 0, ErrUserNotFound
	}
	return uc.barcodeRepo.ListByUser(ctx, uid, page, pageSize)
}
