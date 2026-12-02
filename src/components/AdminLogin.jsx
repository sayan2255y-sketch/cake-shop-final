
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiUrl } from "../api";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(apiUrl("/user/login"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Login failed");
        return;
      }

      // Only admins can enter the Admin Portal
      if (data.user?.role !== "admin") {
        setMessage("Access denied. Admin account required.");
        return;
      }

      localStorage.setItem("cakeToken", data.token);
      localStorage.setItem("cakeUser", JSON.stringify(data.user));

      navigate("/admin/dashboard");

    } catch (error) {
      setMessage("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      maxWidth: "420px",
      margin: "70px auto",
      padding: "30px",
      border: "1px solid #ddd",
      borderRadius: "12px",
      boxShadow: "0 4px 15px rgba(0,0,0,0.08)"
    }}>
      <h1 style={{ textAlign: "center" }}>Cake Shop Admin</h1>
      <h2 style={{ textAlign: "center" }}>Admin Login</h2>
      <p style={{ textAlign: "center" }}>
        Login to access the Admin Portal
      </p>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Admin Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "15px",
            boxSizing: "border-box"
          }}
        />

        <input
          type="password"
          placeholder="Admin Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "15px",
            boxSizing: "border-box"
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "12px",
            cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          {loading ? "Logging in..." : "Login as Admin"}
        </button>
      </form>

      {message && (
        <p style={{
          textAlign: "center",
          color: "red",
          marginTop: "15px"
        }}>
          {message}
        </p>
      )}

      <p style={{ textAlign: "center", marginTop: "20px" }}>
        <a href="/">Back to Cake Shop</a>
      </p>
    </div>
  );
}

export default AdminLogin;
