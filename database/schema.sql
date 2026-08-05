SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  fullname VARCHAR(160) NOT NULL,
  phone VARCHAR(24) NOT NULL DEFAULT '',
  email VARCHAR(190) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','staff','customer') NOT NULL DEFAULT 'customer',
  status ENUM('active','locked') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(120) NOT NULL DEFAULT '',
  price VARCHAR(32) NOT NULL,
  old_price VARCHAR(32) NULL,
  sale VARCHAR(24) NULL,
  image LONGTEXT NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('active','hidden') NOT NULL DEFAULT 'active',
  featured TINYINT(1) NOT NULL DEFAULT 0,
  is_new TINYINT(1) NOT NULL DEFAULT 0,
  flash_sale TINYINT(1) NOT NULL DEFAULT 0,
  specs_json JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS carts (
  user_id VARCHAR(64) PRIMARY KEY,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_carts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS cart_items (
  user_id VARCHAR(64) NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  PRIMARY KEY (user_id, product_id),
  CONSTRAINT fk_cart_items_cart FOREIGN KEY (user_id) REFERENCES carts(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NULL,
  fullname VARCHAR(160) NOT NULL,
  phone VARCHAR(24) NOT NULL DEFAULT '',
  address VARCHAR(500) NOT NULL DEFAULT '',
  payment_method VARCHAR(40) NOT NULL DEFAULT 'cod',
  payment_json JSON NULL,
  total BIGINT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('pending','processing','shipping','completed','cancelled') NOT NULL DEFAULT 'pending',
  cancel_requested TINYINT(1) NOT NULL DEFAULT 0,
  cancel_requested_at VARCHAR(40) NULL,
  cancel_request_rejected_at VARCHAR(40) NULL,
  cancelled_at VARCHAR(40) NULL,
  cancelled_by VARCHAR(40) NULL,
  created_at VARCHAR(40) NOT NULL,
  INDEX idx_orders_user (user_id),
  INDEX idx_orders_status (status),
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(64) NOT NULL,
  product_id INT UNSIGNED NULL,
  name VARCHAR(255) NOT NULL,
  price VARCHAR(32) NOT NULL,
  old_price VARCHAR(32) NULL,
  sale VARCHAR(24) NULL,
  image LONGTEXT NULL,
  quantity INT UNSIGNED NOT NULL,
  subtotal BIGINT UNSIGNED NOT NULL DEFAULT 0,
  INDEX idx_order_items_order (order_id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS vouchers (
  id VARCHAR(64) PRIMARY KEY,
  code VARCHAR(24) NOT NULL UNIQUE,
  type ENUM('percent','fixed') NOT NULL DEFAULT 'percent',
  value DECIMAL(12,2) NOT NULL,
  min_order BIGINT UNSIGNED NOT NULL DEFAULT 0,
  max_discount BIGINT UNSIGNED NOT NULL DEFAULT 0,
  usage_limit INT UNSIGNED NOT NULL DEFAULT 1,
  used INT UNSIGNED NOT NULL DEFAULT 0,
  start_at VARCHAR(40) NULL,
  end_at VARCHAR(40) NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at VARCHAR(40) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tickets (
  id VARCHAR(64) PRIMARY KEY,
  code VARCHAR(32) NOT NULL UNIQUE,
  user_id VARCHAR(64) NULL,
  customer VARCHAR(160) NOT NULL,
  email VARCHAR(190) NULL,
  phone VARCHAR(24) NULL,
  subject VARCHAR(255) NOT NULL,
  status ENUM('open','processing','resolved') NOT NULL DEFAULT 'open',
  created_at VARCHAR(40) NOT NULL,
  updated_at VARCHAR(40) NOT NULL,
  INDEX idx_tickets_user (user_id),
  INDEX idx_tickets_status (status),
  CONSTRAINT fk_tickets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ticket_messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  ticket_id VARCHAR(64) NOT NULL,
  sender_id VARCHAR(64) NOT NULL,
  sender_role VARCHAR(20) NOT NULL,
  sender_name VARCHAR(160) NOT NULL,
  content TEXT NOT NULL,
  created_at VARCHAR(40) NOT NULL,
  INDEX idx_ticket_messages_ticket (ticket_id),
  CONSTRAINT fk_ticket_messages_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
