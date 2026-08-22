import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  CalendarDays,
  Wallet,
  FileText,
  LogOut,
  ArrowLeft,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function GuestProfile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [editing, setEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    email: "",
  });

  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadProfile() {
    try {
      setLoading(true);

      setProfileError("");
      setBookingError("");

      /*
       * ==========================================
       * GET CURRENT AUTHENTICATED USER
       * ==========================================
       */

      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      const currentUser =
        sessionData?.session?.user || null;

      if (!currentUser) {
        navigate("/login", {
          replace: true,
        });

        return;
      }

      setUser(currentUser);

      console.log(
        "GUEST PROFILE USER ID:",
        currentUser.id
      );

      /*
       * ==========================================
       * LOAD PROFILE
       *
       * IMPORTANT:
       * Profile failure must NOT stop bookings.
       * ==========================================
       */

      try {
        const {
          data: profileData,
          error: profileLoadError,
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

        if (profileLoadError) {
          console.error(
            "PROFILE DATABASE ERROR:",
            profileLoadError
          );

          setProfileError(
            profileLoadError.message ||
              "Unable to load profile."
          );
        } else {
          console.log(
            "GUEST PROFILE:",
            profileData
          );

          setProfile(
            profileData
          );
        }

        setProfileForm({
          fullName:
            profileData?.full_name ||
            currentUser.user_metadata?.full_name ||
            "",
          email:
            profileData?.email ||
            currentUser.email ||
            "",
        });
      } catch (profileErr) {
        console.error(
          "PROFILE REQUEST ERROR:",
          profileErr
        );

        setProfileError(
          profileErr.message ||
            "Unable to load profile."
        );
      }

      /*
       * ==========================================
       * LOAD BOOKINGS
       * ==========================================
       */

      try {
        const {
          data: bookingData,
          error: bookingLoadError,
        } = await supabase
          .from("bookings")
          .select(`
            id,
            property_id,
            guest_id,
            check_in,
            check_out,
            guest,
            total_amount,
            deposit_paid,
            amount_paid,
            balance,
            status,
            created_at,
            properties (
              id,
              name,
              location,
              image,
              type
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

        if (bookingLoadError) {
          console.error(
            "GUEST BOOKINGS DATABASE ERROR:",
            bookingLoadError
          );

          setBookingError(
            bookingLoadError.message ||
              "Unable to load your bookings."
          );
        } else {
          console.log(
            "GUEST BOOKINGS:",
            bookingData
          );

          setBookings(
            bookingData || []
          );
        }
      } catch (bookingErr) {
        console.error(
          "BOOKING REQUEST ERROR:",
          bookingErr
        );

        setBookingError(
          bookingErr.message ||
            "Unable to load your bookings."
        );
      }
    } catch (err) {
      console.error(
        "GUEST PROFILE PAGE ERROR:",
        err
      );

      setProfileError(
        err.message ||
          "Unable to load your account."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleProfileChange(event) {
    setProfileForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleProfileSave(event) {
    event.preventDefault();
    setSavingProfile(true);
    setProfileError("");

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const currentUser = sessionData?.session?.user;
      if (!currentUser) throw new Error("Please sign in again.");

      const profileValues = {
        full_name: profileForm.fullName.trim(),
        email: profileForm.email.trim(),
      };

      if (!profileValues.full_name || !profileValues.email) {
        throw new Error("Name and email are required.");
      }

      let savedProfile;

      if (profile?.id === currentUser.id) {
        const { data, error: updateError } = await supabase
          .from("profiles")
          .update(profileValues)
          .eq("id", currentUser.id)
          .select("id, full_name, email, role, created_at")
          .single();

        if (updateError) throw updateError;
        savedProfile = data;
      } else {
        const { data, error: insertError } = await supabase
          .from("profiles")
          .insert({
            id: currentUser.id,
            ...profileValues,
            role: "guest",
          })
          .select("id, full_name, email, role, created_at")
          .single();

        if (insertError) throw insertError;
        savedProfile = data;
      }

      setProfile(savedProfile);
      setProfileForm({
        fullName: savedProfile.full_name || "",
        email: savedProfile.email || "",
      });
      setEditing(false);
    } catch (err) {
      setProfileError(err.message || "Unable to update your profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  /*
   * ==========================================
   * LOGOUT
   * ==========================================
   */

  async function handleLogout() {
    const {
      error,
    } =
      await supabase.auth.signOut();

    if (error) {
      console.error(
        "LOGOUT ERROR:",
        error
      );
    }

    navigate("/login", {
      replace: true,
    });
  }

  /*
   * ==========================================
   * PAYMENT TOTALS
   * ==========================================
   */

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

  /*
   * ==========================================
   * LOADING
   * ==========================================
   */

  if (loading) {
    return (
      <div className="property-not-found">
        <div>
          <h2>
            Loading your profile...
          </h2>

          <p>
            We're getting your
            Find My BnB Kilifi account
            ready.
          </p>
        </div>
      </div>
    );
  }

  /*
   * ==========================================
   * DISPLAY NAME
   * ==========================================
   */

  const displayName =
    profile?.full_name ||
    user?.user_metadata
      ?.full_name ||
    "Guest";

  const displayEmail =
    profile?.email ||
    user?.email ||
    "Not available";

  const displayPhone =
    profile?.phone ||
    user?.phone ||
    user?.user_metadata?.phone ||
    "Not available";

  return (
    <div className="property-page">

      {/* ====================================== */}
      {/* HEADER */}
      {/* ====================================== */}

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
              GUEST ACCOUNT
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
            style={{
              textDecoration:
                "none",
              display:
                "inline-flex",
              alignItems:
                "center",
              gap: "6px",
            }}
          >

            <ArrowLeft
              size={16}
            />

            Back to website

          </Link>

          <button
            type="button"
            onClick={
              handleLogout
            }
            className="back-home"
            style={{
              border: "none",
              background:
                "transparent",
              cursor: "pointer",
              display:
                "flex",
              alignItems:
                "center",
              gap: "6px",
            }}
          >

            <LogOut
              size={16}
            />

            Sign out

          </button>

        </div>

      </header>

      {/* ====================================== */}
      {/* MAIN */}
      {/* ====================================== */}

      <main className="add-property-main">

        {/* ================================== */}
        {/* PROFILE HEADING */}
        {/* ================================== */}

        <div
          className="add-property-heading"
          style={{
            marginBottom:
              "40px",
          }}
        >

          <div className="section-label">
            MY ACCOUNT
          </div>

          <h1>
            Welcome
            <br />

            <em>
              {displayName}.
            </em>
          </h1>

          <p>
            Manage your account and
            view your Find My BnB Kilifi
            stays.
          </p>

        </div>

        {/* PROFILE ERROR */}

        {profileError && (
          <div
            className="auth-error"
            style={{
              marginBottom:
                "25px",
            }}
          >
            Profile notice:{" "}
            {profileError}
          </div>
        )}

        {/* BOOKING ERROR */}

        {bookingError && (
          <div
            className="auth-error"
            style={{
              marginBottom:
                "25px",
            }}
          >
            Booking notice:{" "}
            {bookingError}
          </div>
        )}

        {/* ================================== */}
        {/* PROFILE DETAILS */}
        {/* ================================== */}

        <section
          style={{
            marginBottom:
              "50px",
          }}
        >

          <div className="section-label">
            PROFILE DETAILS
          </div>

          <button
            type="button"
            className="back-home"
            onClick={() => setEditing((previous) => !previous)}
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              marginTop: "12px",
            }}
          >
            {editing ? "Cancel" : "Edit profile"}
          </button>

          <form
            className="booking-card"
            onSubmit={handleProfileSave}
            style={{
              marginTop:
                "18px",
            }}
          >

            <div
              style={{
                display:
                  "flex",
                alignItems:
                  "center",
                gap: "18px",
                marginBottom:
                  "25px",
              }}
            >

              <div
                style={{
                  width: "60px",
                  height: "60px",
                  borderRadius:
                    "50%",
                  display:
                    "grid",
                  placeItems:
                    "center",
                  background:
                    "#f3f6ff",
                }}
              >

                <User
                  size={27}
                />

              </div>

              <div>

                <h2
                  style={{
                    margin: 0,
                  }}
                >
                  {editing ? (
                    <input
                      name="fullName"
                      value={profileForm.fullName}
                      onChange={handleProfileChange}
                      required
                    />
                  ) : displayName}
                </h2>

                <p
                  style={{
                    margin:
                      "5px 0 0",
                  }}
                >
                  Guest account
                </p>

              </div>

            </div>

            <div
              style={{
                display:
                  "grid",
                gridTemplateColumns:
                  "repeat(2, 1fr)",
                gap: "20px",
              }}
            >

              <div>

                <div className="section-label">
                  FULL NAME
                </div>

                <p
                  style={{
                    display:
                      "flex",
                    alignItems:
                      "center",
                    gap: "8px",
                  }}
                >

                  <User
                    size={16}
                  />

                  {displayName}

                </p>

              </div>

              <div>

                <div className="section-label">
                  EMAIL
                </div>

                <p
                  style={{
                    display:
                      "flex",
                    alignItems:
                      "center",
                    gap: "8px",
                  }}
                >

                  <Mail
                    size={16}
                  />

                  {editing ? (
                    <input
                      type="email"
                      name="email"
                      value={profileForm.email}
                      onChange={handleProfileChange}
                      required
                    />
                  ) : displayEmail}

                </p>

              </div>

              <div>

                <div className="section-label">
                  PHONE
                </div>

                <p
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <Phone size={16} />
                  {displayPhone}
                </p>

              </div>

            </div>

            {editing && (
              <button className="auth-submit" type="submit" disabled={savingProfile}>
                {savingProfile ? "Saving..." : "Save profile"}
              </button>
            )}
          </form>

        </section>

        {/* ================================== */}
        {/* BOOKING SUMMARY */}
        {/* ================================== */}

        <section
          style={{
            marginBottom:
              "50px",
          }}
        >

          <div className="section-label">
            MY STAYS
          </div>

          <h2>
            Booking overview
          </h2>

          <div
            style={{
              display:
                "grid",
              gridTemplateColumns:
                "repeat(3, 1fr)",
              gap: "18px",
              marginTop:
                "22px",
            }}
          >

            <div className="booking-card">

              <CalendarDays
                size={22}
              />

              <p className="section-label">
                BOOKINGS
              </p>

              <h2>
                {bookings.length}
              </h2>

              <span>
                Total reservations
              </span>

            </div>

            <div className="booking-card">

              <Wallet
                size={22}
              />

              <p className="section-label">
                PAID
              </p>

              <h2>
                KSh{" "}
                {totalPaid.toLocaleString()}
              </h2>

              <span>
                Total paid
              </span>

            </div>

            <div className="booking-card">

              <Wallet
                size={22}
              />

              <p className="section-label">
                OUTSTANDING
              </p>

              <h2>
                KSh{" "}
                {totalOutstanding.toLocaleString()}
              </h2>

              <span>
                Remaining balance
              </span>

            </div>

          </div>

        </section>

        {/* ================================== */}
        {/* BOOKINGS */}
        {/* ================================== */}

        <section>

          <div
            style={{
              marginBottom:
                "25px",
            }}
          >

            <div className="section-label">
              RESERVATIONS
            </div>

            <h2>
              My bookings
            </h2>

          </div>

          {bookings.length ===
          0 ? (

            <div className="booking-card">

              <CalendarDays
                size={32}
              />

              <h3>
                No bookings yet
              </h3>

              <p>
                You haven't made a
                reservation with
                Find My BnB Kilifi yet.
              </p>

              <Link
                to="/"
                className="back-home"
                style={{
                  display:
                    "inline-flex",
                  alignItems:
                    "center",
                  gap: "6px",
                  textDecoration:
                    "none",
                }}
              >
                Explore stays
              </Link>

            </div>

          ) : (

            <div
              style={{
                display:
                  "grid",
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
                      key={
                        booking.id
                      }
                    >

                      {/* PROPERTY */}

                      <div
                        style={{
                          display:
                            "grid",
                          gridTemplateColumns:
                            "180px 1fr",
                          gap: "25px",
                        }}
                      >

                        <div
                          style={{
                            height:
                              "150px",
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

                        <div>

                          <div className="section-label">
                            {property?.type ||
                              "STAY"}
                          </div>

                          <h3>
                            {property?.name ||
                              "Find My BnB Kilifi Property"}
                          </h3>

                          <p>
                            {property?.location ||
                              "Kilifi, Kenya"}
                          </p>

                          <div
                            style={{
                              display:
                                "grid",
                              gridTemplateColumns:
                                "repeat(2, 1fr)",
                              gap:
                                "15px",
                              marginTop:
                                "20px",
                            }}
                          >

                            <div>

                              <span>
                                Check-in
                              </span>

                              <strong
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "5px",
                                }}
                              >
                                {
                                  booking.check_in
                                }
                              </strong>

                            </div>

                            <div>

                              <span>
                                Check-out
                              </span>

                              <strong
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "5px",
                                }}
                              >
                                {
                                  booking.check_out
                                }
                              </strong>

                            </div>

                            <div>

                              <span>
                                Guests
                              </span>

                              <strong
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "5px",
                                }}
                              >
                                {
                                  booking.guest ||
                                  1
                                }
                              </strong>

                            </div>

                            <div>

                              <span>
                                Status
                              </span>

                              <strong
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "5px",
                                  textTransform:
                                    "capitalize",
                                }}
                              >
                                {
                                  booking.status ||
                                  "pending"
                                }
                              </strong>

                            </div>

                          </div>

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
                            "1px solid #e5e5e5",
                          display:
                            "grid",
                          gridTemplateColumns:
                            "repeat(4, 1fr)",
                          gap:
                            "15px",
                        }}
                      >

                        <div>

                          <span>
                            Total
                          </span>

                          <strong
                            style={{
                              display:
                                "block",
                              marginTop:
                                "5px",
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

                          <span>
                            Deposit
                          </span>

                          <strong
                            style={{
                              display:
                                "block",
                              marginTop:
                                "5px",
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

                          <span>
                            Paid
                          </span>

                          <strong
                            style={{
                              display:
                                "block",
                              marginTop:
                                "5px",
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

                          <span>
                            Balance
                          </span>

                          <strong
                            style={{
                              display:
                                "block",
                              marginTop:
                                "5px",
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

                      {/* INVOICE */}

                      <div
                        style={{
                          marginTop:
                            "20px",
                          display:
                            "flex",
                          justifyContent:
                            "flex-end",
                        }}
                      >

                        <Link
                          to={`/invoice/${booking.id}`}
                          className="back-home"
                          style={{
                            display:
                              "inline-flex",
                            alignItems:
                              "center",
                            gap:
                              "7px",
                            textDecoration:
                              "none",
                          }}
                        >

                          <FileText
                            size={16}
                          />

                          View invoice

                        </Link>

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

export default GuestProfile;