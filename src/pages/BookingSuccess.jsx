import {
  CheckCircle,
  CalendarDays,
  ArrowRight,
} from "lucide-react";

import {
  Link,
  useParams,
} from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function BookingSuccess() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    async function loadBooking() {
      const { data } = await supabase
        .from("bookings")
        .select(`*, properties (id, name, location, image, type)`)
        .eq("id", bookingId)
        .maybeSingle();

      setBooking(data);
    }

    if (bookingId) loadBooking();
  }, [bookingId]);

  return (
    <div className="property-page">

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

        <Link
          to="/"
          className="back-home"
          style={{
            textDecoration: "none",
          }}
        >
          Back to stays
        </Link>

      </header>

      <main
        className="add-property-main"
        style={{
          minHeight: "70vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >

        <div
          className="booking-card"
          style={{
            width: "100%",
            maxWidth: "650px",
            textAlign: "center",
            padding: "55px 35px",
          }}
        >

          <CheckCircle
            size={65}
            style={{
              margin: "0 auto 25px",
            }}
          />

          <div className="section-label">
            BOOKING CONFIRMED
          </div>

          <h1
            style={{
              marginTop: "12px",
            }}
          >
            Your coastal
            <br />
            <em>
              escape is booked.
            </em>
          </h1>

          <p
            style={{
              maxWidth: "500px",
              margin: "20px auto",
              lineHeight: "1.7",
            }}
          >
            Your reservation has been
            successfully submitted to
            Find My BnB Kilifi.
          </p>

          {bookingId && (
            <div
              style={{
                margin: "25px 0",
                padding: "18px",
                borderRadius: "10px",
                background:
                  "rgba(0, 0, 0, 0.04)",
              }}
            >

              <div className="section-label">
                BOOKING REFERENCE
              </div>

              <strong
                style={{
                  display: "block",
                  marginTop: "8px",
                  wordBreak: "break-all",
                }}
              >
                {bookingId}
              </strong>

            </div>
          )}

          {booking && (
            <div
              className="booking-card"
              style={{
                margin: "25px 0",
                textAlign: "left",
              }}
            >
              <div className="section-label">INVOICE</div>
              <h3>{booking.properties?.name || "Find My BnB Kilifi stay"}</h3>
              <p>{booking.properties?.location || "Kilifi, Kenya"}</p>
              <div className="deposit-info"><span>Check-in</span><strong>{booking.check_in}</strong></div>
              <div className="deposit-info"><span>Check-out</span><strong>{booking.check_out}</strong></div>
              <div className="deposit-info"><span>Total</span><strong>KSh {Number(booking.total_amount || 0).toLocaleString()}</strong></div>
              <div className="deposit-info"><span>Paid</span><strong>KSh {Number(booking.amount_paid || 0).toLocaleString()}</strong></div>
              <div className="deposit-info"><span>Balance</span><strong>KSh {Number(booking.balance || 0).toLocaleString()}</strong></div>
              <div className="deposit-info"><span>Payment status</span><strong>{booking.status || "Pending"}</strong></div>
            </div>
          )}

          <div
            className="booking-note"
            style={{
              justifyContent: "center",
              marginBottom: "30px",
            }}
          >

            <CalendarDays size={16} />

            Your booking is now visible
            in your guest dashboard.

          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >

            <Link
              to="/guest-dashboard"
              className="auth-submit"
              style={{
                width: "auto",
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              My bookings
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/"
              className="back-home"
              style={{
                textDecoration: "none",
              }}
            >
              Browse more stays
            </Link>

          </div>

        </div>

      </main>

    </div>
  );
}

export default BookingSuccess;