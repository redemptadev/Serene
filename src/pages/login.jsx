import { useState } from "react";
import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  ArrowLeft,
  Mail,
  Lock,
  UserRound,
  Building2,
} from "lucide-react";
import { supabase } from "../lib/supabase";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const isHostLogin =
    location.pathname === "/host-login";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleLogin(event) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const {
        data,
        error: loginError,
      } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (loginError) {
        throw loginError;
      }

      const user = data?.user;

      if (!user) {
        throw new Error(
          "No user was returned."
        );
      }

      const {
        data: profile,
        error: profileError,
      } =
        await supabase
          .from("profiles")
          .select(
            "id, full_name, email, role"
          )
          .eq("id", user.id)
          .maybeSingle();

      if (profileError) {
        throw profileError;
      }

      const role =
        profile?.role?.toLowerCase();

      /* HOST LOGIN */

      if (isHostLogin) {
        if (role !== "host") {
          await supabase.auth.signOut();

          throw new Error(
            "This account is not registered as a host. Please use Guest Login instead."
          );
        }

        navigate("/host-dashboard", {
          replace: true,
        });

        return;
      }

      /* GUEST LOGIN */

      if (role === "host") {
        await supabase.auth.signOut();

        throw new Error(
          "This is a host account. Please use Host Login."
        );
      }

      const { error: guestProfileError } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          full_name:
            profile?.full_name ||
            user.user_metadata?.full_name ||
            "",
          email: profile?.email || user.email || "",
          role: "guest",
        }, { onConflict: "id" });

      if (guestProfileError) {
        throw guestProfileError;
      }

      const redirect =
        new URLSearchParams(
          location.search
        ).get("redirect");

      if (redirect) {
        navigate(redirect, {
          replace: true,
        });
      } else {
        navigate("/guest-dashboard", {
          replace: true,
        });
      }
    } catch (err) {
      console.error(
        "LOGIN ERROR:",
        err
      );

      setError(
        err.message ||
          "Unable to sign in."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    if (!email.trim()) {
      setError("Enter your email address first.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      { redirectTo: `${window.location.origin}/login` }
    );

    if (resetError) {
      setError(resetError.message || "Unable to send a reset email.");
    } else {
      setMessage("Password reset instructions have been sent to your email.");
    }

    setLoading(false);
  }

  return (
    <div className="auth-page">

      <div className="auth-card">

        <Link
          to="/"
          className="auth-back"
        >
          <ArrowLeft size={16} />
          Back to Find My BnB Kilifi
        </Link>

        {/* LOGIN TYPE */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "1fr 1fr",
            gap: "10px",
            marginBottom: "35px",
          }}
        >

          <Link
            to="/login"
            style={{
              textDecoration: "none",
              padding: "14px",
              borderRadius: "12px",
              border:
                !isHostLogin
                  ? "2px solid #0A2472"
                  : "1px solid #ddd",
              background:
                !isHostLogin
                  ? "#f3f6ff"
                  : "white",
              color: "#051650",
              textAlign: "center",
              fontWeight: "600",
            }}
          >
            <UserRound
              size={18}
              style={{
                verticalAlign:
                  "middle",
                marginRight: "6px",
              }}
            />

            Guest
          </Link>

          <Link
            to="/host-login"
            style={{
              textDecoration: "none",
              padding: "14px",
              borderRadius: "12px",
              border:
                isHostLogin
                  ? "2px solid #0A2472"
                  : "1px solid #ddd",
              background:
                isHostLogin
                  ? "#f3f6ff"
                  : "white",
              color: "#051650",
              textAlign: "center",
              fontWeight: "600",
            }}
          >
            <Building2
              size={18}
              style={{
                verticalAlign:
                  "middle",
                marginRight: "6px",
              }}
            />

            Host
          </Link>

        </div>

        <div className="section-label">
          {isHostLogin
            ? "HOST PORTAL"
            : "GUEST LOGIN"}
        </div>

        <h1>
          {isHostLogin ? (
            <>
              Welcome
              <br />
              <em>back, host.</em>
            </>
          ) : (
            <>
              Welcome
              <br />
              <em>back.</em>
            </>
          )}
        </h1>

        <p className="auth-intro">
          {isHostLogin
            ? "Sign in to manage your properties, bookings and payments."
            : "Sign in to discover stays and manage your Find My BnB Kilifi bookings."}
        </p>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        {message && (
          <div className="auth-success">
            {message}
          </div>
        )}

        <form
          className="auth-form"
          onSubmit={handleLogin}
        >

          <div className="form-field">

            <label>
              EMAIL
            </label>

            <div className="auth-input">

              <Mail size={18} />

              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) =>
                  setEmail(
                    event.target.value
                  )
                }
                required
              />

            </div>

          </div>

          <div className="form-field">

            <label>
              PASSWORD
            </label>

            <div className="auth-input">

              <Lock size={18} />

              <input
                type="password"
                placeholder="Your password"
                value={password}
                onChange={(event) =>
                  setPassword(
                    event.target.value
                  )
                }
                required
              />

            </div>

          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Signing in..."
              : isHostLogin
              ? "Sign in as host"
              : "Sign in as guest"}
          </button>

          <button
            type="button"
            className="back-home"
            onClick={handleForgotPassword}
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              margin: "18px auto 0",
            }}
          >
            Forgot password?
          </button>

        </form>

        {!isHostLogin && (
          <p className="auth-switch">
            Don't have a guest account?{" "}
            <Link to="/signup">
              Create one
            </Link>
          </p>
        )}

        {isHostLogin && (
          <p
            className="auth-switch"
            style={{
              marginTop: "20px",
            }}
          >
            Looking for a place to stay?{" "}
            <Link to="/login">
              Guest Login
            </Link>
          </p>
        )}

      </div>

    </div>
  );
}

export default Login;