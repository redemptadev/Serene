import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, Mail, Lock, User } from "lucide-react";
import { supabase } from "../lib/supabase";

function Signup() {
  const navigate = useNavigate();
  const location = useLocation();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [verificationRequired, setVerificationRequired] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");

  async function handleSignup(event) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (password.length < 6) {
        throw new Error(
          "Password must be at least 6 characters."
        );
      }

      /*
       * Create the Supabase Auth account.
       *
       * We deliberately do NOT allow normal
       * tourist signup to choose "host".
       */

      const {
        data: signupData,
        error: signupError,
      } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (signupError) {
        throw signupError;
      }

      const user = signupData?.user;

      if (!user) {
        throw new Error(
          "Account could not be created."
        );
      }

      console.log(
        "SIGNUP USER:",
        user
      );

      /*
       * If email confirmation is enabled,
       * Supabase may not give us an active session yet.
       */

      const session =
        signupData?.session;

      /*
       * If we have a session, create the
       * profile immediately.
       */

      if (session) {
        const {
          error: profileError,
        } = await supabase
          .from("profiles")
          .upsert(
            {
              id: user.id,
              full_name: fullName,
              email: email,
              role: "guest",
            },
            {
              onConflict: "id",
            }
          );

        if (profileError) {
          console.error(
            "PROFILE CREATION ERROR:",
            profileError
          );

          throw profileError;
        }

        console.log(
          "GUEST PROFILE CREATED"
        );

        const redirectPath =
          new URLSearchParams(
            location.search
          ).get("redirect");

        if (redirectPath) {
          navigate(
            redirectPath,
            { replace: true }
          );
        } else {
          navigate(
            "/",
            { replace: true }
          );
        }

        return;
      }

      /*
       * If email confirmation is required,
       * the user must confirm their email first.
       *
       * The profile can be created after
       * their first authenticated login.
       */

      setSuccess(
        "Account created! Check your email for the verification code."
      );
      setVerificationRequired(true);

    } catch (err) {
      console.error(
        "SIGNUP ERROR:",
        err
      );

      setError(
        err.message ||
          "Unable to create your account."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerification(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const { data, error: verificationError } = await supabase.auth.verifyOtp({
        email,
        token: verificationCode.trim(),
        type: "signup",
      });

      if (verificationError) throw verificationError;
      if (!data?.user) throw new Error("Email verification could not be completed.");

      const { error: profileError } = await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: fullName.trim(),
        email: data.user.email || email.trim(),
        role: "guest",
      }, { onConflict: "id" });

      if (profileError) throw profileError;

      const redirectPath = new URLSearchParams(location.search).get("redirect");
      navigate(redirectPath || "/guest-dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "That verification code is invalid or expired.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    setLoading(true);
    setError("");

    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
    });

    if (resendError) {
      setError(resendError.message || "Unable to resend the verification email.");
    } else {
      setSuccess("A new verification code has been sent to your email.");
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

        <div className="section-label">
          JOIN FIND MY BNB KILIFI
        </div>

        <h1>
          Create your
          <br />
          <em>account.</em>
        </h1>

        <p className="auth-intro">
          Create an account to discover
          stays and manage your bookings.
        </p>

        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        {success && (
          <div
            className="auth-error"
            style={{
              borderColor:
                "#8cae91",
            }}
          >
            {success}
          </div>
        )}

        {verificationRequired ? (
          <form className="auth-form" onSubmit={handleVerification}>
            <div className="form-field">
              <label>EMAIL VERIFICATION CODE</label>
              <div className="auth-input">
                <Mail size={18} />
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="Enter the code from your email"
                  value={verificationCode}
                  onChange={(event) => setVerificationCode(event.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Verifying..." : "Verify email"}
            </button>

            <button
              type="button"
              className="back-home"
              onClick={handleResendVerification}
              disabled={loading}
              style={{
                border: "none",
                background: "transparent",
                cursor: "pointer",
                margin: "18px auto 0",
              }}
            >
              Resend verification code
            </button>
          </form>
        ) : (
          <form
            className="auth-form"
            onSubmit={handleSignup}
          >

          <div className="form-field">

            <label>
              FULL NAME
            </label>

            <div className="auth-input">

              <User size={18} />

              <input
                type="text"
                placeholder="Your full name"
                value={fullName}
                onChange={(event) =>
                  setFullName(
                    event.target.value
                  )
                }
                required
              />

            </div>

          </div>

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
                placeholder="At least 6 characters"
                value={password}
                onChange={(event) =>
                  setPassword(
                    event.target.value
                  )
                }
                minLength={6}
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
              ? "Creating account..."
              : "Create account"}
          </button>

          </form>
        )}

        <p className="auth-switch">
          Already have an account?{" "}
          <Link to="/login">
            Sign in
          </Link>
        </p>

        <p
          className="auth-switch"
          style={{
            marginTop: "15px",
          }}
        >
          Are you a property host?{" "}
          <Link to="/host-login">
            Host login
          </Link>
        </p>

      </div>

    </div>
  );
}

export default Signup;