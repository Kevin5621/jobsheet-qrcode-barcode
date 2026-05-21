package opencv

import (
	"fmt"
	"image"
	"time"

	"gocv.io/x/gocv"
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

// Scanner uses OpenCV to detect QR codes and barcodes from raw image bytes.
type Scanner struct {
	qrDetector      gocv.QRCodeDetector
	barcodeDetector gocv.BarcodeDetector
}

// NewScanner initialises the underlying OpenCV detectors.
func NewScanner() *Scanner {
	return &Scanner{
		qrDetector:      gocv.NewQRCodeDetector(),
		barcodeDetector: gocv.NewBarcodeDetector(),
	}
}

// Close releases OpenCV resources held by the scanner.
func (s *Scanner) Close() {
	s.qrDetector.Close()
	s.barcodeDetector.Close()
}

// ScanFrame decodes QR codes and barcodes from a JPEG/PNG image byte slice.
// It tries QR detection first; if nothing is found it falls back to the
// multi-format barcode detector.
func (s *Scanner) ScanFrame(imgBytes []byte) ([]ScanResult, error) {
	mat, err := gocv.IMDecode(imgBytes, gocv.IMReadColor)
	if err != nil {
		return nil, fmt.Errorf("opencv: decode image: %w", err)
	}
	defer mat.Close()

	if mat.Empty() {
		return nil, fmt.Errorf("opencv: empty image frame")
	}

	var results []ScanResult
	now := time.Now().UTC()

	// ── QR code detection ──────────────────────────────────────
	points := gocv.NewMat()
	defer points.Close()
	content, ok := s.qrDetector.DetectAndDecode(mat, &points)
	if ok && content != "" {
		bb := extractBBox(points)
		results = append(results, ScanResult{
			Content:     content,
			CodeType:    "QR",
			Timestamp:   now,
			BoundingBox: bb,
		})
		return results, nil
	}

	// ── Barcode detection ──────────────────────────────────────
	barcodePoints := gocv.NewMat()
	defer barcodePoints.Close()
	decoded, barcodeTypes, bOk := s.barcodeDetector.DetectAndDecode(mat, &barcodePoints)
	if bOk && len(decoded) > 0 {
		for i, val := range decoded {
			if val == "" {
				continue
			}
			t := "BARCODE"
			if i < len(barcodeTypes) {
				t = barcodeTypeString(barcodeTypes[i])
			}
			results = append(results, ScanResult{
				Content:   val,
				CodeType:  t,
				Timestamp: now,
			})
		}
	}

	return results, nil
}

// ScanFile decodes codes from an image stored at the given filesystem path.
func (s *Scanner) ScanFile(path string) ([]ScanResult, error) {
	mat := gocv.IMRead(path, gocv.IMReadColor)
	defer mat.Close()

	if mat.Empty() {
		return nil, fmt.Errorf("opencv: cannot read image: %s", path)
	}

	// Re-encode to bytes and delegate so we keep one code-path.
	buf, err := gocv.IMEncode(".png", mat)
	if err != nil {
		return nil, fmt.Errorf("opencv: encode for scan: %w", err)
	}
	return s.ScanFrame(buf.GetBytes())
}

// extractBBox converts an OpenCV points matrix to an axis-aligned bounding box.
func extractBBox(pts gocv.Mat) *BBox {
	if pts.Empty() || pts.Rows() == 0 {
		return nil
	}
	minX, minY := int(pts.GetFloatAt(0, 0)), int(pts.GetFloatAt(0, 1))
	maxX, maxY := minX, minY
	for r := 0; r < pts.Rows(); r++ {
		x := int(pts.GetFloatAt(r, 0))
		y := int(pts.GetFloatAt(r, 1))
		if x < minX {
			minX = x
		}
		if y < minY {
			minY = y
		}
		if x > maxX {
			maxX = x
		}
		if y > maxY {
			maxY = y
		}
	}
	return &BBox{X: minX, Y: minY, Width: maxX - minX, Height: maxY - minY}
}

// barcodeTypeString converts the GoCV BarcodeType constant to a human-readable string.
func barcodeTypeString(t gocv.BarcodeType) string {
	m := map[gocv.BarcodeType]string{
		gocv.BarcodeTypeEAN8:   "EAN8",
		gocv.BarcodeTypeEAN13:  "EAN13",
		gocv.BarcodeTypeUPCE:   "UPC-E",
		gocv.BarcodeTypeUPCA:   "UPC-A",
		gocv.BarcodeTypeISBN10: "ISBN10",
		gocv.BarcodeTypeISBN13: "ISBN13",
	}
	if v, ok := m[t]; ok {
		return v
	}
	return "BARCODE"
}

// Ensure image package is used (BBox uses image indirectly through future callers).
var _ = image.Rect
