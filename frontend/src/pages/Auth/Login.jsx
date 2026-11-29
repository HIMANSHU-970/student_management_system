
import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../../services/authService";
import { AuthContext } from "../../context/AuthContext";
import "../../styles/auth.css";

function Login() {
  const navigate = useNavigate();
  const { saveUser } = useContext(AuthContext);

  const [role, setRole] = useState("student");
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await loginUser({
        email: form.email.trim().toLowerCase(),
        password: form.password
      });

      if (res && res.data) {
        const { user, token } = res.data;
        performLoginSuccess({ ...user, token }, user.role);
      }

    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  const performLoginSuccess = (user, userRole) => {
    localStorage.setItem("token", user.token);
    localStorage.setItem("role", userRole.toLowerCase());
    localStorage.setItem("userName", user.name || "User");

    saveUser({ ...user, role: userRole.toLowerCase() });

    setTimeout(() => {
      const roleRoutes = {
        student: "/student",
        teacher: "/teacher",
        admin: "/admin"
      };

      navigate(roleRoutes[userRole.toLowerCase()] || "/", {
        replace: true
      });
    }, 100);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Welcome Back 👋</h2>

        <div style={{
          display: "flex",
          gap: "10px",
          marginBottom: "20px"
        }}>
          {["student", "teacher", "admin"].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRole(r);
                setError("");
              }}
              style={{
                flex: 1,
                padding: "8px",
                background: role === r ? "#2563eb" : "#e2e8f0",
                color: role === r ? "white" : "black",
                border: "none",
                borderRadius: "5px",
                textTransform: "capitalize",
                cursor: "pointer"
              }}
            >
              {r}
            </button>
          ))}
        </div>

        {error && (
          <div style={{
            background: "#ef4444",
            color: "white",
            padding: "10px",
            borderRadius: "5px",
            marginBottom: "15px",
            fontSize: "0.85rem"
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            required
          />

          {/* Password Input with Show/Hide Button */}
          <div style={{
            position: "relative",
            width: "100%"
          }}>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter Password"
              value={form.password}
              onChange={handleChange}
              required
              style={{
                width: "100%",
                boxSizing: "border-box",
                paddingRight: "45px"
              }}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
              style={{
                position: "absolute",
                right: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                padding: "5px",
                fontSize: "20px",
                color: "#334155",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              {showPassword ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 3l18 18" />
                  <path d="M10.58 10.58a2 2 0 002.83 2.83" />
                  <path d="M9.88 5.09A10.8 10.8 0 0112 4.9c5 0 9 4.1 10 7.1a11.8 11.8 0 01-4.2 5.2" />
                  <path d="M6.61 6.61C4.1 8 2.5 10 2 12c.5 2 4.5 7.1 10 7.1 1.2 0 2.3-.2 3.3-.7" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>

          {/* Forgot Password Link */}
          <div style={{
            textAlign: "right",
            marginBottom: "15px"
          }}>
            <Link
              to="/forgot-password"
              style={{
                color: "#ffffff",
                textDecoration: "underline",
                fontSize: "0.9rem",
                fontWeight: "600"
              }}
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              cursor: "pointer",
              width: "100%",
              padding: "10px",
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "5px",
              fontWeight: "bold"
            }}
          >
            {loading ? "Verifying..." : "Secure Login"}
          </button>
        </form>

        <p style={{
          marginTop: "15px",
          textAlign: "center",
          color: "#ffffff"
        }}>
          Don't have an account?{" "}
          <Link
            to="/signup"
            style={{
              color: "#ffffff",
              fontWeight: "600",
              textDecoration: "underline"
            }}
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
