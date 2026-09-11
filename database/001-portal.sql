-- Additive migration. Back up the existing database first. No existing tables are modified.
-- Requires MySQL 8+ or MariaDB 10.6+, InnoDB, utf8mb4.
CREATE TABLE bbq_portal_staff (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(254) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  auth_version INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE bbq_portal_inquiries (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  event_date DATE NOT NULL,
  event_type VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('new','contacted','booked','closed') NOT NULL DEFAULT 'new',
  notes TEXT NOT NULL,
  email_status ENUM('pending','sent','failed') NOT NULL DEFAULT 'pending',
  version INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX status_date (status, event_date),
  INDEX created (created_at, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE bbq_portal_activity (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  inquiry_id INT UNSIGNED NOT NULL,
  staff_id INT UNSIGNED NOT NULL,
  status ENUM('new','contacted','booked','closed') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (inquiry_id) REFERENCES bbq_portal_inquiries(id) ON DELETE CASCADE,
  FOREIGN KEY (staff_id) REFERENCES bbq_portal_staff(id),
  INDEX inquiry_activity (inquiry_id, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
