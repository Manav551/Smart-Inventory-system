-- database/schema.sql
-- ─────────────────────────────────────────────────────────────
-- Run this file once inside MySQL (RDS) to set up the database.
-- ─────────────────────────────────────────────────────────────

-- 1. Create the database (skip if it already exists)
CREATE DATABASE IF NOT EXISTS inventory_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE inventory_db;

-- 2. Products table
CREATE TABLE IF NOT EXISTS products (
  id          INT           AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(255)  NOT NULL,
  quantity    INT           NOT NULL DEFAULT 0,
  price       DECIMAL(10,2) NOT NULL,
  image_url   TEXT,                          -- S3 URL stored here
  created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  -- Ensure quantity is never negative
  CONSTRAINT chk_quantity CHECK (quantity >= 0),
  -- Ensure price is non-negative
  CONSTRAINT chk_price    CHECK (price >= 0)
);

-- 3. Optional: seed with sample data for testing
INSERT INTO products (name, quantity, price, image_url) VALUES
  ('Laptop',       25, 75000.00, NULL),
  ('Mouse',         3,   599.00, NULL),   -- <5 → will trigger SNS alert
  ('Keyboard',     10,  1299.00, NULL),
  ('Monitor',       2, 15000.00, NULL),   -- <5 → will trigger SNS alert
  ('USB Hub',      50,   799.00, NULL);

-- 4. Verify
SELECT * FROM products;
