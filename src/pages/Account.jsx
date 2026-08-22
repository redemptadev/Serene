import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  FileText,
  LogOut,
  MapPin,
  UserRound,
} from "lucide-react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import { useEffect, useState } from "react";

import { supabase } from "../lib/supabase";

function Account() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // The account loader is intentionally run once when the page mounts.
    // eslint-disable-next-line react-hooks/immutability
    loadAccount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadAccount() {
    try {
      setLoading(true);
      setError("");

      // -----------------------------------
      // GET CURRENTLY LOGGED-IN USER
      // -----------------------------------

      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      const currentUser =
        sessionData?.session?.user;

      if (!currentUser) {
        navigate(
          `/login?redirect=${encodeURIComponent(
            "/account"
          )}`,
          {
            replace: true,
          }
        );

        return;
      }

      setUser(currentUser);

      // -----------------------------------
      // GET GUEST PROFILE
      // -----------------------------------

      const {
        data: profileData,
        error: profileError,
      } = await supabase
        .from("profiles")
        .select(
          "id, full_name, email, role, created_at"
        )
        .eq("id", currentUser.id)
        .maybeSingle();

      if (profileError) {
        throw profileError;
      }

      setProfile(profileData);

      // -----------------------------------
      // GET GUEST BOOKINGS
      // -----------------------------------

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

      setBookings(
        bookingData || []
      );

    } catch (err) {
      console.error(
        "ACCOUNT ERROR:",
        err
      );

      setError(
        err.message ||
          "Unable to load your account."
      );
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------------
  // LOGOUT
  // -----------------------------------

  async function handleLogout() {
    await supabase.auth.signOut();

    navigate("/", {
      replace: true,
    });
  }

  // -----------------------------------
  // FORMAT DATE
  // -----------------------------------

  function formatDate(date) {
    if (!date) {
      return "—";
    }

    return new Date(
      date
    ).toLocaleDateString(
      "en-KE",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  }

  // -----------------------------------
  // LOADING
  // -----------------------------------

  if (loading) {
    return (
      <div className="property-not-found">
        <div>
          <h2>
            Loading your account...
          </h2>

          <p>
            We're getting your
            Find My BnB Kilifi bookings
            ready.
          </p>
        </div>
      </div>
    );
  }

  // -----------------------------------
  // ERROR
  // -----------------------------------

  if (error) {
    return (
      <div className="property-not-found">
        <div>
          <h2>
            Something went wrong
          </h2>

          <p>
            {error}
          </p>

          <Link to="/">
            <ArrowLeft size={17} />
            Back to Find My BnB Kilifi
          </Link>
        </div>
      </div>
    );
  }

  // -----------------------------------
  // ACCOUNT STATISTICS
  // -----------------------------------

  const totalBookings =
    bookings.length;

  const totalPaid =
    bookings.reduce(
      (total, booking) =>
        total +
        Number(
          booking.amount_paid || 0
        ),
      0
    );

  const totalOutstanding =
    bookings.reduce(
      (total, booking) =>
        total +
        Number(
          booking.balance || 0
        ),
      0
    );

  return (
    <div className="property-page">

      {/* ================================
          HEADER
      ================================= */}

      <header className="property-header">

        <Link
          to="/"
          className="brand"
        >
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
              KENYAN COAST
            </div>
          </div>
        </Link>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
          }}
        >

          <Link
            to="/"
            className="back-home"
          >
            <ArrowLeft size={16} />
            Back to website
          </Link>

          <button
            onClick={handleLogout}
            className="back-home"
            style={{
              border: "none",
              background:
                "transparent",
              cursor: "pointer",
            }}
          >
            <LogOut size={16} />
            Sign out
          </button>

        </div>

      </header>

      {/* ================================
          MAIN ACCOUNT
      ================================= */}

      <main className="add-property-main">

        {/* PAGE INTRO */}

        <div
          className="add-property-heading"
          style={{
            marginBottom: "45px",
          }}
        >

          <div className="section-label">
            MY ACCOUNT
          </div>

          <h1>
            Welcome
            <br />

            <em>
              {profile?.full_name ||
                user?.email}
            </em>
          </h1>

          <p>
            Manage your profile,
            bookings and payments.
          </p>

        </div>

        {/* ================================
            PROFILE + STATISTICS
        ================================= */}

        <section
          style={{
            display: "grid",
            gridTemplateColumns:
              "1fr 2fr",
            gap: "22px",
            marginBottom:
              "55px",
          }}
        >

          {/* PROFILE */}

          <div className="booking-card">

            <UserRound
              size={28}
            />

            <div
              className="section-label"
              style={{
                marginTop: "20px",
              }}
            >
              PROFILE
            </div>

            <h2>
              {profile?.full_name ||
                "Guest"}
            </h2>

            <p>
              {profile?.email ||
                user?.email}
            </p>

            <p>
              Guest account
            </p>

            {profile?.created_at && (
              <span>
                Member since{" "}
                {formatDate(
                  profile.created_at
                )}
              </span>
            )}

          </div>

          {/* STATISTICS */}

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(3, 1fr)",
              gap: "18px",
            }}
          >

            {/* BOOKINGS */}

            <div className="booking-card">

              <CalendarDays
                size={22}
              />

              <div className="section-label">
                BOOKINGS
              </div>

              <h2>
                {totalBookings}
              </h2>

              <span>
                Total reservations
              </span>

            </div>

            {/* PAID */}

            <div className="booking-card">

              <CreditCard
                size={22}
              />

              <div className="section-label">
                PAID
              </div>

              <h2>
                KSh{" "}
                {totalPaid.toLocaleString()}
              </h2>

              <span>
                Total paid
              </span>

            </div>

            {/* BALANCE */}

            <div className="booking-card">

              <CreditCard
                size={22}
              />

              <div className="section-label">
                BALANCE
              </div>

              <h2>
                KSh{" "}
                {totalOutstanding.toLocaleString()}
              </h2>

              <span>
                Outstanding
              </span>

            </div>

          </div>

        </section>

        {/* ================================
            BOOKINGS
        ================================= */}

        <section>

          <div
            style={{
              marginBottom: "25px",
            }}
          >

            <div className="section-label">
              MY STAYS
            </div>

            <h2>
              My bookings
            </h2>

          </div>

          {/* NO BOOKINGS */}

          {bookings.length === 0 ? (

            <div className="booking-card">

              <CalendarDays
                size={35}
              />

              <h3>
                No bookings yet
              </h3>

              <p>
                You haven't made a
                Find My BnB Kilifi
                reservation yet.
              </p>

              <Link
                to="/#stays"
                className="back-home"
              >
                Explore stays
              </Link>

            </div>

          ) : (

            /* BOOKINGS LIST */

            <div
              style={{
                display: "grid",
                gap: "22px",
              }}
            >

              {bookings.map(
                (booking) => {

                  const property =
                    booking.properties;

                  return (

                    <div
                      className="booking-card"
                      key={booking.id}
                    >

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "220px 1fr",
                          gap: "25px",
                        }}
                      >

                        {/* PROPERTY IMAGE */}

                        <div
                          style={{
                            height: "180px",
                            borderRadius:
                              "14px",
                            backgroundImage:
                              property?.image
                                ? `url(${property.image})`
                                : "none",
                            backgroundSize:
                              "cover",
                            backgroundPosition:
                              "center",
                          }}
                        />

                        {/* BOOKING DETAILS */}

                        <div>

                          <div
                            style={{
                              display:
                                "flex",
                              justifyContent:
                                "space-between",
                              alignItems:
                                "flex-start",
                              gap: "15px",
                            }}
                          >

                            <div>

                              <div className="section-label">
                                {property?.type ||
                                  "COASTAL STAY"}
                              </div>

                              <h2>
                                {property?.name ||
                                  "Property"}
                              </h2>

                              <p
                                style={{
                                  display:
                                    "flex",
                                  alignItems:
                                    "center",
                                  gap: "5px",
                                }}
                              >
                                <MapPin
                                  size={14}
                                />

                                {property?.location ||
                                  "Kilifi"}
                              </p>

                            </div>

                            {/* STATUS */}

                            <span
                              style={{
                                padding:
                                  "7px 12px",
                                borderRadius:
                                  "20px",
                                fontSize:
                                  "12px",
                                fontWeight:
                                  "600",
                                background:
                                  "#f3f6ff",
                              }}
                            >
                              {booking.status ||
                                "Pending"}
                            </span>

                          </div>

                          {/* DATES */}

                          <div
                            style={{
                              display:
                                "grid",
                              gridTemplateColumns:
                                "repeat(3, 1fr)",
                              gap: "15px",
                              marginTop:
                                "25px",
                            }}
                          >

                            <div>

                              <span className="section-label">
                                CHECK-IN
                              </span>

                              <strong>
                                {formatDate(
                                  booking.check_in
                                )}
                              </strong>

                            </div>

                            <div>

                              <span className="section-label">
                                CHECK-OUT
                              </span>

                              <strong>
                                {formatDate(
                                  booking.check_out
                                )}
                              </strong>

                            </div>

                            <div>

                              <span className="section-label">
                                GUESTS
                              </span>

                              <strong>
                                {booking.guest ||
                                  1}
                              </strong>

                            </div>

                          </div>

                          {/* PAYMENT */}

                          <div
                            style={{
                              marginTop:
                                "25px",
                              paddingTop:
                                "20px",
                              borderTop:
                                "1px solid #eee",
                              display:
                                "grid",
                              gridTemplateColumns:
                                "repeat(4, 1fr)",
                              gap: "15px",
                            }}
                          >

                            {/* TOTAL */}

                            <div>

                              <span className="section-label">
                                TOTAL
                              </span>

                              <strong>
                                KSh{" "}
                                {Number(
                                  booking.total_amount ||
                                    0
                                ).toLocaleString()}
                              </strong>

                            </div>

                            {/* DEPOSIT */}

                            <div>

                              <span className="section-label">
                                DEPOSIT
                              </span>

                              <strong>
                                KSh{" "}
                                {Number(
                                  booking.deposit_amount ||
                                    0
                                ).toLocaleString()}
                              </strong>

                            </div>

                            {/* PAID */}

                            <div>

                              <span className="section-label">
                                PAID
                              </span>

                              <strong>
                                KSh{" "}
                                {Number(
                                  booking.amount_paid ||
                                    0
                                ).toLocaleString()}
                              </strong>

                            </div>

                            {/* BALANCE */}

                            <div>

                              <span className="section-label">
                                BALANCE
                              </span>

                              <strong>
                                KSh{" "}
                                {Number(
                                  booking.balance ||
                                    0
                                ).toLocaleString()}
                              </strong>

                            </div>

                          </div>

                          {/* INVOICE BUTTON */}

                          <div
                            style={{
                              marginTop:
                                "20px",
                            }}
                          >

                            <Link
                              to={`/invoice/${booking.id}`}
                              className="back-home"
                              style={{
                                textDecoration:
                                  "none",
                                display:
                                  "inline-flex",
                                alignItems:
                                  "center",
                                gap: "7px",
                              }}
                            >

                              <FileText
                                size={16}
                              />

                              View invoice

                            </Link>

                          </div>

                        </div>

                      </div>

                    </div>

                  );
                }
              )}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

export default Account;