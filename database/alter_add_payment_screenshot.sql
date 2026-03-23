USE smart_food_ordering;

ALTER TABLE orders
  ADD COLUMN payment_screenshot LONGBLOB NULL AFTER payment_status,
  ADD COLUMN payment_screenshot_mime VARCHAR(80) NULL AFTER payment_screenshot;
