import { useEffect, useState } from "react";
import api from "../services/api";
import { Category, FoodItem } from "../types";

interface AdminOrder {
  id: number;
  total_amount: number;
  status: string;
  user_name: string;
  user_email: string;
  payment_method: string;
  payment_status: string;
  has_payment_screenshot: number;
  total_units: number;
  items_summary: string;
  created_at: string;
}

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface Analytics {
  ordersPerDay: Array<{ order_date: string; total_orders: number }>;
  topItems: Array<{ name: string; total_quantity: number }>;
  summary: {
    total_orders: number;
    revenue: number;
    delivered_orders: number;
  };
}

const AdminDashboardPage = () => {
  const [loadError, setLoadError] = useState("");
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [menu, setMenu] = useState<FoodItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [isAddFoodOpen, setIsAddFoodOpen] = useState(false);
  const [editingFoodId, setEditingFoodId] = useState<number | null>(null);
  const [editFoodForm, setEditFoodForm] = useState({
    categoryId: 1,
    name: "",
    description: "",
    price: 0,
    calories: 0,
    dietType: "Veg",
    imageUrl: "",
    prepTimeMinutes: 20,
    isAvailable: true
  });

  const [newFood, setNewFood] = useState({
    categoryId: 1,
    name: "",
    description: "",
    price: 0,
    calories: 0,
    dietType: "Veg",
    imageUrl: "",
    prepTimeMinutes: 20,
    isAvailable: true
  });

  const loadData = async () => {
    setLoadError("");
    const results = await Promise.allSettled([
      api.get<AdminOrder[]>("/admin/orders"),
      api.get<AdminUser[]>("/admin/users"),
      api.get<FoodItem[]>("/food"),
      api.get<Analytics>("/admin/analytics"),
      api.get<Category[]>("/food/categories")
    ]);

    if (results[0].status === "fulfilled") {
      setOrders(results[0].value.data);
    }
    if (results[1].status === "fulfilled") {
      setUsers(results[1].value.data);
    }
    if (results[2].status === "fulfilled") {
      setMenu(results[2].value.data);
    }
    if (results[3].status === "fulfilled") {
      setAnalytics(results[3].value.data);
    }
    if (results[4].status === "fulfilled") {
      setCategories(results[4].value.data);
    }

    if (results.some((result) => result.status === "rejected")) {
      setLoadError("Some admin data could not be loaded. Please refresh after backend restart.");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addFood = async () => {
    await api.post("/admin/food", newFood);
    setNewFood({
      categoryId: 1,
      name: "",
      description: "",
      price: 0,
      calories: 0,
      dietType: "Veg",
      imageUrl: "",
      prepTimeMinutes: 20,
      isAvailable: true
    });
    await loadData();
  };

  const deleteFood = async (id: number) => {
    await api.delete(`/admin/food/${id}`);
    await loadData();
  };

  const startEditFood = (item: FoodItem) => {
    setEditingFoodId(item.id);
    setEditFoodForm({
      categoryId: item.category_id,
      name: item.name,
      description: item.description,
      price: Number(item.price),
      calories: Number(item.calories),
      dietType: item.diet_type,
      imageUrl: item.image_url,
      prepTimeMinutes: Number(item.prep_time_minutes),
      isAvailable: item.is_available === 1
    });
  };

  const cancelEditFood = () => {
    setEditingFoodId(null);
  };

  const submitEditFood = async () => {
    if (!editingFoodId) {
      return;
    }

    await api.put(`/admin/food/${editingFoodId}`, editFoodForm);
    setEditingFoodId(null);
    await loadData();
  };

  const updateOrderStatus = async (id: number, status: string) => {
    await api.put(`/admin/orders/${id}/status`, { status });
    await loadData();
  };

  const viewPaymentScreenshot = async (orderId: number) => {
    try {
      const response = await api.get(`/admin/orders/${orderId}/payment-screenshot`, {
        responseType: "blob"
      });
      const imageUrl = URL.createObjectURL(response.data);
      window.open(imageUrl, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(imageUrl), 10_000);
    } catch {
      window.alert("Could not load payment screenshot.");
    }
  };

  return (
    <main className="page">
      {loadError && (
        <section className="panel">
          <p className="error-text">{loadError}</p>
        </section>
      )}
      <section className="panel">
        <h2>Admin Dashboard</h2>
        {analytics && (
          <div className="stat-grid">
            <article className="stat-card">
              <h4>Total Orders</h4>
              <p>{analytics.summary.total_orders}</p>
            </article>
            <article className="stat-card">
              <h4>Total Revenue</h4>
              <p>Rs. {Number(analytics.summary.revenue || 0).toFixed(2)}</p>
            </article>
            <article className="stat-card">
              <h4>Delivered</h4>
              <p>{analytics.summary.delivered_orders}</p>
            </article>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="inline-actions">
          <h3>Add Food Item</h3>
          <button className="btn-secondary" onClick={() => setIsAddFoodOpen((prev) => !prev)}>
            {isAddFoodOpen ? "Close Add Dish" : "Add New Dish"}
          </button>
        </div>

        {isAddFoodOpen && (
          <div className="admin-inline-edit reveal-up">
            <div className="admin-inline-grid">
              <label className="field-label">
                Category
                <select
                  value={newFood.categoryId}
                  onChange={(e) => setNewFood({ ...newFood, categoryId: Number(e.target.value) })}
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field-label">
                Name
                <input
                  value={newFood.name}
                  onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
                />
              </label>

              <label className="field-label field-span-2">
                Description
                <input
                  value={newFood.description}
                  onChange={(e) => setNewFood({ ...newFood, description: e.target.value })}
                />
              </label>

              <label className="field-label">
                Price
                <input
                  type="number"
                  value={newFood.price}
                  onChange={(e) => setNewFood({ ...newFood, price: Number(e.target.value) })}
                />
              </label>

              <label className="field-label">
                Calories
                <input
                  type="number"
                  value={newFood.calories}
                  onChange={(e) => setNewFood({ ...newFood, calories: Number(e.target.value) })}
                />
              </label>

              <label className="field-label">
                Preparation Time (minutes)
                <input
                  type="number"
                  value={newFood.prepTimeMinutes}
                  onChange={(e) => setNewFood({ ...newFood, prepTimeMinutes: Number(e.target.value) })}
                />
              </label>

              <label className="field-label">
                Diet Type
                <select
                  value={newFood.dietType}
                  onChange={(e) => setNewFood({ ...newFood, dietType: e.target.value })}
                >
                  <option>Veg</option>
                  <option>Vegan</option>
                  <option>Keto</option>
                  <option>High Protein</option>
                </select>
              </label>

              <label className="field-label">
                Availability
                <select
                  value={newFood.isAvailable ? "yes" : "no"}
                  onChange={(e) => setNewFood({ ...newFood, isAvailable: e.target.value === "yes" })}
                >
                  <option value="yes">Available</option>
                  <option value="no">Unavailable</option>
                </select>
              </label>

              <label className="field-label field-span-2">
                Image URL
                <input
                  value={newFood.imageUrl}
                  onChange={(e) => setNewFood({ ...newFood, imageUrl: e.target.value })}
                />
              </label>
            </div>

            {newFood.imageUrl && (
              <img className="admin-preview-image" src={newFood.imageUrl} alt="New dish preview" />
            )}

            <div className="inline-actions">
              <button className="btn-primary" onClick={addFood}>Save New Dish</button>
            </div>
          </div>
        )}
      </section>

      <section className="panel">
        <h3>Manage Orders</h3>
        <div className="order-list">
          {orders.map((order) => (
            <article key={order.id} className="order-item admin-order-card">
              <div className="admin-order-header">
                <h4>Order #{order.id}</h4>
                <span className="chip">{order.status}</span>
              </div>

              <p><strong>Customer:</strong> {order.user_name} ({order.user_email})</p>
              <p><strong>Total:</strong> Rs. {Number(order.total_amount).toFixed(2)}</p>
              <p><strong>Units:</strong> {Number(order.total_units)}</p>
              <p><strong>Payment:</strong> {order.payment_method} ({order.payment_status})</p>
              <p><strong>Placed:</strong> {new Date(order.created_at).toLocaleString()}</p>

              <div className="admin-order-products">
                <p><strong>Products to Deliver</strong></p>
                <ul>
                  {order.items_summary.split(" | ").map((item) => (
                    <li key={`${order.id}-${item}`}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="inline-actions">
                {order.has_payment_screenshot === 1 && (
                  <button className="btn-secondary" onClick={() => viewPaymentScreenshot(order.id)}>
                    View Payment Screenshot
                  </button>
                )}
                <label className="field-label">
                  Update Status
                  <select
                    value={order.status}
                    onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                  >
                    <option>Placed</option>
                    <option>Preparing</option>
                    <option>Out for Delivery</option>
                    <option>Delivered</option>
                    <option>Cancelled</option>
                  </select>
                </label>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <h3>Menu Items</h3>
        <div className="order-list">
          {menu.map((item) => (
            <article key={item.id} className="order-item">
              <p>{item.name} ({item.category_name}) - Rs. {Number(item.price).toFixed(2)}</p>
              <div className="inline-actions">
                <button
                  className="btn-secondary"
                  onClick={() => {
                    if (editingFoodId === item.id) {
                      cancelEditFood();
                    } else {
                      startEditFood(item);
                    }
                  }}
                >
                  {editingFoodId === item.id ? "Close Edit" : "Edit"}
                </button>
              </div>

              {editingFoodId === item.id && (
                <div className="admin-inline-edit reveal-up">
                  <h4>Edit {item.name}</h4>
                  <div className="admin-inline-grid">
                    <label className="field-label">
                      Category
                      <select
                        value={editFoodForm.categoryId}
                        onChange={(e) =>
                          setEditFoodForm({ ...editFoodForm, categoryId: Number(e.target.value) })
                        }
                      >
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="field-label">
                      Name
                      <input
                        value={editFoodForm.name}
                        onChange={(e) => setEditFoodForm({ ...editFoodForm, name: e.target.value })}
                      />
                    </label>

                    <label className="field-label field-span-2">
                      Description
                      <input
                        value={editFoodForm.description}
                        onChange={(e) => setEditFoodForm({ ...editFoodForm, description: e.target.value })}
                      />
                    </label>

                    <label className="field-label">
                      Price
                      <input
                        type="number"
                        value={editFoodForm.price}
                        onChange={(e) => setEditFoodForm({ ...editFoodForm, price: Number(e.target.value) })}
                      />
                    </label>

                    <label className="field-label">
                      Calories
                      <input
                        type="number"
                        value={editFoodForm.calories}
                        onChange={(e) => setEditFoodForm({ ...editFoodForm, calories: Number(e.target.value) })}
                      />
                    </label>

                    <label className="field-label">
                      Preparation Time (minutes)
                      <input
                        type="number"
                        value={editFoodForm.prepTimeMinutes}
                        onChange={(e) =>
                          setEditFoodForm({ ...editFoodForm, prepTimeMinutes: Number(e.target.value) })
                        }
                      />
                    </label>

                    <label className="field-label">
                      Diet Type
                      <select
                        value={editFoodForm.dietType}
                        onChange={(e) => setEditFoodForm({ ...editFoodForm, dietType: e.target.value })}
                      >
                        <option>Veg</option>
                        <option>Vegan</option>
                        <option>Keto</option>
                        <option>High Protein</option>
                      </select>
                    </label>

                    <label className="field-label">
                      Availability
                      <select
                        value={editFoodForm.isAvailable ? "yes" : "no"}
                        onChange={(e) =>
                          setEditFoodForm({ ...editFoodForm, isAvailable: e.target.value === "yes" })
                        }
                      >
                        <option value="yes">Available</option>
                        <option value="no">Unavailable</option>
                      </select>
                    </label>

                    <label className="field-label field-span-2">
                      Image URL
                      <input
                        value={editFoodForm.imageUrl}
                        onChange={(e) => setEditFoodForm({ ...editFoodForm, imageUrl: e.target.value })}
                      />
                    </label>
                  </div>

                  {editFoodForm.imageUrl && (
                    <img className="admin-preview-image" src={editFoodForm.imageUrl} alt="Preview" />
                  )}

                  <div className="inline-actions">
                    <button className="btn-primary" onClick={submitEditFood}>Save Changes</button>
                    <button className="btn-ghost" onClick={cancelEditFood}>Cancel</button>
                  </div>
                </div>
              )}

              <button className="btn-ghost" onClick={() => deleteFood(item.id)}>
                Delete
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="panel">
        <h3>Users</h3>
        <div className="order-list">
          {users.map((user) => (
            <article key={user.id} className="order-item">
              <p>{user.name}</p>
              <p>{user.email}</p>
              <p>{user.role}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};

export default AdminDashboardPage;
