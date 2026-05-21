package usecase

import (
	"context"
	"fmt"
	"time"

	"github.com/google/uuid"

	"github.com/salesview/detect-qr/internal/domain"
	"github.com/salesview/detect-qr/internal/repository"
	"github.com/salesview/detect-qr/pkg/opencv"
)

// ScannerUsecase orchestrates frame scanning via OpenCV and history persistence.
type ScannerUsecase struct {
	historyRepo repository.HistoryRepository
	scanner     *opencv.Scanner
}

// NewScannerUsecase constructs a ScannerUsecase.
func NewScannerUsecase(historyRepo repository.HistoryRepository, scanner *opencv.Scanner) *ScannerUsecase {
	return &ScannerUsecase{historyRepo: historyRepo, scanner: scanner}
}

// ScanFrameResult is the response returned per processed frame.
type ScanFrameResult struct {
	Results   []opencv.ScanResult `json:"results"`
	Timestamp time.Time           `json:"timestamp"`
}

// ProcessFrame decodes a raw image frame and persists any detected codes.
func (uc *ScannerUsecase) ProcessFrame(ctx context.Context, imgBytes []byte, userID *string) (*ScanFrameResult, error) {
	if len(imgBytes) == 0 {
		return nil, fmt.Errorf("empty frame data")
	}

	results, err := uc.scanner.ScanFrame(imgBytes)
	if err != nil {
		return nil, err
	}

	// Persist each detected code as a scan history entry.
	for _, r := range results {
		entry := &domain.ScanHistory{
			Content:   r.Content,
			ScanType:  r.CodeType,
			Source:    "webcam",
			ScannedAt: r.Timestamp,
		}

		if userID != nil {
			if uid, err2 := uuid.Parse(*userID); err2 == nil {
				entry.UserID = &uid
			}
		}

		// Persist in the background; a scan failure must not block the WS response.
		_ = uc.historyRepo.Create(ctx, entry)
	}

	return &ScanFrameResult{
		Results:   results,
		Timestamp: time.Now().UTC(),
	}, nil
}

// ScanUpload processes a server-stored image file.
func (uc *ScannerUsecase) ScanUpload(ctx context.Context, filePath string, userID *string) (*ScanFrameResult, error) {
	results, err := uc.scanner.ScanFile(filePath)
	if err != nil {
		return nil, err
	}

	for _, r := range results {
		entry := &domain.ScanHistory{
			Content:   r.Content,
			ScanType:  r.CodeType,
			Source:    "upload",
			ScannedAt: r.Timestamp,
		}

		if userID != nil {
			if uid, err2 := uuid.Parse(*userID); err2 == nil {
				entry.UserID = &uid
			}
		}

		_ = uc.historyRepo.Create(ctx, entry)
	}

	return &ScanFrameResult{
		Results:   results,
		Timestamp: time.Now().UTC(),
	}, nil
}
