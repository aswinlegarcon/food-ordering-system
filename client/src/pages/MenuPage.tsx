import { useEffect, useState } from "react";
import api from "../services/api";
import { Category, FoodItem } from "../types";
import FoodCard from "../components/FoodCard";

const MenuPage = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<FoodItem[]>([]);
  const [filters, setFilters] = useState({
    category: "",
    search: "",
    minPrice: "",
    maxPrice: "",
    minRating: "",
    diet: ""
  });

  const loadMenu = async () => {
    const { data } = await api.get<FoodItem[]>("/food", { params: filters });
    setItems(data);
  };

  useEffect(() => {
    const loadInitial = async () => {
      const categoryResponse = await api.get<Category[]>("/food/categories");
      setCategories(categoryResponse.data);
      await loadMenu();
    };
    loadInitial();
  }, []);

  return (
    <main className="page">
      <section className="panel">
        <h2>Explore Menu</h2>
        <div className="filter-grid">
          <input
            placeholder="Search foods"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.name}>
                {category.name}
              </option>
            ))}
          </select>
          <select value={filters.diet} onChange={(e) => setFilters({ ...filters, diet: e.target.value })}>
            <option value="">All Diet Types</option>
            <option value="Veg">Veg</option>
            <option value="Vegan">Vegan</option>
            <option value="Keto">Keto</option>
            <option value="High Protein">High Protein</option>
          </select>
          <input
            type="number"
            placeholder="Min Price"
            value={filters.minPrice}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
          />
          <input
            type="number"
            placeholder="Max Price"
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
          />
          <select
            value={filters.minRating}
            onChange={(e) => setFilters({ ...filters, minRating: e.target.value })}
          >
            <option value="">Any Rating</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
            <option value="4.5">4.5+</option>
          </select>
          <button className="btn-primary" onClick={loadMenu}>Apply Filters</button>
        </div>
      </section>

      <section className="food-grid">
        {items.map((item) => (
          <FoodCard key={item.id} item={item} />
        ))}
      </section>
    </main>
  );
};

export default MenuPage;
