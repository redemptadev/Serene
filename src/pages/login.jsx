import {
  ArrowLeft,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Globe,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

function Login() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [accountType, setAccountType] = useState("guest");
  const [showPassword, setShowPassword] = useState(false);

  const isRegistering = mode === "register";

  function handleSubmit(event) {
    event.preventDefault();

    if (accountType === "host") {
      navigate("/host/dashboard");
    } else {
      navigate("/");
    }
  }

  return (
    <div className="auth-page">

      <Link to="/" className="auth-back">
        <ArrowLeft size={17} />
        Back to Coastal Haven
      </Link>

      <div className="auth-card">

        {/* LOGO */}
        <Link to="/" className="auth-logo">
          <div className="brand-mark">
            <span>≈</span>
            <span>≈</span>
            <span>≈</span>
          </div>

          <div>
            <div className="brand-name">
              Coastal Haven
            </div>

            <div className="brand-subtitle">
              KENYAN COAST
            </div>
          </div>
        </Link>

        {/* HEADING */}
        <div className="auth-heading">
          <h1>
            {isRegistering ? (
              <>
                Create your
                <br />
                <em>coastal account.</em>
              </>
            ) : (
              <>
                Welcome
                <br />
                <em>back.</em>
              </>
            )}
          </h1>

          <p>
            {isRegistering
              ? "Join Coastal Haven and discover beautiful stays along the Kenyan coast."
              : "Sign in to continue your Coastal Haven journey."}
          </p>
        </div>

        {/* GUEST / HOST */}
        <div className="account-switch">

          <button
            type="button"
            className={accountType === "guest" ? "active" : ""}
            onClick={() => setAccountType("guest")}
          >
            Guest
          </button>

          <button
            type="button"
            className={accountType === "host" ? "active" : ""}
            onClick={() => setAccountType("host")}
          >
            Host
          </button>

        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit}>

          {isRegistering && (
            <>
              <label>
                <User size={14} />
                Full name
              </label>

              <div className="auth-input">
                <User size={17} />

                <input
                  type="text"
                  placeholder="Your full name"
                  required
                />
              </div>
            </>
          )}

          <label>
            <Mail size={14} />
            Email address
          </label>

          <div className="auth-input">
            <Mail size={17} />

            <input
              type="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <label>
            <Lock size={14} />
            Password
          </label>

          <div className="auth-input">
            <Lock size={17} />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                border: "none",
                background: "none",
                padding: 0,
                color: "inherit",
              }}
            >
              {showPassword ? (
                <EyeOff size={17} />
              ) : (
                <Eye size={17} />
              )}
            </button>
          </div>

          <button
            type="submit"
            className="auth-submit"
          >
            {isRegistering
              ? "Create account"
              : "Sign in"}
          </button>

        </form>

        {/* DIVIDER */}
        <div className="auth-divider">
          or continue with
        </div>

        {/* GOOGLE */}
        <button
          className="google-button"
          type="button"
        >
          <Globe size={17} />
          Continue with Google
        </button>

        {/* FOOTER */}
        <div className="auth-footer">

          {isRegistering
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() =>
              setMode(
                isRegistering
                  ? "login"
                  : "register"
              )
            }
          >
            {isRegistering
              ? " Sign in"
              : " Create one"}
          </button>

        </div>

      </div>
    </div>
  );
}

export default Login;