import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import api from "../services/api";
import { Address } from "../types";

const CheckoutPage = () => {
  const { cartItems, totalAmount, clearCart } = useCart();
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [paymentScreenshot, setPaymentScreenshot] = useState<File | null>(null);
  const [paymentError, setPaymentError] = useState("");
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState<number | "">("");
  const [newAddress, setNewAddress] = useState({
    label: "Home",
    addressLine: "",
    city: "",
    state: "",
    postalCode: "",
    isDefault: true
  });

  const loadAddresses = async () => {
    try {
      const { data } = await api.get<Address[]>("/users/addresses");
      setAddresses(data);
      if (data.length > 0) {
        setAddressId(data[0].id);
      }
    } catch {
      setAddresses([]);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const saveAddress = async (e: FormEvent) => {
    e.preventDefault();
    await api.post("/users/addresses", newAddress);
    setNewAddress({
      label: "Home",
      addressLine: "",
      city: "",
      state: "",
      postalCode: "",
      isDefault: false
    });
    await loadAddresses();
  };

  const placeOrder = async () => {
    if (cartItems.length === 0) {
      return;
    }

    if (paymentMethod === "Online" && !paymentScreenshot) {
      setPaymentError("Please upload payment screenshot for online payment.");
      return;
    }

    setPaymentError("");

    const formData = new FormData();
    formData.append(
      "items",
      JSON.stringify(
        cartItems.map((item) => ({
          foodItemId: item.foodItem.id,
          quantity: item.quantity
        }))
      )
    );
    formData.append("paymentMethod", paymentMethod);
    formData.append("addressId", String(addressId === "" ? "" : addressId));
    if (paymentScreenshot) {
      formData.append("paymentScreenshot", paymentScreenshot);
    }

    await api.post("/orders/checkout", formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    });
    clearCart();
    setPaymentScreenshot(null);
    navigate("/order-history");
  };

  return (
    <main className="page">
      <section className="panel">
        <h2>Checkout</h2>
        <p>Total Amount: Rs. {totalAmount.toFixed(2)}</p>

        <label>
          Payment Method
          <select
            value={paymentMethod}
            onChange={(e) => {
              const value = e.target.value;
              setPaymentMethod(value);
              if (value === "COD") {
                setPaymentScreenshot(null);
              }
              setPaymentError("");
            }}
          >
            <option value="COD">Cash on Delivery</option>
            <option value="Online">Mock Online Payment</option>
          </select>
        </label>

        {paymentMethod === "Online" && (
          <label>
            Upload Payment Screenshot
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setPaymentScreenshot(e.target.files?.[0] || null)}
            />
            <small className="muted">Accepted formats: PNG, JPG, WEBP (max 5MB)</small>
          </label>
        )}

        {paymentError && <p className="error-text">{paymentError}</p>}

        <label>
          Delivery Address
          <select
            value={addressId}
            onChange={(e) => setAddressId(Number(e.target.value))}
            disabled={addresses.length === 0}
          >
            {addresses.length === 0 && <option value="">No saved addresses</option>}
            {addresses.map((address) => (
              <option key={address.id} value={address.id}>
                {address.label}: {address.address_line}, {address.city}
              </option>
            ))}
          </select>
        </label>

        <button className="btn-primary" onClick={placeOrder}>
          Place Order
        </button>
      </section>

      <section className="panel">
        <h3>Add New Address</h3>
        <form className="stack-form" onSubmit={saveAddress}>
          <input
            placeholder="Label (Home, Work)"
            value={newAddress.label}
            onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
          />
          <input
            placeholder="Address Line"
            value={newAddress.addressLine}
            onChange={(e) => setNewAddress({ ...newAddress, addressLine: e.target.value })}
            required
          />
          <input
            placeholder="City"
            value={newAddress.city}
            onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
            required
          />
          <input
            placeholder="State"
            value={newAddress.state}
            onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
            required
          />
          <input
            placeholder="Postal Code"
            value={newAddress.postalCode}
            onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
            required
          />
          <button className="btn-secondary" type="submit">Save Address</button>
        </form>
      </section>
    </main>
  );
};

export default CheckoutPage;
