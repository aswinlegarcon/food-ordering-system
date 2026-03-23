USE smart_food_ordering;

INSERT INTO users (name, email, password_hash, phone, role)
VALUES
  ('Admin User', 'admin@smartbite.com', '$2a$10$IHvD1DjHTwW45ZSMeP.mB.TGxse1mEEBGDRWxGvfaLsjcy/8FDt1i', '9999999999', 'admin'),
  ('Nivash User', 'user@smartbite.com', '$2a$10$IHvD1DjHTwW45ZSMeP.mB.TGxse1mEEBGDRWxGvfaLsjcy/8FDt1i', '8888888888', 'user');

INSERT INTO categories (name)
VALUES
  ('Breakfast'),
  ('Meals'),
  ('Desserts'),
  ('Snacks'),
  ('Drinks'),
  ('Comfort Food'),
  ('Light Food'),
  ('Soups'),
  ('High Protein'),
  ('Keto');

INSERT INTO food_items (category_id, name, description, price, calories, diet_type, image_url, prep_time_minutes, is_available)
VALUES
  (1, 'Avocado Toast', 'Whole grain toast with avocado and cherry tomatoes.', 180.00, 280, 'Veg', 'https://images.unsplash.com/photo-1484723091739-30a097e8f929', 15, 1),
  (1, 'Protein Oats Bowl', 'Oats with nuts, banana and whey.', 220.00, 420, 'High Protein', 'https://images.unsplash.com/photo-1517673400267-0251440c45dc', 12, 1),
  (2, 'Paneer Power Bowl', 'Grilled paneer, quinoa and roasted vegetables.', 320.00, 510, 'High Protein', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd', 20, 1),
  (2, 'Vegan Buddha Bowl', 'Chickpeas, avocado, greens and tahini dressing.', 300.00, 460, 'Vegan', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c', 18, 1),
  (3, 'Dark Chocolate Mousse', 'Rich dessert with low sugar dark cocoa.', 190.00, 310, 'Veg', 'https://images.unsplash.com/photo-1578985545062-69928b1d9587', 10, 1),
  (3, 'Greek Yogurt Parfait', 'Yogurt parfait with berries and honey.', 170.00, 220, 'Veg', 'https://images.unsplash.com/photo-1488477181946-6428a0291777', 8, 1),
  (4, 'Baked Sweet Potato Fries', 'Crispy baked fries with herbs.', 140.00, 260, 'Vegan', 'https://images.unsplash.com/photo-1576107232684-1279f390859f', 14, 1),
  (5, 'Fresh Orange Cooler', 'Freshly squeezed orange drink.', 110.00, 90, 'Vegan', 'https://images.unsplash.com/photo-1600271886742-f049cd5bba3f', 5, 1),
  (6, 'Classic Mac and Cheese', 'Creamy comfort food favorite.', 260.00, 540, 'Veg', 'https://images.unsplash.com/photo-1543332164-6e82f355bad5', 18, 1),
  (7, 'Herbal Grilled Fish', 'Light grilled fish with herbs and lemon.', 380.00, 330, 'Keto', 'https://images.unsplash.com/photo-1559847844-5315695dadae', 22, 1),
  (8, 'Chicken Clear Soup', 'Light warm soup with lean chicken.', 210.00, 170, 'High Protein', 'https://images.unsplash.com/photo-1547592166-23ac45744acd', 16, 1),
  (9, 'Lean Chicken Steak', 'High-protein grilled chicken steak.', 420.00, 450, 'High Protein', 'https://images.unsplash.com/photo-1600891964092-4316c288032e', 25, 1),
  (10, 'Keto Veggie Wrap', 'Low-carb wrap with grilled vegetables.', 280.00, 290, 'Keto', 'https://images.unsplash.com/photo-1625944524162-4f9d63534e65', 16, 1);

INSERT INTO addresses (user_id, label, address_line, city, state, postal_code, is_default)
VALUES
  (2, 'Home', '12 Green Street, Anna Nagar', 'Chennai', 'Tamil Nadu', '600040', 1);

INSERT INTO orders (user_id, address_id, total_amount, payment_method, payment_status, status)
VALUES
  (2, 1, 500.00, 'COD', 'Pending', 'Placed'),
  (2, 1, 760.00, 'Online', 'Paid', 'Delivered');

INSERT INTO order_items (order_id, food_item_id, quantity, unit_price)
VALUES
  (1, 1, 1, 180.00),
  (1, 5, 1, 190.00),
  (1, 8, 1, 110.00),
  (2, 3, 1, 320.00),
  (2, 12, 1, 420.00),
  (2, 8, 1, 20.00);

INSERT INTO reviews (user_id, food_item_id, rating, comment)
VALUES
  (2, 3, 5, 'Perfect for post workout meal.'),
  (2, 5, 4, 'Loved this dessert after a happy day.'),
  (2, 9, 5, 'Solid comfort food taste and texture.'),
  (2, 10, 4, 'Light and healthy for night dinner.');
