import { useEffect, useState } from "react";
import api from "../services/api";
import { FoodItem } from "../types";
import FoodCard from "../components/FoodCard";

const HomePage = () => {
  const [topRated, setTopRated] = useState<FoodItem[]>([]);
  const [recommended, setRecommended] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [mood, setMood] = useState("Happy");
  const [diet, setDiet] = useState("Veg");
  const [time, setTime] = useState("Morning");

  useEffect(() => {
    const fetchTopRated = async () => {
      const { data } = await api.get<FoodItem[]>("/food/top-rated");
      setTopRated(data);
    };
    fetchTopRated();
  }, []);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const { data } = await api.get<FoodItem[]>("/food/recommendations", {
        params: { mood, diet, time }
      });
      setRecommended(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, []);

  return (
    <main className="page">
      <section className="hero">
        <div className="hero-overlay" />
        <div className="hero-content">
          <p className="eyebrow">AI Powered Food Discovery</p>
          <h1>Smart Food Ordering System</h1>
          <p>
            Choose mood, diet, and time. Get personalized food recommendations in seconds.
          </p>
        </div>
      </section>

      <section className="panel">
        <h2>Smart Recommendation Engine</h2>
        <div className="form-grid">
          <label>
            Mood
            <select value={mood} onChange={(e) => setMood(e.target.value)}>
              <option>Happy</option>
              <option>Sad</option>
              <option>Gym</option>
            </select>
          </label>

          <label>
            Diet
            <select value={diet} onChange={(e) => setDiet(e.target.value)}>
              <option>Veg</option>
              <option>Vegan</option>
              <option>Keto</option>
              <option>High Protein</option>
            </select>
          </label>

          <label>
            Time
            <select value={time} onChange={(e) => setTime(e.target.value)}>
              <option>Morning</option>
              <option>Afternoon</option>
              <option>Night</option>
            </select>
          </label>

          <button className="btn-primary" onClick={loadRecommendations}>
            {loading ? "Thinking..." : "Recommend Food"}
          </button>
        </div>

        <div className="food-grid">
          {recommended.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Top Rated Dishes</h2>
        <div className="food-grid">
          {topRated.map((item) => (
            <FoodCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </main>
  );
};

export default HomePage;
