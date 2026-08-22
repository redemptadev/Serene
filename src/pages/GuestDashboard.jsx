import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  MapPin,
  User,
  LogOut,
  Home,
  Wallet,
} from "lucide-react";
import { supabase } from "../lib/supabase";

function GuestDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    loadGuestDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadGuestDashboard() {
    try {
      setLoading(true);
      setError("");

      // Get logged-in user
      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      const currentUser = sessionData?.session?.user;

      if (!currentUser) {
        navigate("/login", { replace: true });
        return;
      }

      setUser(currentUser);

      // Get guest profile
      const {
        data: profileData,
        error: profileError,
      } = await supabase
        .from("profiles")
        .select("id, full_name, email, role, created_at")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (profileError) {
        throw profileError;
      }

      setProfile(profileData);

      // Get guest bookings
      const {
        data: bookingData,
        error: bookingError,
      } = await supabase
        .from("bookings")
        .select(`
          *,
          properties (
            id,
            name,
            location,
            image,
            price,
            type
          )
        `)
        .eq("guest_id", currentUser.id)
        .order("created_at", {
          ascending: false,
        });

      if (bookingError) {
        throw bookingError;
      }

      setBookings(bookingData || []);
    } catch (err) {
      console.error("GUEST DASHBOARD ERROR:", err);

      setError(
        err?.message ||
          "Unable to load your dashboard."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();

    navigate("/", {
      replace: true,
    });
  }

  const upcomingBookings = bookings.filter((booking) => {
    if (!booking.check_in) {
      return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return new Date(`${booking.check_in}T00:00:00`) >= today;
  });

  const totalSpent = bookings.reduce(
    (total, booking) =>
      total + Number(booking.amount_paid || 0),
    0
  );

  const totalBalance = bookings.reduce(
    (total, booking) =>
      total + Number(booking.balance || 0),
    0
  );

  if (loading) {
    return (
      <div className="property-not-found">
        <div>
          <h2>Loading your dashboard...</h2>
          <p>
            We're getting your stays ready.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="property-page">

      {/* HEADER */}

      <header className="property-header">
        <Link to="/" className="brand">
          <div className="brand-mark">
            <span>≈</span>
            <span>≈</span>
            <span>≈</span>
          </div>

          <div>
            <div className="brand-name">
              Find My BnB Kilifi
            </div>

            <div className="brand-subtitle">
              GUEST PORTAL
            </div>
          </div>
        </Link>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
          }}
        >
          <Link
            to="/"
            className="back-home"
            style={{
              textDecoration: "none",
            }}
          >
            View stays
          </Link>

          <Link
            to="/guest-profile"
            className="back-home"
            style={{
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <User size={16} />
            My profile
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="back-home"
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </header>

      {/* MAIN */}

      <main className="add-property-main">

        {/* INTRO */}

        <div
          className="add-property-heading"
          style={{
            marginBottom: "40px",
          }}
        >
          <div className="section-label">
            GUEST DASHBOARD
          </div>

          <h1>
            Welcome
            <br />
            <Link
              to="/guest-profile"
              style={{
                color: "inherit",
                textDecoration: "none",
              }}
            >
              <em>
                back,{" "}
                {profile?.full_name ||
                  user?.user_metadata?.full_name ||
                  "Guest"}.
              </em>
            </Link>
          </h1>

          <p>
            View your Find My BnB Kilifi
            reservations and payments.
          </p>
        </div>

        {error && (
          <div
            className="auth-error"
            style={{
              marginBottom: "25px",
            }}
          >
            {error}
          </div>
        )}

        {/* STATS */}

        <section
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(3, minmax(0, 1fr))",
            gap: "18px",
            marginBottom: "55px",
          }}
        >
          <div className="booking-card">
            <CalendarDays size={22} />

            <div className="section-label">
              BOOKINGS
            </div>

            <h2>{bookings.length}</h2>

            <span>
              Total reservations
            </span>
          </div>

          <div className="booking-card">
            <Wallet size={22} />

            <div className="section-label">
              PAID
            </div>

            <h2>
              KSh{" "}
              {totalSpent.toLocaleString()}
            </h2>

            <span>
              Payments made
            </span>
          </div>

          <div className="booking-card">
            <Wallet size={22} />

            <div className="section-label">
              BALANCE
            </div>

            <h2>
              KSh{" "}
              {totalBalance.toLocaleString()}
            </h2>

            <span>
              Outstanding
            </span>
          </div>
        </section>

        {/* PROFILE */}

        <section
          style={{
            marginBottom: "60px",
          }}
        >
          <div className="section-label">
            YOUR PROFILE
          </div>

          <h2>
            Account details
          </h2>

          <div
            className="booking-card"
            style={{
              marginTop: "20px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "20px",
              }}
            >
              <div
                style={{
                  width: "55px",
                  height: "55px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background:
                    "var(--coastal-depth)",
                  color: "white",
                }}
              >
                <User size={24} />
              </div>

              <Link
                to="/guest-profile"
                style={{
                  color: "inherit",
                  textDecoration: "none",
                }}
              >
                <h3>
                  {profile?.full_name ||
                    user?.user_metadata?.full_name ||
                    "Guest"}
                </h3>

                <p>
                  {profile?.email ||
                    user?.email ||
                    "No email"}
                </p>
              </Link>
            </div>
          </div>
        </section>

        {/* BOOKINGS */}

        <section>
          <div
            style={{
              marginBottom: "25px",
            }}
          >
            <div className="section-label">
              YOUR STAYS
            </div>

            <h2>
              Upcoming reservations
            </h2>
          </div>

          {upcomingBookings.length === 0 ? (
            <div className="booking-card">
              <Home size={32} />

              <h3>
                No upcoming stays
              </h3>

              <p>
                Find your next coastal
                escape and make a
                reservation.
              </p>

              <Link
                to="/"
                className="auth-submit"
                style={{
                  display: "inline-flex",
                  width: "auto",
                  textDecoration: "none",
                  marginTop: "15px",
                }}
              >
                Explore stays
              </Link>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(2, minmax(0, 1fr))",
                gap: "22px",
              }}
            >
              {upcomingBookings.map((booking) => {
                const property =
                  booking.properties;

                return (
                  <div
                    className="booking-card"
                    key={booking.id}
                  >
                    <div
                      style={{
                        height: "180px",
                        borderRadius: "14px",
                        backgroundImage:
                          property?.image
                            ? `url(${property.image})`
                            : "none",
                        backgroundSize: "cover",
                        backgroundPosition:
                          "center",
                        marginBottom: "20px",
                        backgroundColor:
                          "#f3f6ff",
                      }}
                    />

                    <div className="section-label">
                      {property?.type ||
                        "STAY"}
                    </div>

                    <h3>
                      {property?.name ||
                        "Find My BnB Kilifi"}
                    </h3>

                    <p
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                      <MapPin size={14} />

                      {property?.location ||
                        "Kenyan Coast"}
                    </p>

                    <div
                      style={{
                        marginTop: "20px",
                      }}
                    >
                      <div className="deposit-info">
                        <span>
                          Check-in
                        </span>

                        <strong>
                          {booking.check_in ||
                            "Not set"}
                        </strong>
                      </div>

                      <div className="deposit-info">
                        <span>
                          Check-out
                        </span>

                        <strong>
                          {booking.check_out ||
                            "Not set"}
                        </strong>
                      </div>

                      <div className="deposit-info">
                        <span>
                          Guests
                        </span>

                        <strong>
                          {booking.guest ||
                            booking.guests ||
                            1}
                        </strong>
                      </div>

                      <div className="deposit-info">
                        <span>
                          Total
                        </span>

                        <strong>
                          KSh{" "}
                          {Number(
                            booking.total_amount ||
                              0
                          ).toLocaleString()}
                        </strong>
                      </div>

                      <div className="deposit-info">
                        <span>
                          Paid
                        </span>

                        <strong>
                          KSh{" "}
                          {Number(
                            booking.amount_paid ||
                              0
                          ).toLocaleString()}
                        </strong>
                      </div>

                      <div className="deposit-info">
                        <span>
                          Balance
                        </span>

                        <strong>
                          KSh{" "}
                          {Number(
                            booking.balance ||
                              0
                          ).toLocaleString()}
                        </strong>
                      </div>

                      <div className="deposit-info">
                        <span>
                          Status
                        </span>

                        <strong>
                          {booking.status ||
                            "Pending"}
                        </strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default GuestDashboard;