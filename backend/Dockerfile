# ── Build stage ────────────────────────────────────────────────
FROM golang:1.22-bookworm AS builder

# Install OpenCV dependencies required by GoCV.
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    cmake \
    pkg-config \
    libopencv-dev \
    libopencv-contrib-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=1 GOOS=linux go build -tags opencv -o /app/server ./cmd/server

# ── Runtime stage ──────────────────────────────────────────────
FROM debian:bookworm-slim AS runtime

RUN apt-get update && apt-get install -y --no-install-recommends \
    libopencv-core406 \
    libopencv-imgproc406 \
    libopencv-imgcodecs406 \
    libopencv-objdetect406 \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY --from=builder /app/server ./server

RUN mkdir -p /app/uploads/qr /app/uploads/barcodes /app/uploads/scans

EXPOSE 8080
USER nobody:nogroup
ENTRYPOINT ["/app/server"]
