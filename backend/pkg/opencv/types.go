package opencv

import (
	"time"
)

// ScanResult represents a decoded code from a frame.
type ScanResult struct {
	Content     string    `json:"content"`
	CodeType    string    `json:"code_type"`
	Timestamp   time.Time `json:"timestamp"`
	BoundingBox *BBox     `json:"bounding_box,omitempty"`
}

// BBox is the bounding rectangle of the detected code in the image.
type BBox struct {
	X      int `json:"x"`
	Y      int `json:"y"`
	Width  int `json:"width"`
	Height int `json:"height"`
}
