import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const navigate = useNavigate();

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="main-header">
      <Link to="/" className="brand">
        SmartBite
      </Link>

      <nav className="nav-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/menu">Menu</NavLink>
        {user && <NavLink to="/profile">Profile</NavLink>}
        <NavLink to="/order-history">Orders</NavLink>
        {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
      </nav>

      <div className="header-actions">
        <Link to="/cart" className="cart-pill">Cart ({cartCount})</Link>
        {!user ? (
          <Link to="/auth" className="btn-secondary">Login</Link>
        ) : (
          <button onClick={handleLogout} className="btn-secondary">Logout</button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
