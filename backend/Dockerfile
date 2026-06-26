# ── Build stage ────────────────────────────────────────────────
FROM gocv/opencv:4.10.0 AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=1 GOOS=linux go build -tags opencv -o /app/server ./cmd/server

# ── Runtime stage ──────────────────────────────────────────────
FROM gocv/opencv:4.10.0 AS runtime

WORKDIR /app
COPY --from=builder /app/server ./server

RUN mkdir -p /app/uploads/qr /app/uploads/barcodes /app/uploads/scans && \
    chown -R nobody:nogroup /app/uploads

EXPOSE 8080
USER nobody:nogroup
ENTRYPOINT ["/app/server"]
