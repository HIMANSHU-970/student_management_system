
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { resetPassword } from "../../services/authService";
import "../../styles/auth.css";

function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email || "";

  const [form, setForm] = useState({
    otp: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: name === "otp" ? value.replace(/\D/g, "").slice(0, 6) : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!email) {
      setError("Please request a password reset OTP again.");
      return;
    }

    if (form.otp.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    if (form.newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await resetPassword({
        email,
        otp: form.otp,
        newPassword: form.newPassword
      });

      setMessage(res.data.message);

      setForm({
        otp: "",
        newPassword: "",
        confirmPassword: ""
      });

      setTimeout(() => {
        navigate("/");
      }, 2500);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to reset password. OTP may be invalid or expired."
      );
    } finally {
      setLoading(false);
    }
  };

  const passwordEyeButton = (visible, toggle, label) => (
    <button
      type="button"
      onClick={toggle}
      aria-label={visible ? `Hide ${label}` : `Show ${label}`}
      title={visible ? "Hide password" : "Show password"}
      style={{
        position: "absolute",
        right: "12px",
        top: "50%",
        transform: "translateY(-50%)",
        background: "transparent",
        border: "none",
        cursor: "pointer",
        padding: "5px",
        display: "flex",
        alignItems: "center",
        color: "#334155"
      }}
    >
      {visible ? (
        <svg width="22" height="22" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3l18 18" />
          <path d="M10.58 10.58a2 2 0 002.83 2.83" />
          <path d="M9.88 5.09A10.8 10.8 0 0112 4.9c5 0 9 4.1 10 7.1a11.8 11.8 0 01-4.2 5.2" />
          <path d="M6.61 6.61C4.1 8 2.5 10 2 12c.5 2 4.5 7.1 10 7.1 1.2 0 2.3-.2 3.3-.7" />
        </svg>
      ) : (
        <svg width="22" height="22" viewBox="0 0 24 24"
          fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </button>
  );

  return (
    <div className="auth-container">
      <div className="auth-card">

        <h2>Reset Password 🔐</h2>

        <p style={{
          textAlign: "center",
          color: "#64748b",
          marginBottom: "20px"
        }}>
          Enter the OTP sent to your registered Gmail and create a new password.
        </p>

        {email && (
          <p style={{
            textAlign: "center",
            color: "#2563eb",
            fontWeight: "500",
            marginBottom: "15px"
          }}>
            {email}
          </p>
        )}

        {message && (
          <div style={{
            background: "#dcfce7",
            color: "#166534",
            padding: "12px",
            borderRadius: "5px",
            marginBottom: "15px"
          }}>
            {message}
            <p>Redirecting to login...</p>
          </div>
        )}

        {error && (
          <div style={{
            background: "#fee2e2",
            color: "#b91c1c",
            padding: "12px",
            borderRadius: "5px",
            marginBottom: "15px"
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            name="otp"
            placeholder="Enter 6-digit OTP"
            value={form.otp}
            onChange={handleChange}
            inputMode="numeric"
            maxLength="6"
            required
          />

          <div style={{ position: "relative", width: "100%" }}>
            <input
              type={showPassword ? "text" : "password"}
              name="newPassword"
              placeholder="Enter New Password"
              value={form.newPassword}
              onChange={handleChange}
              minLength="8"
              required
              style={{
                width: "100%",
                boxSizing: "border-box",
                paddingRight: "45px"
              }}
            />

            {passwordEyeButton(
              showPassword,
              () => setShowPassword(!showPassword),
              "password"
            )}
          </div>

          <div style={{ position: "relative", width: "100%" }}>
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Confirm New Password"
              value={form.confirmPassword}
              onChange={handleChange}
              minLength="8"
              required
              style={{
                width: "100%",
                boxSizing: "border-box",
                paddingRight: "45px"
              }}
            />

            {passwordEyeButton(
              showConfirmPassword,
              () => setShowConfirmPassword(!showConfirmPassword),
              "confirm password"
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !!message}
            style={{
              width: "100%",
              padding: "10px",
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "5px",
              fontWeight: "bold",
              cursor: loading || message ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Verifying OTP..." : "Verify OTP & Reset Password"}
          </button>

        </form>

        <p style={{
          textAlign: "center",
          marginTop: "20px"
        }}>
          <Link to="/forgot-password">Request New OTP</Link>
          {" | "}
          <Link to="/">Back to Login</Link>
        </p>

      </div>
    </div>
  );
}

export default ResetPassword;
