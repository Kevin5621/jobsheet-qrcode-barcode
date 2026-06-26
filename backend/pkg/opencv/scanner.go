//go:build !opencv

package opencv

import (
	"errors"
)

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
