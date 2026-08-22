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
  ShieldCheck,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import { supabase } from "../lib/supabase";
import { getFavoriteIds, toggleFavorite } from "../lib/favorites";

function Property() {
  const { id } = useParams();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    async function loadProperty() {
      try {
        setLoading(true);
        setError("");

        const { data, error } = await supabase
          .from("properties")
          .select("*")
          .eq("id", id)
          .single();

        if (error) {
          console.error("SUPABASE PROPERTY ERROR:", error);
          throw error;
        }

        console.log("SUPABASE PROPERTY:", data);

        setProperty(data);
      } catch (err) {
        console.error("Failed to load property:", err);
        setError("We couldn't find this property.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadProperty();
    }
  }, [id]);

  useEffect(() => {
    async function loadFavoriteState() {
      const { data } = await supabase.auth.getSession();
      const currentUser = data?.session?.user || null;
      setUser(currentUser);
      setIsFavorite(getFavoriteIds(currentUser?.id).includes(String(id)));
    }

    loadFavoriteState();
  }, [id]);

  function handleFavorite() {
    if (!user) return;
    setIsFavorite(toggleFavorite(user.id, id).includes(String(id)));
  }

  if (loading) {
    return (
      <div className="property-not-found">
        <div>
          <h2>Finding your coastal escape...</h2>
          <p>Please wait a moment.</p>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="property-not-found">
        <div>
          <h2>Property not found</h2>

          <p>
            This stay may have been removed or is no longer
            available.
          </p>

          <Link to="/">
            <ArrowLeft size={17} />
            Back to Find My BnB Kilifi
          </Link>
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
              KENYAN COAST
            </div>
          </div>
        </Link>

        <Link to="/" className="back-home">
          <ArrowLeft size={16} />
          Back to stays
        </Link>
      </header>

      <main className="property-main">
        {/* TITLE */}

        <div className="property-title-area">
          <div>
            <div className="section-label">
              {property.type}
            </div>

            <h1>{property.name}</h1>

            <div className="property-meta">
              <span>
                <MapPin size={15} />
                {property.location}
              </span>

              <span>
                <Star
                  size={15}
                  fill="currentColor"
                />
                {property.rating}
              </span>
            </div>
          </div>

          <button
            className="property-favorite"
            type="button"
            aria-label={isFavorite ? "Remove from favourites" : "Add to favourites"}
            title={isFavorite ? "Remove from favourites" : "Add to favourites"}
            onClick={handleFavorite}
          >
            <Heart size={21} fill={isFavorite ? "currentColor" : "none"} />
          </button>
        </div>

        {/* IMAGE */}

        <div
          className="property-hero-image"
          style={{
            backgroundImage: `url(${property.image})`,
          }}
        />

        {/* CONTENT */}

        <div className="property-content-grid">
          <div>
            {/* STATS */}

            <div className="property-stats">
              <div>
                <Users size={21} />

                <strong>
                  {property.guests}
                </strong>

                <span>Guests</span>
              </div>

              <div>
                <BedDouble size={21} />

                <strong>
                  {property.bedrooms}
                </strong>

                <span>Bedrooms</span>
              </div>

              <div>
                <Bath size={21} />

                <strong>
                  {property.bathrooms}
                </strong>

                <span>Bathrooms</span>
              </div>
            </div>

            {/* DESCRIPTION */}

            <section className="property-description">
              <div className="section-label">
                ABOUT THIS STAY
              </div>

              <h2>
                A place to slow down.
              </h2>

              <p>
                {property.description}
              </p>
            </section>

            {/* AMENITIES */}

            <section className="amenities">
              <div className="section-label">
                WHAT THIS PLACE OFFERS
              </div>

              <h2>Amenities</h2>

              <div className="amenity-grid">
                {Array.isArray(property.amenities) &&
                  property.amenities.map((amenity) => (
                    <div key={amenity}>
                      <Check size={17} />
                      <span>{amenity}</span>
                    </div>
                  ))}
              </div>
            </section>
          </div>

          {/* BOOKING CARD */}

          <aside className="booking-card">
            <div className="booking-price">
              <strong>
                KSh{" "}
                {Number(
                  property.price || 0
                ).toLocaleString()}
              </strong>

              <span> / night</span>
            </div>

            <div className="booking-field">
              <CalendarDays size={19} />

              <div>
                <span>Check in</span>
                <strong>Select date</strong>
              </div>
            </div>

            <div className="booking-field">
              <CalendarDays size={19} />

              <div>
                <span>Check out</span>
                <strong>Select date</strong>
              </div>
            </div>

            <div className="booking-field">
              <Users size={19} />

              <div>
                <span>Guests</span>
                <strong>
                  Up to {property.guests} guests
                </strong>
              </div>
            </div>

            <div className="deposit-info">
              <span>Required deposit</span>

              <strong>
                KSh{" "}
                {Number(
                  property.deposit || 0
                ).toLocaleString()}
              </strong>
            </div>

            <Link
              to={`/book/${property.id}`}
              className="reserve-button"
            >
              Reserve this stay
            </Link>

            <div className="booking-note">
              <ShieldCheck size={14} />

              Your booking is protected through
              Find My BnB Kilifi.
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default Property;