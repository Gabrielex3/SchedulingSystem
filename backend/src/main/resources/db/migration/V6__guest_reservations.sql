ALTER TABLE appointments MODIFY client_id BIGINT NULL;
ALTER TABLE appointments ADD COLUMN guest_name VARCHAR(100) NULL;
ALTER TABLE appointments ADD COLUMN guest_email VARCHAR(254) NULL;
ALTER TABLE appointments ADD COLUMN tracking_code VARCHAR(20) NULL;
UPDATE appointments SET tracking_code = CONCAT('RES-', LPAD(id, 8, '0')) WHERE tracking_code IS NULL;
ALTER TABLE appointments MODIFY tracking_code VARCHAR(20) NOT NULL;
ALTER TABLE appointments ADD CONSTRAINT uq_appointments_tracking_code UNIQUE (tracking_code);
