import {
  ArrowLeft,
  Heart,
  MapPin,
  Star,
  Users,
  BedDouble,
  Bath,
  Check,
  CalendarDays,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";

import { stays } from "../data/stay";

function Property() {
  const { id } = useParams();

  const stay = stays.find((item) => item.id === id);

  if (!stay) {
    return (
      <div className="property-not-found">
        <h1>Property not found</h1>

        <Link to="/">
          <ArrowLeft size={17} />
          Back to Coastal Haven
        </Link>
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
              Coastal Haven
            </div>

            <div className="brand-subtitle">
              KENYAN COAST
            </div>
          </div>
        </Link>

        <Link to="/" className="back-home">
          <ArrowLeft size={17} />
          Back to stays
        </Link>
      </header>

      <main className="property-main">

        {/* TITLE */}
        <div className="property-title-area">

          <div>
            <div className="section-label">
              {stay.type}
            </div>

            <h1>{stay.name}</h1>

            <div className="property-meta">
              <span>
                <MapPin size={16} />
                {stay.location}
              </span>

              <span>
                <Star
                  size={16}
                  fill="currentColor"
                />
                {stay.rating}
              </span>
            </div>
          </div>

          <button className="property-favorite">
            <Heart size={20} />
          </button>
        </div>

        {/* IMAGE */}
        <div
          className="property-hero-image"
          style={{
            backgroundImage: `url(${stay.image})`,
          }}
        />

        {/* CONTENT */}
        <div className="property-content-grid">

          <section className="property-info">

            <div className="property-stats">

              <div>
                <Users size={21} />
                <strong>{stay.guests}</strong>
                <span>Guests</span>
              </div>

              <div>
                <BedDouble size={21} />
                <strong>{stay.bedrooms}</strong>
                <span>Bedrooms</span>
              </div>

              <div>
                <Bath size={21} />
                <strong>{stay.bathrooms}</strong>
                <span>Bathrooms</span>
              </div>

            </div>

            <div className="property-description">
              <h2>About this stay</h2>

              <p>{stay.description}</p>
            </div>

            <div className="amenities">
              <h2>What this place offers</h2>

              <div className="amenity-grid">
                {stay.amenities.map((amenity) => (
                  <div key={amenity}>
                    <Check size={17} />
                    {amenity}
                  </div>
                ))}
              </div>
            </div>

          </section>

          {/* BOOKING CARD */}
          <aside className="booking-card">

            <div className="booking-price">
              <strong>
                KSh {stay.price.toLocaleString()}
              </strong>

              <span>/ night</span>
            </div>

            <div className="booking-field">
              <CalendarDays size={18} />

              <div>
                <span>Dates</span>
                <strong>Select your dates</strong>
              </div>
            </div>

            <div className="booking-field">
              <Users size={18} />

              <div>
                <span>Guests</span>
                <strong>Add guests</strong>
              </div>
            </div>

            <div className="deposit-info">
              <span>Required deposit</span>

              <strong>
                KSh {stay.deposit.toLocaleString()}
              </strong>
            </div>

            <Link
              to="/login"
              className="reserve-button"
            >
              Reserve this stay
            </Link>

            <p className="booking-note">
              You won't be charged yet. You'll confirm
              your booking after signing in.
            </p>

          </aside>
        </div>

      </main>
    </div>
  );
}

export default Property;