export type UserRole = "user" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface Category {
  id: number;
  name: string;
}

export interface FoodItem {
  id: number;
  category_id: number;
  category_name: string;
  name: string;
  description: string;
  price: number;
  calories: number;
  diet_type: string;
  image_url: string;
  prep_time_minutes: number;
  is_available: number;
  avg_rating: number;
  review_count?: number;
}

export interface Review {
  id: number;
  rating: number;
  comment: string;
  user_name: string;
  created_at: string;
}

export interface Address {
  id: number;
  label: string;
  address_line: string;
  city: string;
  state: string;
  postal_code: string;
  is_default: number;
}

export interface CartItem {
  foodItem: FoodItem;
  quantity: number;
}

export interface Order {
  id: number;
  total_amount: number;
  payment_method: string;
  payment_status: string;
  status: string;
  created_at: string;
}
