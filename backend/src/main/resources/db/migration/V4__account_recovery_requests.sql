CREATE TABLE account_recovery_requests (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  request_type VARCHAR(16) NOT NULL,
  account_email VARCHAR(254),
  contact_email VARCHAR(254) NOT NULL,
  full_name VARCHAR(100),
  phone VARCHAR(25),
  status VARCHAR(16) NOT NULL,
  decision_reason VARCHAR(32),
  recovered_email VARCHAR(254),
  reset_token_hash VARCHAR(64) UNIQUE,
  reset_token_expires_at DATETIME(6),
  reset_token_used_at DATETIME(6),
  created_at DATETIME(6) NOT NULL,
  expires_at DATETIME(6) NOT NULL,
  reviewed_at DATETIME(6),
  INDEX(status, expires_at),
  INDEX(created_at)
);
