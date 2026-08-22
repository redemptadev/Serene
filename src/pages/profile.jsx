import {
  ArrowLeft,
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
  LogOut,
  Receipt,
  CreditCard,
} from "lucide-react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  useEffect,
  useState,
} from "react";

import { supabase } from "../lib/supabase";

function Profile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadProfile() {
    try {
      setLoading(true);
      setError("");

      // -----------------------------
      // GET CURRENT AUTH USER
      // -----------------------------

      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      const currentUser =
        sessionData?.session?.user;

      console.log(
        "PROFILE CURRENT USER:",
        currentUser
      );

      if (!currentUser) {
        navigate(
          "/login?redirect=/profile",
          {
            replace: true,
          }
        );

        return;
      }

      setUser(currentUser);

      // -----------------------------
      // GET PROFILE
      // -----------------------------

      const {
        data: profileData,
        error: profileError,
      } = await supabase
        .from("profiles")
        .select(
          "id, full_name, email, role, created_at"
        )
        .eq(
          "id",
          currentUser.id
        )
        .maybeSingle();

      if (profileError) {
        throw profileError;
      }

      console.log(
        "AUTH PROFILE:",
        profileData
      );

      setProfile(profileData);

      // -----------------------------
      // GET USER BOOKINGS
      // -----------------------------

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
            image
          )
        `)
        .eq(
          "guest_id",
          currentUser.id
        )
        .order(
          "created_at",
          {
            ascending: false,
          }
        );

      if (bookingError) {
        console.error(
          "BOOKINGS ERROR:",
          bookingError
        );
      }

      setBookings(
        bookingData || []
      );

    } catch (err) {
      console.error(
        "PROFILE ERROR:",
        err
      );

      setError(
        err.message ||
          "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------
  // LOGOUT
  // -----------------------------

  async function handleLogout() {
    try {
      await supabase.auth.signOut();

      navigate(
        "/",
        {
          replace: true,
        }
      );
    } catch (err) {
      console.error(
        "LOGOUT ERROR:",
        err
      );
    }
  }

  // -----------------------------
  // LOADING
  // -----------------------------

  if (loading) {
    return (
      <div
        className="property-not-found"
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
        }}
      >
        <div>
          <h2>
            Loading your profile...
          </h2>

          <p>
            Please wait a moment.
          </p>
        </div>
      </div>
    );
  }

  // -----------------------------
  // ERROR
  // -----------------------------

  if (error) {
    return (
      <div
        className="property-not-found"
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
        }}
      >
        <div>
          <h2>
            Something went wrong
          </h2>

          <p>
            {error}
          </p>

          <Link
            to="/"
            className="back-home"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              marginTop: "15px",
              textDecoration: "none",
            }}
          >
            <ArrowLeft size={17} />
            Back to Find My BnB Kilifi
          </Link>
        </div>
      </div>
    );
  }

  // -----------------------------
  // DISPLAY INFORMATION
  // -----------------------------

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    "Guest";

  const displayEmail =
    profile?.email ||
    user?.email ||
    "";

  const displayRole =
    profile?.role ||
    "guest";

  // -----------------------------
  // PROFILE PAGE
  // -----------------------------

  return (
    <div className="property-page">

      {/* HEADER */}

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
              MY ACCOUNT
            </div>
          </div>
        </Link>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >

          <Link
            to="/"
            className="back-home"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              textDecoration: "none",
            }}
          >
            <ArrowLeft size={16} />
            Back home
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="back-home"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              border: "none",
              cursor: "pointer",
              background: "transparent",
            }}
          >
            <LogOut size={16} />
            Sign out
          </button>

        </div>

      </header>

      {/* MAIN */}

      <main className="add-property-main">

        {/* PAGE HEADING */}

        <div className="add-property-heading">

          <div className="section-label">
            MY ACCOUNT
          </div>

          <h1>
            Welcome,
            <br />
            <em>{displayName}.</em>
          </h1>

          <p>
            Manage your Find My BnB Kilifi
            account and reservations.
          </p>

        </div>

        {/* ACCOUNT DETAILS */}

        <section
          style={{
            marginBottom: "60px",
          }}
        >

          <div
            className="booking-card"
            style={{
              maxWidth: "850px",
            }}
          >

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "20px",
                marginBottom: "30px",
              }}
            >

              <div
                style={{
                  width: "72px",
                  height: "72px",
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  background: "#f3f6ff",
                  color: "#0A2472",
                  flexShrink: 0,
                }}
              >
                <UserRound size={32} />
              </div>

              <div>

                <h2
                  style={{
                    margin: "0 0 6px",
                  }}
                >
                  {displayName}
                </h2>

                <p
                  style={{
                    margin: 0,
                    color: "var(--muted)",
                  }}
                >
                  {displayEmail}
                </p>

              </div>

            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(2, minmax(0, 1fr))",
                gap: "15px",
              }}
            >

              {/* EMAIL */}

              <div
                style={{
                  padding: "20px",
                  border: "1px solid #e5e5e5",
                  borderRadius: "14px",
                }}
              >

                <Mail size={19} />

                <div
                  className="section-label"
                  style={{
                    marginTop: "12px",
                    marginBottom: "5px",
                  }}
                >
                  EMAIL
                </div>

                <strong>
                  {displayEmail}
                </strong>

              </div>

              {/* ACCOUNT TYPE */}

              <div
                style={{
                  padding: "20px",
                  border: "1px solid #e5e5e5",
                  borderRadius: "14px",
                }}
              >

                <ShieldCheck size={19} />

                <div
                  className="section-label"
                  style={{
                    marginTop: "12px",
                    marginBottom: "5px",
                  }}
                >
                  ACCOUNT TYPE
                </div>

                <strong
                  style={{
                    textTransform:
                      "capitalize",
                  }}
                >
                  {displayRole}
                </strong>

              </div>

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
              MY RESERVATIONS
            </div>

            <h2>
              My bookings
            </h2>

          </div>

          {bookings.length === 0 ? (

            <div
              className="booking-card"
              style={{
                maxWidth: "850px",
              }}
            >

              <CalendarDays size={35} />

              <h3>
                No bookings yet
              </h3>

              <p>
                Once you reserve a
                Find My BnB Kilifi stay,
                your bookings will
                appear here.
              </p>

              <Link
                to="/"
                className="back-home"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "7px",
                  textDecoration: "none",
                  marginTop: "10px",
                }}
              >
                Explore stays
              </Link>

            </div>

          ) : (

            <div
              style={{
                display: "grid",
                gap: "20px",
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
                      style={{
                        maxWidth: "900px",
                      }}
                    >

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "180px minmax(0, 1fr)",
                          gap: "22px",
                        }}
                      >

                        {/* PROPERTY IMAGE */}

                        <div
                          style={{
                            height: "150px",
                            borderRadius: "12px",
                            backgroundImage:
                              property?.image
                                ? `url(${property.image})`
                                : "none",
                            backgroundSize:
                              "cover",
                            backgroundPosition:
                              "center",
                            backgroundColor:
                              "#f3f3f3",
                          }}
                        />

                        {/* BOOKING DETAILS */}

                        <div>

                          <div
                            className="section-label"
                          >
                            {booking.status ||
                              "Pending"}
                          </div>

                          <h3>
                            {property?.name ||
                              "Find My BnB Kilifi stay"}
                          </h3>

                          <p>
                            {property?.location ||
                              ""}
                          </p>

                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns:
                                "repeat(2, minmax(0, 1fr))",
                              gap: "18px",
                              marginTop: "20px",
                            }}
                          >

                            <div>

                              <small>
                                CHECK-IN
                              </small>

                              <strong
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "4px",
                                }}
                              >
                                {booking.check_in ||
                                  "-"}
                              </strong>

                            </div>

                            <div>

                              <small>
                                CHECK-OUT
                              </small>

                              <strong
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "4px",
                                }}
                              >
                                {booking.check_out ||
                                  "-"}
                              </strong>

                            </div>

                            <div>

                              <small>
                                TOTAL
                              </small>

                              <strong
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "4px",
                                }}
                              >
                                KSh{" "}
                                {Number(
                                  booking.total_amount ||
                                    0
                                ).toLocaleString()}
                              </strong>

                            </div>

                            <div>

                              <small>
                                AMOUNT PAID
                              </small>

                              <strong
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "4px",
                                }}
                              >
                                KSh{" "}
                                {Number(
                                  booking.amount_paid ||
                                    0
                                ).toLocaleString()}
                              </strong>

                            </div>

                            <div>

                              <small>
                                DEPOSIT
                              </small>

                              <strong
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "4px",
                                }}
                              >
                                KSh{" "}
                                {Number(
                                  booking.deposit_paid ||
                                    0
                                ).toLocaleString()}
                              </strong>

                            </div>

                            <div>

                              <small>
                                BALANCE
                              </small>

                              <strong
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "4px",
                                }}
                              >
                                KSh{" "}
                                {Number(
                                  booking.balance ||
                                    0
                                ).toLocaleString()}
                              </strong>

                            </div>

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

        {/* PAYMENTS */}

        <section
          style={{
            marginTop: "60px",
          }}
        >

          <div className="section-label">
            PAYMENTS
          </div>

          <h2>
            Payments & invoices
          </h2>

          <div
            className="booking-card"
            style={{
              marginTop: "20px",
              maxWidth: "850px",
            }}
          >

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "15px",
                marginBottom: "15px",
              }}
            >

              <Receipt size={30} />

              <h3
                style={{
                  margin: 0,
                }}
              >
                Payment history
              </h3>

            </div>

            {bookings.length === 0 ? (

              <p>
                Your payment history and
                invoices will appear here
                after you make a booking.
              </p>

            ) : (

              <div
                style={{
                  display: "grid",
                  gap: "12px",
                }}
              >

                {bookings.map(
                  (booking) => (

                    <div
                      key={booking.id}
                      style={{
                        display: "flex",
                        justifyContent:
                          "space-between",
                        alignItems:
                          "center",
                        padding: "16px",
                        border:
                          "1px solid #e5e5e5",
                        borderRadius:
                          "12px",
                      }}
                    >

                      <div
                        style={{
                          display: "flex",
                          alignItems:
                            "center",
                          gap: "12px",
                        }}
                      >

                        <CreditCard
                          size={20}
                        />

                        <div>

                          <strong>
                            {booking
                              .properties
                              ?.name ||
                              "Find My BnB Kilifi stay"}
                          </strong>

                          <small
                            style={{
                              display:
                                "block",
                              color:
                                "var(--muted)",
                              marginTop:
                                "3px",
                            }}
                          >
                            Booking #
                            {booking.id}
                          </small>

                        </div>

                      </div>

                      <div
                        style={{
                          textAlign:
                            "right",
                        }}
                      >

                        <strong>
                          KSh{" "}
                          {Number(
                            booking.amount_paid ||
                              0
                          ).toLocaleString()}
                        </strong>

                        <small
                          style={{
                            display:
                              "block",
                            color:
                              "var(--muted)",
                            marginTop:
                              "3px",
                          }}
                        >
                          Paid
                        </small>

                      </div>

                    </div>

                  )
                )}

              </div>

            )}

          </div>

        </section>

      </main>

    </div>
  );
}

export default Profile;