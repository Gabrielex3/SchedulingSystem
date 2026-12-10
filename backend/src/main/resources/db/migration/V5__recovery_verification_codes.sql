ALTER TABLE account_recovery_requests
  MODIFY contact_email VARCHAR(254) NULL,
  ADD COLUMN verification_code_hash VARCHAR(100),
  ADD COLUMN verification_attempts INT NOT NULL DEFAULT 0,
  ADD COLUMN verified_at DATETIME(6);

UPDATE account_recovery_requests
SET status = 'EXPIRED',
    decision_reason = 'LEGACY_REQUEST'
WHERE status = 'PENDING';

UPDATE account_recovery_requests
SET reset_token_hash = NULL,
    reset_token_expires_at = NULL
WHERE status = 'ACCEPTED';
