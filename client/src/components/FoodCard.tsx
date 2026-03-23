import { Link, useNavigate } from "react-router-dom";
import { FoodItem } from "../types";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { applyImageFallback } from "../utils/image";

const FoodCard = ({ item }: { item: FoodItem }) => {
  const { addToCart, incrementItem, decrementItem, getItemQuantity } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const quantity = getItemQuantity(item.id);

  const handleAdd = () => {
    if (!user) {
      window.alert("Please login to add items to cart.");
      navigate("/auth");
      return;
    }
    addToCart(item);
  };

  return (
    <article className="food-card reveal-up">
      <img src={item.image_url} alt={item.name} className="food-image" onError={applyImageFallback} />
      <div className="food-content">
        <p className="chip">{item.category_name}</p>
        <h3>{item.name}</h3>
        <p className="muted">{item.description}</p>
        <div className="food-meta">
          <span>Rs. {Number(item.price).toFixed(2)}</span>
          <span>{item.calories} kcal</span>
          <span>{Number(item.avg_rating).toFixed(1)} star</span>
        </div>
        <div className="food-actions">
          {quantity === 0 ? (
            <button onClick={handleAdd} className="btn-primary">Add to Cart</button>
          ) : (
            <div className="quantity-pill">
              <button onClick={() => decrementItem(item.id)}>-</button>
              <span>{quantity} in cart</span>
              <button onClick={() => incrementItem(item)}>+</button>
            </div>
          )}
          <Link to={`/food/${item.id}`} className="btn-ghost">View</Link>
        </div>
      </div>
    </article>
  );
};

export default FoodCard;
