import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Home,
  CalendarDays,
  Users,
  Wallet,
  Plus,
  MapPin,
  ArrowRight,
  LogOut,
  Pencil,
  Eye,
  Trash2,
} from "lucide-react";
import { supabase } from "../lib/supabase";

function HostDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      const currentUser = sessionData?.session?.user;

      if (!currentUser) {
        navigate("/host-login", {
          replace: true,
        });
        return;
      }

      setUser(currentUser);

      const {
        data: profile,
        error: profileError,
      } = await supabase
        .from("profiles")
        .select("id, full_name, email, role")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (profileError) {
        throw profileError;
      }

      if (profile?.role?.toLowerCase() !== "host") {
        await supabase.auth.signOut();

        navigate("/host-login", {
          replace: true,
        });

        return;
      }

      const {
        data: propertyData,
        error: propertyError,
      } = await supabase
        .from("properties")
        .select("*")
        .eq("host_id", currentUser.id)
        .order("created_at", {
          ascending: false,
        });

      if (propertyError) {
        throw propertyError;
      }

      const hostProperties = propertyData || [];

      setProperties(hostProperties);

      const propertyIds = hostProperties.map(
        (property) => property.id
      );

      if (propertyIds.length === 0) {
        setBookings([]);
        return;
      }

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
            location
          )
        `)
        .in("property_id", propertyIds)
        .order("created_at", {
          ascending: false,
        });

      if (bookingError) {
        throw bookingError;
      }

      const guestIds = [...new Set((bookingData || [])
        .map((booking) => booking.guest_id)
        .filter(Boolean))];
      const { data: guestProfiles, error: guestsError } = guestIds.length
        ? await supabase.from("profiles").select("id, full_name, email").in("id", guestIds)
        : { data: [], error: null };

      if (guestsError) {
        throw guestsError;
      }

      const profilesById = new Map((guestProfiles || []).map((guest) => [guest.id, guest]));
      setBookings((bookingData || []).map((booking) => ({
        ...booking,
        guestProfile: profilesById.get(booking.guest_id) || null,
      })));
    } catch (err) {
      console.error(
        "HOST DASHBOARD ERROR:",
        err
      );

      setError(
        err.message ||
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

  async function handleDeleteProperty(propertyId) {
    const propertyBookings = bookings.filter(
      (booking) =>
        booking.property_id === propertyId
    );

    if (propertyBookings.length > 0) {
      setError(
        "This property cannot be deleted because it already has bookings. Please manage or remove its bookings first."
      );

      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this property? This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(propertyId);
      setError("");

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
        navigate("/host-login", {
          replace: true,
        });

        return;
      }

      const {
        data: profile,
        error: profileError,
      } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (profileError) {
        throw profileError;
      }

      if (
        profile?.role?.toLowerCase() !==
        "host"
      ) {
        throw new Error(
          "Only hosts can delete properties."
        );
      }

      const {
        error: deleteError,
      } = await supabase
        .from("properties")
        .delete()
        .eq("id", propertyId)
        .eq("host_id", currentUser.id);

      if (deleteError) {
        throw deleteError;
      }

      setProperties((previous) =>
        previous.filter(
          (property) =>
            property.id !== propertyId
        )
      );
    } catch (err) {
      console.error(
        "DELETE PROPERTY ERROR:",
        err
      );

      setError(
        err.message ||
          "Unable to delete the property."
      );
    } finally {
      setDeletingId(null);
    }
  }

  const activeBookings = bookings.filter(
    (booking) => {
      const status =
        booking.status?.toLowerCase();

      return (
        status === "confirmed" ||
        status === "pending"
      );
    }
  );

  const currentGuests = bookings.filter(
    (booking) => {
      if (
        !booking.check_in ||
        !booking.check_out
      ) {
        return false;
      }

      const today = new Date();

      const checkIn = new Date(
        booking.check_in
      );

      const checkOut = new Date(
        booking.check_out
      );

      const status =
        booking.status?.toLowerCase();

      return (
        today >= checkIn &&
        today <= checkOut &&
        status !== "cancelled"
      );
    }
  );

  const outstandingBalance =
    bookings.reduce(
      (total, booking) =>
        total +
        Number(
          booking.balance || 0
        ),
      0
    );

  const totalPaid = bookings.reduce(
    (total, booking) =>
      total +
      Number(
        booking.amount_paid || 0
      ),
    0
  );

  const hostName =
    user?.user_metadata?.full_name ||
    "Host";

  if (loading) {
    return (
      <div className="property-not-found">
        <div>
          <h2>
            Loading dashboard...
          </h2>

          <p>
            We're getting your Find My BnB Kilifi
            properties ready.
          </p>
        </div>
      </div>
    );
  }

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
              HOST PORTAL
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
              textDecoration:
                "none",
            }}
          >
            View website
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="back-home"
            style={{
              border: "none",
              background:
                "transparent",
              cursor: "pointer",
              display: "flex",
              alignItems:
                "center",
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
            marginBottom:
              "40px",
          }}
        >

          <div className="section-label">
            HOST DASHBOARD
          </div>

          <h1>
            Welcome
            <br />

            <em>
              back, {hostName}.
            </em>
          </h1>

          <p>
            Manage your Find My BnB Kilifi
            properties, reservations
            and payments.
          </p>

        </div>

        {error && (
          <div
            className="auth-error"
            style={{
              marginBottom:
                "25px",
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
              "repeat(4, minmax(0, 1fr))",
            gap: "18px",
            marginBottom:
              "55px",
          }}
        >

          <div className="booking-card">

            <Home size={22} />

            <div className="section-label">
              PROPERTIES
            </div>

            <h2>
              {properties.length}
            </h2>

            <span>
              Listed stays
            </span>

          </div>

          <div className="booking-card">

            <CalendarDays
              size={22}
            />

            <div className="section-label">
              BOOKINGS
            </div>

            <h2>
              {activeBookings.length}
            </h2>

            <span>
              Active reservations
            </span>

          </div>

          <div className="booking-card">

            <Users size={22} />

            <div className="section-label">
              GUESTS
            </div>

            <h2>
              {currentGuests.length}
            </h2>

            <span>
              Currently staying
            </span>

          </div>

          <div className="booking-card">

            <Wallet size={22} />

            <div className="section-label">
              OUTSTANDING
            </div>

            <h2>
              KSh{" "}
              {outstandingBalance.toLocaleString()}
            </h2>

            <span>
              Unpaid balances
            </span>

          </div>

        </section>

        {/* PROPERTIES */}

        <section>

          <div
            style={{
              display: "flex",
              justifyContent:
                "space-between",
              alignItems: "center",
              marginBottom:
                "25px",
            }}
          >

            <div>

              <div className="section-label">
                YOUR PROPERTIES
              </div>

              <h2>
                Manage your stays
              </h2>

            </div>

            <Link
              to="/add-property"
              className="auth-submit"
              style={{
                width: "auto",
                display:
                  "inline-flex",
                alignItems:
                  "center",
                gap: "8px",
                textDecoration:
                  "none",
              }}
            >
              <Plus size={17} />
              Add property
            </Link>

          </div>

          {properties.length === 0 ? (

            <div className="booking-card">

              <Home size={35} />

              <h3>
                No properties yet
              </h3>

              <p>
                Add your first Find My BnB Kilifi
                property to start receiving
                bookings.
              </p>

              <Link
                to="/add-property"
                className="back-home"
                style={{
                  display:
                    "inline-flex",
                  alignItems:
                    "center",
                  gap: "7px",
                  textDecoration:
                    "none",
                }}
              >
                Add your first property
                <ArrowRight
                  size={16}
                />
              </Link>

            </div>

          ) : (

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(3, minmax(0, 1fr))",
                gap: "22px",
              }}
            >

              {properties.map(
                (property) => {

                  const propertyBookings =
                    bookings.filter(
                      (booking) =>
                        booking.property_id ===
                        property.id
                    );

                  const isDeleting =
                    deletingId ===
                    property.id;

                  return (
                    <div
                      className="booking-card"
                      key={property.id}
                    >

                      <div
                        style={{
                          height: "180px",
                          borderRadius:
                            "14px",
                          backgroundImage:
                            property.image
                              ? `url(${property.image})`
                              : "none",
                          backgroundSize:
                            "cover",
                          backgroundPosition:
                            "center",
                          marginBottom:
                            "20px",
                          backgroundColor:
                            "#f3f6ff",
                        }}
                      />

                      <div className="section-label">
                        {property.type ||
                          "PROPERTY"}
                      </div>

                      <h3>
                        {property.name}
                      </h3>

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

                        {property.location}
                      </p>

                      <div
                        style={{
                          display:
                            "flex",
                          justifyContent:
                            "space-between",
                          marginTop:
                            "18px",
                          gap: "10px",
                        }}
                      >

                        <span>
                          KSh{" "}
                          {Number(
                            property.price ||
                              0
                          ).toLocaleString()}
                          /night
                        </span>

                        <strong>
                          {
                            propertyBookings.length
                          }{" "}
                          bookings
                        </strong>

                      </div>

                      {/* PROPERTY ACTIONS */}

                      <div
                        style={{
                          marginTop:
                            "20px",
                          display:
                            "flex",
                          gap: "10px",
                          flexWrap:
                            "wrap",
                        }}
                      >

                        <Link
                          to={`/property/${property.id}`}
                          className="back-home"
                          style={{
                            display:
                              "inline-flex",
                            alignItems:
                              "center",
                            gap: "5px",
                            textDecoration:
                              "none",
                          }}
                        >
                          <Eye size={15} />
                          View
                        </Link>

                        <Link
                          to={`/add-property?edit=${property.id}`}
                          className="back-home"
                          style={{
                            display:
                              "inline-flex",
                            alignItems:
                              "center",
                            gap: "5px",
                            textDecoration:
                              "none",
                          }}
                        >
                          <Pencil
                            size={15}
                          />
                          Edit
                        </Link>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteProperty(
                              property.id
                            )
                          }
                          disabled={
                            isDeleting
                          }
                          className="back-home"
                          style={{
                            display:
                              "inline-flex",
                            alignItems:
                              "center",
                            gap: "5px",
                            border:
                              "1px solid #ddd",
                            background:
                              "transparent",
                            cursor:
                              isDeleting
                                ? "wait"
                                : "pointer",
                            opacity:
                              isDeleting
                                ? 0.6
                                : 1,
                          }}
                        >
                          <Trash2
                            size={15}
                          />

                          {isDeleting
                            ? "Deleting..."
                            : "Delete"}
                        </button>

                      </div>

                    </div>
                  );
                }
              )}

            </div>

          )}

        </section>

        {/* BOOKINGS */}

        <section
          style={{
            marginTop:
              "65px",
          }}
        >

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
              Recent bookings
            </h2>

          </div>

          {bookings.length === 0 ? (

            <div className="booking-card">

              <CalendarDays
                size={30}
              />

              <h3>
                No bookings yet
              </h3>

              <p>
                Reservations for your
                properties will appear here.
              </p>

            </div>

          ) : (

            <div
              className="booking-card"
              style={{
                overflowX:
                  "auto",
                padding: "0",
              }}
            >

              <table
                style={{
                  width: "100%",
                  minWidth:
                    "900px",
                  borderCollapse:
                    "collapse",
                }}
              >

                <thead>

                  <tr>
                    <th>
                      Property
                    </th>

                    <th>
                      Guest
                    </th>

                    <th>
                      Check-in
                    </th>

                    <th>
                      Check-out
                    </th>

                    <th>
                      Guests
                    </th>

                    <th>
                      Total
                    </th>

                    <th>
                      Paid
                    </th>

                    <th>
                      Balance
                    </th>

                    <th>
                      Status
                    </th>
                  </tr>

                </thead>

                <tbody>

                  {bookings.map(
                    (booking) => (

                      <tr
                        key={
                          booking.id
                        }
                      >

                        <td>
                          {
                            booking
                              .properties
                              ?.name ||
                            "Property"
                          }
                        </td>

                        <td>
                          {
                            booking.guestProfile?.full_name ||
                            booking.guestProfile?.email ||
                            "Guest"
                          }
                        </td>

                        <td>
                          {
                            booking.check_in
                          }
                        </td>

                        <td>
                          {
                            booking.check_out
                          }
                        </td>

                        <td>
                          {
                            booking.guest ||
                            booking.guests ||
                            1
                          }
                        </td>

                        <td>
                          KSh{" "}
                          {Number(
                            booking.total_amount ||
                              0
                          ).toLocaleString()}
                        </td>

                        <td>
                          KSh{" "}
                          {Number(
                            booking.amount_paid ||
                              0
                          ).toLocaleString()}
                        </td>

                        <td>
                          KSh{" "}
                          {Number(
                            booking.balance ||
                              0
                          ).toLocaleString()}
                        </td>

                        <td>
                          <span>
                            {
                              booking.status ||
                              "Pending"
                            }
                          </span>
                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>

        {/* PAYMENT SUMMARY */}

        <section
          style={{
            marginTop:
              "60px",
          }}
        >

          <div className="section-label">
            FINANCIAL SUMMARY
          </div>

          <h2>
            Payments
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(2, minmax(0, 1fr))",
              gap: "20px",
              marginTop:
                "20px",
            }}
          >

            <div className="booking-card">

              <Wallet size={25} />

              <div className="section-label">
                TOTAL COLLECTED
              </div>

              <h2>
                KSh{" "}
                {totalPaid.toLocaleString()}
              </h2>

              <p>
                Payments received across
                your bookings.
              </p>

            </div>

            <div className="booking-card">

              <Wallet size={25} />

              <div className="section-label">
                BALANCE DUE
              </div>

              <h2>
                KSh{" "}
                {outstandingBalance.toLocaleString()}
              </h2>

              <p>
                Amount still outstanding
                from guests.
              </p>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

export default HostDashboard;