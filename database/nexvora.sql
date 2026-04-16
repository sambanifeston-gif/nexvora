-- ============================================================
-- NEXVORA Sales & Commission Management System
-- Database: nexvora_db
-- ============================================================

CREATE DATABASE IF NOT EXISTS nexvora_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nexvora_db;

-- -------------------------------------------------------
-- TABLE: users
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','owner','agent') NOT NULL DEFAULT 'agent',
  reference_id VARCHAR(50) DEFAULT NULL,
  is_approved TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- TABLE: products
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  product_code VARCHAR(100) NOT NULL UNIQUE,
  price DECIMAL(12,2) NOT NULL,
  commission_percentage DECIMAL(5,2) NOT NULL,
  image VARCHAR(255) DEFAULT NULL,
  owner_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- TABLE: sales
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS sales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  agent_id INT NOT NULL,
  product_id INT NOT NULL,
  customer_name VARCHAR(150) DEFAULT NULL,
  customer_phone VARCHAR(30) DEFAULT NULL,
  amount DECIMAL(12,2) NOT NULL,
  commission_earned DECIMAL(12,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- TABLE: commissions
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS commissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  agent_id INT NOT NULL UNIQUE,
  total_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  status ENUM('pending','paid') NOT NULL DEFAULT 'pending',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- TABLE: agent_requests
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS agent_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  agent_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------
-- TABLE: commission_history
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS commission_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  agent_id INT NOT NULL,
  amount_paid DECIMAL(12,2) NOT NULL,
  paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Admin user (password: Admin@1234)
INSERT INTO users (full_name, email, password, role, is_approved) VALUES
('System Administrator', 'admin@nexvora.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 1);

-- Owner user (password: Owner@1234, code: meda1900)
INSERT INTO users (full_name, email, password, role, is_approved) VALUES
('Nexvora Owner', 'owner@nexvora.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'owner', 1);

-- Agent user (password: Agent@1234, reference_id: AGT-0001)
INSERT INTO users (full_name, email, password, role, reference_id, is_approved) VALUES
('Test Agent', 'agent@nexvora.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'agent', 'AGT-0001', 1);

-- Sample products
INSERT INTO products (name, product_code, price, commission_percentage, owner_id) VALUES
('LED Floodlight 50W', 'ELEC-001', 450.00, 10.00, 2),
('PVC Pipe 20mm x 6m', 'PLMB-001', 85.00, 8.00, 2),
('Moisturising Body Lotion 500ml', 'COSM-001', 220.00, 15.00, 2),
('Extension Cord 10m', 'ELEC-002', 320.00, 12.00, 2),
('Basin Mixer Tap Chrome', 'PLMB-002', 1200.00, 10.00, 2),
('Foundation Makeup SPF30', 'COSM-002', 480.00, 18.00, 2);

-- Sample commission record
INSERT INTO commissions (agent_id, total_amount, status) VALUES (3, 0.00, 'pending');

-- Agent request for test agent
INSERT INTO agent_requests (agent_id, name, phone, status) VALUES (3, 'Test Agent', '+27 71 234 5678', 'approved');
