import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { User } from "../types";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      if (!isLogin) {
        await api.post("/auth/signup", { name, phone, email, password });
      }

      const { data } = await api.post<{ token: string; user: User }>("/auth/login", {
        email,
        password
      });

      login(data.token, data.user);
      navigate(data.user.role === "admin" ? "/admin" : "/");
    } catch {
      setError("Authentication failed. Please check credentials.");
    }
  };

  return (
    <main className="page narrow">
      <section className="panel auth-panel reveal-up">
        <h2>{isLogin ? "Login" : "Create Account"}</h2>
        <p className="muted">Access your smart food experience.</p>
        <form onSubmit={handleSubmit} className="stack-form">
          {!isLogin && (
            <>
              <input
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                placeholder="Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </>
          )}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="error-text">{error}</p>}

          <button className="btn-primary" type="submit">
            {isLogin ? "Login" : "Sign Up"}
          </button>
        </form>
        <button className="btn-ghost" onClick={() => setIsLogin((s) => !s)}>
          {isLogin ? "Need an account? Sign Up" : "Already have an account? Login"}
        </button>
      </section>
    </main>
  );
};

export default AuthPage;
