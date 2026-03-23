import { useEffect, useState } from "react";
import api from "../services/api";
import { Order } from "../types";

const OrderHistoryPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const loadOrders = async () => {
      const { data } = await api.get<Order[]>("/orders/my-orders");
      setOrders(data);
    };
    loadOrders();
  }, []);

  return (
    <main className="page">
      <section className="panel">
        <h2>Order History and Tracking</h2>
        {orders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          <div className="order-list">
            {orders.map((order) => (
              <article className="order-item" key={order.id}>
                <h4>Order #{order.id}</h4>
                <p>Total: Rs. {Number(order.total_amount).toFixed(2)}</p>
                <p>Payment: {order.payment_method} ({order.payment_status})</p>
                <p>Status: {order.status}</p>
                <p>Date: {new Date(order.created_at).toLocaleString()}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default OrderHistoryPage;
