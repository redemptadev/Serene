import {
  Building2,
  CalendarCheck,
  Users,
  Wallet,
  Plus,
  MoreHorizontal,
  LogOut,
  BedDouble,
  Clock3,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";

function HostDashboard() {
  const navigate = useNavigate();

  const bookings = [
    {
      guest: "Sarah W.",
      property: "Coral Reef Beach House",
      dates: "18 Aug — 22 Aug",
      payment: "Deposit paid",
      status: "Checked in",
    },
    {
      guest: "John K.",
      property: "Watamu Turquoise House",
      dates: "20 Aug — 25 Aug",
      payment: "Fully paid",
      status: "Confirmed",
    },
    {
      guest: "Mary A.",
      property: "Bofa Beach Coral Villa",
      dates: "23 Aug — 27 Aug",
      payment: "Pending deposit",
      status: "Pending",
    },
  ];

  return (
    <div className="dashboard-page">

      <aside className="dashboard-sidebar">

        <Link to="/" className="dashboard-brand">
          <div className="brand-mark">
            <span>≈</span>
            <span>≈</span>
            <span>≈</span>
          </div>

          <div>
            <strong>Coastal Haven</strong>
            <span>HOST PORTAL</span>
          </div>
        </Link>

        <nav className="dashboard-nav">

          <a href="#overview" className="active">
            <Building2 size={18} />
            Overview
          </a>

          <a href="#properties">
            <BedDouble size={18} />
            My BnBs
          </a>

          <a href="#bookings">
            <CalendarCheck size={18} />
            Bookings
          </a>

          <a href="#guests">
            <Users size={18} />
            Guests
          </a>

          <a href="#payments">
            <Wallet size={18} />
            Payments
          </a>

        </nav>

        <button
          className="dashboard-logout"
          onClick={() => navigate("/")}
        >
          <LogOut size={18} />
          Logout
        </button>

      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">

          <div>
            <span>HOST DASHBOARD</span>

            <h1>
              Good morning, Host 👋🏾
            </h1>

            <p>
              Here's what's happening with your properties.
            </p>
          </div>

          <Link
            to="/host/add-property"
            className="dashboard-add"
          >
            <Plus size={18} />
            Add BnB
          </Link>

        </header>

        {/* STATS */}
        <section className="dashboard-stats">

          <div className="dashboard-stat">
            <div className="stat-icon">
              <Building2 size={21} />
            </div>

            <span>Properties</span>
            <strong>6</strong>
            <small>Active listings</small>
          </div>

          <div className="dashboard-stat">
            <div className="stat-icon">
              <Users size={21} />
            </div>

            <span>Occupied</span>
            <strong>4</strong>
            <small>Guests currently staying</small>
          </div>

          <div className="dashboard-stat">
            <div className="stat-icon">
              <CalendarCheck size={21} />
            </div>

            <span>Upcoming</span>
            <strong>8</strong>
            <small>Upcoming bookings</small>
          </div>

          <div className="dashboard-stat">
            <div className="stat-icon">
              <Wallet size={21} />
            </div>

            <span>Revenue</span>
            <strong>KSh 86,500</strong>
            <small>This month</small>
          </div>

        </section>

        {/* CURRENT GUESTS */}
        <section className="dashboard-section" id="guests">

          <div className="dashboard-section-heading">
            <div>
              <span>OCCUPANCY</span>
              <h2>Current guests</h2>
            </div>

            <Clock3 size={20} />
          </div>

          <div className="guest-cards">

            <div className="guest-card">
              <div className="guest-avatar">
                SW
              </div>

              <div>
                <strong>Sarah W.</strong>
                <span>Coral Reef Beach House</span>
              </div>

              <div className="guest-status checked">
                Checked in
              </div>
            </div>

            <div className="guest-card">
              <div className="guest-avatar">
                JK
              </div>

              <div>
                <strong>John K.</strong>
                <span>Watamu Turquoise House</span>
              </div>

              <div className="guest-status confirmed">
                Confirmed
              </div>
            </div>

          </div>

        </section>

        {/* BOOKINGS */}
        <section
          className="dashboard-section"
          id="bookings"
        >

          <div className="dashboard-section-heading">
            <div>
              <span>RESERVATIONS</span>
              <h2>Recent bookings</h2>
            </div>

            <button>
              View all
            </button>
          </div>

          <div className="booking-table">

            <div className="booking-table-head">
              <span>Guest</span>
              <span>Property</span>
              <span>Dates</span>
              <span>Payment</span>
              <span>Status</span>
              <span />
            </div>

            {bookings.map((booking) => (
              <div
                className="booking-row"
                key={`${booking.guest}-${booking.property}`}
              >
                <strong>{booking.guest}</strong>

                <span>{booking.property}</span>

                <span>{booking.dates}</span>

                <span className={
                  booking.payment === "Fully paid"
                    ? "payment-paid"
                    : booking.payment === "Deposit paid"
                      ? "payment-deposit"
                      : "payment-pending"
                }>
                  {booking.payment}
                </span>

                <span className="booking-status">
                  {booking.status}
                </span>

                <button>
                  <MoreHorizontal size={18} />
                </button>
              </div>
            ))}

          </div>

        </section>

        {/* PROPERTIES */}
        <section
          className="dashboard-section"
          id="properties"
        >

          <div className="dashboard-section-heading">
            <div>
              <span>YOUR LISTINGS</span>
              <h2>My BnBs</h2>
            </div>

            <Link to="/host/add-property">
              <Plus size={16} />
              Add property
            </Link>
          </div>

          <div className="host-property-grid">

            <div className="host-property-card">

              <div
                className="host-property-image"
                style={{
                  backgroundImage:
                    "url(https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=85)",
                }}
              />

              <div className="host-property-info">
                <div>
                  <h3>Watamu Turquoise House</h3>
                  <p>Watamu, Kilifi</p>
                </div>

                <span className="active-property">
                  Active
                </span>
              </div>

              <div className="host-property-actions">
                <button>Edit</button>
                <button className="delete-action">
                  Delete
                </button>
              </div>

            </div>

            <div className="host-property-card">

              <div
                className="host-property-image"
                style={{
                  backgroundImage:
                    "url(https://images.unsplash.com/photo-1602002418082-a4443e081dd1?auto=format&fit=crop&w=800&q=85)",
                }}
              />

              <div className="host-property-info">
                <div>
                  <h3>Coral Reef Beach House</h3>
                  <p>Bofa Beach, Kilifi</p>
                </div>

                <span className="active-property">
                  Active
                </span>
              </div>

              <div className="host-property-actions">
                <button>Edit</button>
                <button className="delete-action">
                  Delete
                </button>
              </div>

            </div>

          </div>

        </section>

      </main>
    </div>
  );
}

export default HostDashboard;