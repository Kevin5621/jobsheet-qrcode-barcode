package opencv

import (
	"errors"
	"time"
)

// ScanResult represents a decoded code from a frame.
type ScanResult struct {
	Content   string    `json:"content"`
	CodeType  string    `json:"code_type"`
	Timestamp time.Time `json:"timestamp"`
	BoundingBox *BBox   `json:"bounding_box,omitempty"`
}

// BBox is the bounding rectangle of the detected code in the image.
type BBox struct {
	X      int `json:"x"`
	Y      int `json:"y"`
	Width  int `json:"width"`
	Height int `json:"height"`
}

// Scanner is a no-op implementation when OpenCV build tag is disabled.
type Scanner struct{}

// NewScanner constructs a scanner.
func NewScanner() *Scanner {
	return &Scanner{}
}

// Close releases resources.
func (s *Scanner) Close() {}

// ScanFrame returns a clear error when OpenCV support is not enabled.
func (s *Scanner) ScanFrame(_ []byte) ([]ScanResult, error) {
	return nil, errors.New("scanner unavailable: build backend with -tags opencv or use Docker backend image")
}

// ScanFile returns a clear error when OpenCV support is not enabled.
func (s *Scanner) ScanFile(_ string) ([]ScanResult, error) {
	return nil, errors.New("scanner unavailable: build backend with -tags opencv or use Docker backend image")
}
