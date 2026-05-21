package storage

import (
	"fmt"
	"os"
	"path/filepath"
	"time"

	"github.com/google/uuid"
)

// Service manages local file storage for generated QR/barcode images.
type Service struct {
	uploadDir string
	baseURL   string
}

// NewService creates a storage service rooted at uploadDir.
func NewService(uploadDir, baseURL string) (*Service, error) {
	dirs := []string{
		filepath.Join(uploadDir, "qr"),
		filepath.Join(uploadDir, "barcodes"),
		filepath.Join(uploadDir, "scans"),
	}
	for _, d := range dirs {
		if err := os.MkdirAll(d, 0o755); err != nil {
			return nil, fmt.Errorf("storage: mkdir %s: %w", d, err)
		}
	}
	return &Service{uploadDir: uploadDir, baseURL: baseURL}, nil
}

// SaveQR writes PNG bytes for a QR code and returns the relative URL path.
func (s *Service) SaveQR(data []byte) (string, error) {
	return s.save("qr", "png", data)
}

// SaveBarcode writes PNG bytes for a barcode and returns the relative URL path.
func (s *Service) SaveBarcode(data []byte) (string, error) {
	return s.save("barcodes", "png", data)
}

// SaveQRSVG writes SVG bytes for a QR code and returns the relative URL path.
func (s *Service) SaveQRSVG(data []byte) (string, error) {
	return s.save("qr", "svg", data)
}

func (s *Service) save(subdir, ext string, data []byte) (string, error) {
	filename := fmt.Sprintf("%s_%d.%s", uuid.New().String(), time.Now().UnixMilli(), ext)
	relPath := filepath.Join(subdir, filename)
	absPath := filepath.Join(s.uploadDir, relPath)

	if err := os.WriteFile(absPath, data, 0o644); err != nil {
		return "", fmt.Errorf("storage: write file: %w", err)
	}

	return "/uploads/" + filepath.ToSlash(relPath), nil
}

// AbsPath converts a relative /uploads/... URL to an absolute filesystem path.
func (s *Service) AbsPath(rel string) string {
	trimmed := rel[len("/uploads/"):]
	return filepath.Join(s.uploadDir, trimmed)
}
