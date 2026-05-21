-- ============================================================
-- SalesView QR Generator & Scanner — Initial Schema
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Users ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    name          VARCHAR(255) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,
    role          VARCHAR(50)  NOT NULL DEFAULT 'user',
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);

-- ─── QR Codes ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS qr_codes (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        REFERENCES users(id) ON DELETE SET NULL,
    content     TEXT        NOT NULL,
    format      VARCHAR(50) NOT NULL DEFAULT 'png',
    size        INTEGER     NOT NULL DEFAULT 256,
    image_path  TEXT,
    svg_path    TEXT,
    metadata    JSONB       NOT NULL DEFAULT '{}',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_qr_codes_user_id   ON qr_codes(user_id);
CREATE INDEX idx_qr_codes_created_at ON qr_codes(created_at DESC);

-- ─── Barcodes ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS barcodes (
    id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID        REFERENCES users(id) ON DELETE SET NULL,
    content     TEXT        NOT NULL,
    barcode_type VARCHAR(50) NOT NULL DEFAULT 'CODE128',
    format      VARCHAR(50) NOT NULL DEFAULT 'png',
    image_path  TEXT,
    svg_path    TEXT,
    metadata    JSONB       NOT NULL DEFAULT '{}',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_barcodes_user_id    ON barcodes(user_id);
CREATE INDEX idx_barcodes_created_at ON barcodes(created_at DESC);

-- ─── Scan Histories ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS scan_histories (
    id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID        REFERENCES users(id) ON DELETE SET NULL,
    content      TEXT        NOT NULL,
    scan_type    VARCHAR(50) NOT NULL,   -- QR | CODE128 | EAN13 | UPC | CODE39
    source       VARCHAR(50) NOT NULL DEFAULT 'webcam', -- webcam | upload
    confidence   FLOAT,
    scanned_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_scan_histories_user_id     ON scan_histories(user_id);
CREATE INDEX idx_scan_histories_scanned_at  ON scan_histories(scanned_at DESC);

-- ─── API Logs ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS api_logs (
    id          BIGSERIAL   PRIMARY KEY,
    user_id     UUID        REFERENCES users(id) ON DELETE SET NULL,
    method      VARCHAR(10)  NOT NULL,
    path        TEXT         NOT NULL,
    status_code INTEGER      NOT NULL,
    latency_ms  INTEGER,
    ip_address  INET,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_api_logs_user_id    ON api_logs(user_id);
CREATE INDEX idx_api_logs_created_at ON api_logs(created_at DESC);

-- ─── Updated-at trigger helper ───────────────────────────────
CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at_users
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION trigger_set_updated_at();
