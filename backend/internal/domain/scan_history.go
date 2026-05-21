package domain

import (
	"time"

	"github.com/google/uuid"
)

// ScanHistory records a single decode event.
type ScanHistory struct {
	ID         uuid.UUID  `json:"id"          gorm:"type:uuid;primaryKey;default:gen_random_uuid()"`
	UserID     *uuid.UUID `json:"user_id"     gorm:"type:uuid"`
	Content    string     `json:"content"     gorm:"not null"`
	ScanType   string     `json:"scan_type"   gorm:"not null"`
	Source     string     `json:"source"      gorm:"default:'webcam'"`
	Confidence *float64   `json:"confidence"`
	ScannedAt  time.Time  `json:"scanned_at"  gorm:"column:scanned_at"`
}

// HistoryFilter controls pagination and filtering for history queries.
type HistoryFilter struct {
	UserID   *uuid.UUID
	ScanType string
	Source   string
	Page     int
	PageSize int
}

// HistoryPage is the paginated response for scan history.
type HistoryPage struct {
	Items      []*ScanHistory `json:"items"`
	TotalCount int64          `json:"total_count"`
	Page       int            `json:"page"`
	PageSize   int            `json:"page_size"`
}
