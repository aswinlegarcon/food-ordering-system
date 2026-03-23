import { ReactNode, createContext, useContext, useMemo, useState } from "react";
import { CartItem, FoodItem } from "../types";

interface CartContextValue {
  cartItems: CartItem[];
  addToCart: (foodItem: FoodItem) => void;
  incrementItem: (foodItem: FoodItem) => void;
  decrementItem: (foodItemId: number) => void;
  getItemQuantity: (foodItemId: number) => number;
  updateQuantity: (foodItemId: number, quantity: number) => void;
  removeFromCart: (foodItemId: number) => void;
  clearCart: () => void;
  totalAmount: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const normalizeCartItem = (item: CartItem): CartItem => ({
    ...item,
    foodItem: {
      ...item.foodItem,
      price: Number(item.foodItem.price),
      calories: Number(item.foodItem.calories),
      avg_rating: Number(item.foodItem.avg_rating || 0)
    },
    quantity: Number(item.quantity)
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const raw = localStorage.getItem("cartItems");
    if (!raw) {
      return [];
    }
    try {
      const parsed = JSON.parse(raw) as CartItem[];
      return parsed.map(normalizeCartItem);
    } catch {
      return [];
    }
  });

  const persist = (items: CartItem[]) => {
    const normalized = items.map(normalizeCartItem);
    setCartItems(normalized);
    localStorage.setItem("cartItems", JSON.stringify(normalized));
  };

  const addToCart = (foodItem: FoodItem) => {
    const existing = cartItems.find((item) => item.foodItem.id === foodItem.id);
    if (existing) {
      updateQuantity(foodItem.id, existing.quantity + 1);
      return;
    }
    persist([...cartItems, { foodItem, quantity: 1 }]);
  };

  const incrementItem = (foodItem: FoodItem) => {
    addToCart(foodItem);
  };

  const decrementItem = (foodItemId: number) => {
    const existing = cartItems.find((item) => item.foodItem.id === foodItemId);
    if (!existing) {
      return;
    }
    updateQuantity(foodItemId, existing.quantity - 1);
  };

  const getItemQuantity = (foodItemId: number) => {
    const existing = cartItems.find((item) => item.foodItem.id === foodItemId);
    return existing ? existing.quantity : 0;
  };

  const updateQuantity = (foodItemId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(foodItemId);
      return;
    }
    const updated = cartItems.map((item) =>
      item.foodItem.id === foodItemId ? { ...item, quantity } : item
    );
    persist(updated);
  };

  const removeFromCart = (foodItemId: number) => {
    persist(cartItems.filter((item) => item.foodItem.id !== foodItemId));
  };

  const clearCart = () => {
    persist([]);
  };

  const totalAmount = useMemo(
    () => cartItems.reduce((sum, item) => sum + Number(item.foodItem.price) * item.quantity, 0),
    [cartItems]
  );

  const value = useMemo(
    () => ({
      cartItems,
      addToCart,
      incrementItem,
      decrementItem,
      getItemQuantity,
      updateQuantity,
      removeFromCart,
      clearCart,
      totalAmount
    }),
    [cartItems, totalAmount]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
};
