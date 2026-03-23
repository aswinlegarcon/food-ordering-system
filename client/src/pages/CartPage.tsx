import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { applyImageFallback } from "../utils/image";

const CartPage = () => {
  const { cartItems, updateQuantity, removeFromCart, totalAmount } = useCart();

  return (
    <main className="page">
      <section className="panel">
        <h2>Your Cart</h2>
        {cartItems.length === 0 ? (
          <p>Cart is empty. Add items from menu.</p>
        ) : (
          <div className="cart-list">
            {cartItems.map((item) => (
              <article className="cart-item" key={item.foodItem.id}>
                <img src={item.foodItem.image_url} alt={item.foodItem.name} onError={applyImageFallback} />
                <div>
                  <h4>{item.foodItem.name}</h4>
                  <p>Rs. {Number(item.foodItem.price).toFixed(2)}</p>
                  <div className="inline-actions">
                    <button onClick={() => updateQuantity(item.foodItem.id, item.quantity - 1)}>-</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.foodItem.id, item.quantity + 1)}>+</button>
                    <button onClick={() => removeFromCart(item.foodItem.id)}>Remove</button>
                  </div>
                </div>
              </article>
            ))}

            <h3>Total: Rs. {totalAmount.toFixed(2)}</h3>
            <Link to="/checkout" className="btn-primary">
              Proceed to Checkout
            </Link>
          </div>
        )}
      </section>
    </main>
  );
};

export default CartPage;
