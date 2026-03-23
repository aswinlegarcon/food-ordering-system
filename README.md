# Smart Food Ordering System

A complete full-stack web application with AI-driven food recommendations based on mood, diet preference, and time of day.

## Tech Stack

- Frontend: React + TypeScript + CSS (Vite)
- Backend: Node.js + Express
- Database: MySQL
- Auth: JWT

## Features

## Pages Included

- Home Page
- Login / Signup Page
- Profile Page
- Menu Page
- Food Details Page
- Cart Page
- Checkout Page
- Order History Page
- Admin Dashboard

### User Features

- User signup/login
- User profile management
- Address management
- Browse menu by categories
- Search and filter (price, rating, diet)
- Food details (image, calories, price, reviews)
- Add to cart and update quantity
- Checkout flow
- Payment options: Cash on Delivery + mock online payment with screenshot upload proof
- Order history and status tracking

### Smart Features

- Mood-based recommendation logic
  - Happy -> Desserts/Snacks
  - Sad -> Comfort Food/Meals
  - Gym -> High Protein/Keto
- Diet-based recommendation filter
  - Veg, Vegan, Keto, High Protein
- Time-based suggestion logic
  - Morning -> Breakfast/Drinks
  - Afternoon -> Meals/Snacks
  - Night -> Light Food/Soups
- Calorie display on all food cards/details
- Ratings and reviews with top-rated items section

### Admin Features

- Admin login
- Add/Edit/Delete food items
- Manage order statuses
- View users
- Dashboard analytics
  - Orders per day
  - Top ordered items
  - Revenue summary

## Project Structure

```text
Nivash-Food-Ordering-System/
  client/
    src/
      components/
      context/
      pages/
      services/
      App.tsx
      main.tsx
      styles.css
    package.json
    .env.example
  server/
    src/
      config/
      middleware/
      routes/
      utils/
      index.js
    package.json
    .env.example
  database/
    schema.sql
    seed.sql
  README.md
```

## Database Setup (MySQL)

1. Open MySQL CLI or MySQL Workbench.
2. Run schema script:

```sql
SOURCE path/to/database/schema.sql;
```

3. Run seed script:

```sql
SOURCE path/to/database/seed.sql;
```

If your database already exists from an older version, run migration script:

```sql
SOURCE path/to/database/alter_add_payment_screenshot.sql;
```

If seeded default accounts exist but login fails, run credentials fix script:

```sql
SOURCE path/to/database/alter_fix_seed_credentials.sql;
```

### Default Seed Accounts

- Admin:
  - email: admin@smartbite.com
  - password: password
- User:
  - email: user@smartbite.com
  - password: password

## Backend Setup (Express)

1. Open terminal in server folder:

```bash
cd server
```

2. Install dependencies:

```bash
npm install
```

3. Create .env file from .env.example and fill values:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=smart_food_ordering
JWT_SECRET=super_secret_jwt_key
```

4. Start backend:

```bash
npm run dev
```

Backend will run on: http://localhost:5000

## Frontend Setup (React + TS)

1. Open terminal in client folder:

```bash
cd client
```

2. Install dependencies:

```bash
npm install
```

3. Create .env file from .env.example:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

4. Start frontend:

```bash
npm run dev
```

Frontend will run on: http://localhost:5173

## API Quick Reference

### Auth

- POST /api/auth/signup
- POST /api/auth/login

### User

- GET /api/users/profile
- PUT /api/users/profile
- GET /api/users/addresses
- POST /api/users/addresses

### Food

- GET /api/food
- GET /api/food/categories
- GET /api/food/top-rated
- GET /api/food/recommendations?mood=Happy&diet=Veg&time=Morning
- GET /api/food/:id

### Orders

- POST /api/orders/checkout
- GET /api/orders/my-orders
- GET /api/orders/:id

### Reviews

- POST /api/reviews
- GET /api/reviews/food/:foodItemId

### Admin

- GET /api/admin/users
- GET /api/admin/orders
- PUT /api/admin/orders/:id/status
- GET /api/admin/orders/:id/payment-screenshot
- POST /api/admin/food
- PUT /api/admin/food/:id
- DELETE /api/admin/food/:id
- GET /api/admin/analytics

## Notes

- This project uses localStorage for auth token and cart persistence in frontend.
- Online payment is a mock flow for demonstration, but payment screenshot proof is stored in DB and visible to admin.
- In production, add:
  - Input validation (Joi/Zod/express-validator)
  - Rate limiting and helmet security
  - HTTPS + secure cookies
  - Real payment gateway integration
  - Better image hosting/CDN

## Build Commands

Backend:

```bash
cd server
npm start
```

Frontend:

```bash
cd client
npm run build
npm run preview
```
