import { FormEvent, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import { FoodItem, Review } from "../types";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { applyImageFallback } from "../utils/image";

const FoodDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, incrementItem, decrementItem, getItemQuantity } = useCart();
  const [food, setFood] = useState<FoodItem | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const loadData = async () => {
    const foodResponse = await api.get<FoodItem>(`/food/${id}`);
    setFood(foodResponse.data);

    const reviewResponse = await api.get<Review[]>(`/reviews/food/${id}`);
    setReviews(reviewResponse.data);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const submitReview = async (e: FormEvent) => {
    e.preventDefault();
    await api.post("/reviews", { foodItemId: Number(id), rating, comment });
    setComment("");
    setRating(5);
    await loadData();
  };

  if (!food) {
    return <main className="page">Loading...</main>;
  }

  const quantity = getItemQuantity(food.id);

  const handleAdd = () => {
    if (!user) {
      window.alert("Please login to add items to cart.");
      navigate("/auth");
      return;
    }
    addToCart(food);
  };

  return (
    <main className="page">
      <section className="detail-layout panel reveal-up">
        <img src={food.image_url} alt={food.name} className="detail-image" onError={applyImageFallback} />
        <div>
          <p className="chip">{food.category_name}</p>
          <h2>{food.name}</h2>
          <p className="muted">{food.description}</p>
          <p>Price: Rs. {Number(food.price).toFixed(2)}</p>
          <p>Calories: {food.calories} kcal</p>
          <p>Diet Type: {food.diet_type}</p>
          <p>Average Rating: {Number(food.avg_rating).toFixed(1)}</p>
          {quantity === 0 ? (
            <button className="btn-primary" onClick={handleAdd}>
              Add to Cart
            </button>
          ) : (
            <div className="quantity-pill quantity-pill-large">
              <button onClick={() => decrementItem(food.id)}>-</button>
              <span>{quantity} in cart</span>
              <button onClick={() => incrementItem(food)}>+</button>
            </div>
          )}
        </div>
      </section>

      <section className="panel">
        <h3>Ratings and Reviews</h3>
        <form onSubmit={submitReview} className="review-form">
          <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
            <option value={5}>5</option>
            <option value={4}>4</option>
            <option value={3}>3</option>
            <option value={2}>2</option>
            <option value={1}>1</option>
          </select>
          <input
            placeholder="Write your review"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <button className="btn-primary" type="submit">Submit</button>
        </form>

        <div className="review-list">
          {reviews.map((review) => (
            <article key={review.id} className="review-item">
              <strong>{review.user_name}</strong>
              <span>{review.rating} / 5</span>
              <p>{review.comment}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default FoodDetailsPage;
