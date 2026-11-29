
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { forgotPassword } from "../../services/authService";
import "../../styles/auth.css";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    try {
      const res = await forgotPassword({
        email: normalizedEmail
      });

      setMessage(res.data.message);

      // Go to OTP verification and reset password page
      navigate("/reset-password", {
        state: { email: normalizedEmail }
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send verification code. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">

        <h2>Forgot Password? 🔐</h2>

        <p style={{
          textAlign: "center",
          color: "#64748b",
          marginBottom: "20px"
        }}>
          Enter your registered email address.
          We will send a 6-digit verification code to your Gmail.
        </p>

        {message && (
          <div style={{
            background: "#dcfce7",
            color: "#166534",
            padding: "12px",
            borderRadius: "5px",
            marginBottom: "15px",
            fontSize: "0.9rem"
          }}>
            {message}
          </div>
        )}

        {error && (
          <div style={{
            background: "#fee2e2",
            color: "#b91c1c",
            padding: "12px",
            borderRadius: "5px",
            marginBottom: "15px",
            fontSize: "0.9rem"
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "10px",
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "5px",
              fontWeight: "bold",
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Sending OTP..." : "Send Verification Code"}
          </button>

        </form>

        <p style={{
          textAlign: "center",
          marginTop: "20px"
        }}>
          Remember your password?{" "}
          <Link to="/">Back to Login</Link>
        </p>

      </div>
    </div>
  );
}

export default ForgotPassword;
