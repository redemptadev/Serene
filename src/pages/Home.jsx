import {
  Heart,
  Moon,
  Search,
  MapPin,
  Star,
  MessageCircle,
  ArrowRight,
  UserRound,
  LogOut,
} from "lucide-react";

import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { getProperties } from "../lib/properties";
import { supabase } from "../lib/supabase";
import {
  getFavoriteIds,
  toggleFavorite,
} from "../lib/favorites";

const experiences = [
  {
    title: "Explore Kilifi Creek",
    text: "Slow mornings, calm waters and unforgettable coastal views.",
    image:
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1000&q=85",
  },
  {
    title: "Discover the Ocean",
    text: "From reef adventures to quiet moments beside the sea.",
    image:
      "https://images.unsplash.com/photo-1544550285-f813152fb2fd?auto=format&fit=crop&w=1000&q=85",
  },
  {
    title: "Taste the Coast",
    text: "Fresh seafood, local flavours and authentic Swahili cuisine.",
    image:
      "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1000&q=85",
  },
];

function Home() {
  const navigate = useNavigate();

  const [stays, setStays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [, setFavoriteVersion] = useState(0);
  const [darkTheme, setDarkTheme] = useState(() => {
    return localStorage.getItem("coastal-haven-theme") === "dark";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = darkTheme ? "dark" : "light";
    localStorage.setItem(
      "coastal-haven-theme",
      darkTheme ? "dark" : "light"
    );
  }, [darkTheme]);

  const favoriteIds = getFavoriteIds(user?.id);

  function handleFavorite(propertyId) {
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent("/")}`, {
        replace: false,
      });
      return;
    }

    toggleFavorite(user.id, propertyId);
    setFavoriteVersion((previous) => previous + 1);
  }

  /*
   * LOAD PROPERTIES
   */
  useEffect(() => {
    async function loadProperties() {
      try {
        setLoading(true);
        setError("");

        const data = await getProperties();

        console.log("SUPABASE PROPERTIES:", data);

        setStays(data || []);
      } catch (err) {
        console.error("Failed to load properties:", err);

        setError(
          "We couldn't load the stays right now."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProperties();
  }, []);

  /*
   * LOAD CURRENT USER + PROFILE
   */
  useEffect(() => {
    let mounted = true;

    async function loadCurrentUser() {
      try {
        setAuthLoading(true);

        const {
          data: sessionData,
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) {
          console.error(
            "SESSION ERROR:",
            sessionError
          );

          return;
        }

        const currentUser =
          sessionData?.session?.user || null;

        console.log(
          "HOME CURRENT USER:",
          currentUser
        );

        if (!mounted) {
          return;
        }

        setUser(currentUser);

        if (!currentUser) {
          setProfile(null);
          return;
        }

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
          console.error(
            "HOME PROFILE ERROR:",
            profileError
          );

          return;
        }

        console.log(
          "HOME PROFILE:",
          profileData
        );

        if (!mounted) {
          return;
        }

        setProfile(profileData);
      } catch (err) {
        console.error(
          "HOME AUTH ERROR:",
          err
        );
      } finally {
        if (mounted) {
          setAuthLoading(false);
        }
      }
    }

    loadCurrentUser();

    /*
     * LISTEN FOR LOGIN / LOGOUT CHANGES
     */
    const {
      data: authListener,
    } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) {
          return;
        }

        const currentUser =
          session?.user || null;

        console.log(
          "AUTH STATE CHANGED:",
          currentUser
        );

        setUser(currentUser);

        if (!currentUser) {
          setProfile(null);
          return;
        }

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
          console.error(
            "AUTH PROFILE ERROR:",
            profileError
          );

          return;
        }

        console.log(
          "AUTH PROFILE:",
          profileData
        );

        if (mounted) {
          setProfile(profileData);
        }
      }
    );

    return () => {
      mounted = false;

      authListener?.subscription?.unsubscribe();
    };
  }, []);

  /*
   * SIGN OUT
   */
  async function handleLogout() {
    try {
      const {
        error: logoutError,
      } = await supabase.auth.signOut();

      if (logoutError) {
        throw logoutError;
      }

      setUser(null);
      setProfile(null);

      navigate("/", {
        replace: true,
      });
    } catch (err) {
      console.error(
        "LOGOUT ERROR:",
        err
      );
    }
  }

  /*
   * DISPLAY NAME
   */
  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    "My Profile";

  /*
   * DETERMINE WHETHER USER IS A HOST
   */
  const isHost =
    profile?.role?.toLowerCase() === "host";

  return (
    <div className="app">

      {/* ========================= */}
      {/* HEADER */}
      {/* ========================= */}

      <header className="header">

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

        {/* NAVIGATION */}

        <nav className="nav">

          <Link
            to="/"
            className="nav-link active"
          >
            Home
          </Link>

          <a
            href="#stays"
            className="nav-link"
          >
            Stays
          </a>

          <a
            href="#experiences"
            className="nav-link"
          >
            Experiences
          </a>

          <a
            href="#about"
            className="nav-link"
          >
            About
          </a>

          <a
            href="#contact"
            className="nav-link"
          >
            Contact
          </a>

        </nav>

        {/* ACCOUNT ACTIONS */}

        <div
          className="header-actions"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >

          <button
            className="round-button"
            type="button"
            aria-label="View favourite stays"
            title="View favourite stays"
            onClick={() => document.getElementById("stays")?.scrollIntoView()}
          >
            <Heart size={19} />
          </button>

          <button
            className="round-button"
            type="button"
            aria-label="Toggle theme"
            title="Toggle theme"
            onClick={() => setDarkTheme((previous) => !previous)}
          >
            <Moon size={18} fill={darkTheme ? "currentColor" : "none"} />
          </button>

          {authLoading ? (

            <span
              style={{
                fontSize: "13px",
                color: "var(--muted)",
              }}
            >
              Loading...
            </span>

          ) : user ? (

            <>
              <Link
                to="/profile"
                className="find-button"
                style={{
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "7px",
                  cursor: "pointer",
                }}
              >
                <UserRound size={16} />

                {displayName}
              </Link>

              {isHost && (
                <Link
                  to="/host-dashboard"
                  className="find-button"
                  style={{
                    textDecoration: "none",
                  }}
                >
                  Host Dashboard
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="find-button"
                style={{
                  border: "none",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "7px",
                }}
              >
                <LogOut size={16} />

                Sign out
              </button>
            </>

          ) : (

            <>
              <Link
                to="/login"
                className="find-button"
              >
                Guest Login
              </Link>

              <Link
                to="/signup"
                className="find-button"
              >
                Create Account
              </Link>

              <Link
                to="/host-login"
                className="find-button"
              >
                Host Login
              </Link>
            </>

          )}

        </div>

      </header>

      <main>

        {/* ========================= */}
        {/* HERO */}
        {/* ========================= */}

        <section className="hero">

          <div className="hero-image" />

          <div className="hero-overlay" />

          <div className="hero-content">

            <div className="hero-location">
              <span />
              KILIFI, KENYA
            </div>

            <h1>
              Your coastal escape,
              <br />
              <em>
                beautifully found.
              </em>
            </h1>

            <p>
              Handpicked stays and
              unforgettable experiences
              along the Kenyan coast.
            </p>

            <a
              href="#stays"
              className="hero-button"
            >
              Explore stays
              <ArrowRight size={18} />
            </a>

          </div>

          {/* HERO SEARCH */}

          <div className="hero-search">

            <div className="search-item">

              <MapPin size={19} />

              <div>
                <span>
                  Destination
                </span>

                <strong>
                  Anywhere in Kilifi
                </strong>
              </div>

            </div>

            <div className="search-item">

              <div>
                <span>
                  Check in
                </span>

                <strong>
                  Add dates
                </strong>
              </div>

            </div>

            <div className="search-item">

              <div>
                <span>
                  Guests
                </span>

                <strong>
                  Any guests
                </strong>
              </div>

            </div>

            <button
              className="search-submit"
              type="button"
            >
              <Search size={19} />

              Search
            </button>

          </div>

        </section>

        {/* ========================= */}
        {/* INTRO */}
        {/* ========================= */}

        <section className="intro">

          <div className="section-label">
            WHY FIND MY BNB KILIFI
          </div>

          <h2>
            Stay somewhere
            <br />
            <em>
              worth remembering.
            </em>
          </h2>

          <p className="intro-text">
            We make discovering the
            Kenyan coast simple. Every
            property is carefully selected
            so you can spend less time
            searching and more time
            enjoying the sea, sunshine
            and slow coastal life.
          </p>

          <div className="benefits">

            <div className="benefit">

              <div className="benefit-icon">
                <MapPin size={23} />
              </div>

              <h3>
                Curated by locals
              </h3>

              <p>
                Discover stays chosen
                by people who genuinely
                know and love Kilifi.
              </p>

            </div>

            <div className="benefit">

              <div className="benefit-icon">
                <Star size={23} />
              </div>

              <h3>
                Beautiful stays
              </h3>

              <p>
                From intimate beach
                homes to private villas,
                find somewhere that
                feels right.
              </p>

            </div>

            <div className="benefit">

              <div className="benefit-icon">
                <Heart size={23} />
              </div>

              <h3>
                Hosts who care
              </h3>

              <p>
                Genuine hospitality,
                thoughtful details and
                stays worth coming back to.
              </p>

            </div>

          </div>

        </section>

        {/* ========================= */}
        {/* STAYS */}
        {/* ========================= */}

        <section
          className="stays-section"
          id="stays"
        >

          <div className="section-heading">

            <div>

              <div className="section-label">
                FIND YOUR PLACE
              </div>

              <h2>
                Stays across
                <br />
                <em>
                  Kilifi County
                </em>
              </h2>

            </div>

            <a
              href="#stays"
              className="view-link"
            >
              View all stays
              <ArrowRight size={17} />
            </a>

          </div>

          <div className="stay-layout">

            {/* FILTERS */}

            <aside className="filters">

              <h3>
                Find your stay
              </h3>

              <label>
                Destination
              </label>

              <div className="filter-input">

                <span>
                  Any part of Kilifi
                </span>

                <MapPin size={16} />

              </div>

              <label>
                Guests
              </label>

              <div className="filter-input">

                <span>
                  Any
                </span>

              </div>

              <label>
                Property type
              </label>

              <div className="filter-options">

                <button
                  className="filter-pill selected"
                  type="button"
                >
                  All
                </button>

                <button
                  className="filter-pill"
                  type="button"
                >
                  Villa
                </button>

                <button
                  className="filter-pill"
                  type="button"
                >
                  Beach House
                </button>

                <button
                  className="filter-pill"
                  type="button"
                >
                  Apartment
                </button>

              </div>

              <button
                className="filter-button"
                type="button"
              >
                <Search size={17} />

                Search stays
              </button>

            </aside>

            {/* PROPERTY GRID */}

            <div className="stay-grid">

              {loading && (
                <div className="stays-message">

                  <h3>
                    Finding beautiful stays...
                  </h3>

                  <p>
                    Please wait while we
                    load Kilifi's properties.
                  </p>

                </div>
              )}

              {!loading && error && (
                <div className="stays-message">

                  <h3>
                    Something went wrong
                  </h3>

                  <p>
                    {error}
                  </p>

                </div>
              )}

              {!loading &&
                !error &&
                stays.length === 0 && (
                  <div className="stays-message">

                    <h3>
                      No stays available yet
                    </h3>

                    <p>
                      Properties added by
                      hosts will appear here.
                    </p>

                  </div>
                )}

              {!loading &&
                !error &&
                stays.map((stay) => (
                  <article
                    className="stay-card"
                    key={stay.id}
                  >

                    <Link
                      to={`/property/${stay.id}`}
                    >

                      <div
                        className="stay-photo"
                        style={{
                          backgroundImage:
                            `url(${stay.image})`,
                        }}
                      >

                        <span className="property-type">
                          {stay.type}
                        </span>

                        <button
                          className="favorite-button"
                          type="button"
                          aria-label={favoriteIds.includes(String(stay.id)) ? "Remove from favourites" : "Add to favourites"}
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            handleFavorite(stay.id);
                          }}
                        >
                          <Heart
                            size={19}
                            fill={favoriteIds.includes(String(stay.id)) ? "currentColor" : "none"}
                          />
                        </button>

                      </div>

                    </Link>

                    <div className="stay-details">

                      <div className="stay-title-row">

                        <div>

                          <Link
                            to={`/property/${stay.id}`}
                          >
                            <h3>
                              {stay.name}
                            </h3>
                          </Link>

                          <p>

                            <MapPin size={14} />

                            {stay.location}

                          </p>

                        </div>

                        <div className="rating">

                          <Star size={15} />

                          {stay.rating}

                        </div>

                      </div>

                      <div className="stay-price">

                        <strong>
                          KSh{" "}
                          {Number(
                            stay.price || 0
                          ).toLocaleString()}
                        </strong>

                        <span>
                          / night
                        </span>

                      </div>

                    </div>

                  </article>
                ))}

            </div>

          </div>

        </section>

        {/* ========================= */}
        {/* EXPERIENCES */}
        {/* ========================= */}

        <section
          className="experiences"
          id="experiences"
        >

          <div className="experience-heading">

            <div>

              <div className="section-label">
                BEYOND THE STAY
              </div>

              <h2>
                Experiences on
                <br />
                the{" "}
                <em>
                  Kilifi coast
                </em>
              </h2>

            </div>

            <p>
              The ocean is just the
              beginning. Discover the
              adventures, flavours and
              traditions that make Kilifi
              unforgettable.
            </p>

          </div>

          <div className="experience-grid">

            {experiences.map(
              (experience) => (
                <article
                  className="experience-card"
                  key={experience.title}
                >

                  <div
                    className="experience-image"
                    style={{
                      backgroundImage:
                        `url(${experience.image})`,
                    }}
                  />

                  <div className="experience-content">

                    <h3>
                      {experience.title}
                    </h3>

                    <p>
                      {experience.text}
                    </p>

                    <a href="#experiences">

                      Discover

                      <ArrowRight size={16} />

                    </a>

                  </div>

                </article>
              )
            )}

          </div>

        </section>

        {/* ========================= */}
        {/* ABOUT */}
        {/* ========================= */}

        <section
          className="about"
          id="about"
        >

          <div className="about-image" />

          <div className="about-content">

            <div className="section-label">
              OUR STORY
            </div>

            <h2>
              Kilifi is more
              <br />
              than a destination.
            </h2>

            <p>
              Find My BnB Kilifi was created
              for people who want to
              experience the coast
              differently. Not rushed.
              Not generic. Just beautiful
              places, thoughtful hosts and
              the freedom to slow down.
            </p>

            <a
              href="#contact"
              className="about-button"
            >
              Our story
              <ArrowRight size={17} />
            </a>

          </div>

        </section>

      </main>

      {/* ========================= */}
      {/* WHATSAPP */}
      {/* ========================= */}

      <a
        className="whatsapp"
        href="https://wa.me/254105845387"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Find My BnB Kilifi on WhatsApp"
      >
        <MessageCircle size={23} />
      </a>

      {/* ========================= */}
      {/* FOOTER */}
      {/* ========================= */}

      <footer
        className="footer"
        id="contact"
      >

        <div className="footer-main">

          <div className="footer-brand">

            <Link
              to="/"
              className="brand footer-logo"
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

            <p>
              Beautiful stays and
              unforgettable coastal
              experiences in Kilifi, Kenya.
            </p>

          </div>

          <div className="footer-column">

            <h4>
              Explore
            </h4>

            <a href="#stays">
              Stays
            </a>

            <a href="#experiences">
              Experiences
            </a>

            <a href="#about">
              Our story
            </a>

          </div>

          <div className="footer-column">

            <h4>
              Account
            </h4>

            {user ? (

              <>
                <Link to="/profile">
                  My Profile
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    textAlign: "left",
                    cursor: "pointer",
                    font: "inherit",
                  }}
                >
                  Sign out
                </button>
              </>

            ) : (

              <>
                <Link to="/login">
                  Guest Login
                </Link>

                <Link to="/signup">
                  Create Account
                </Link>

                <Link to="/host-login">
                  Host Login
                </Link>
              </>

            )}

          </div>

          <div className="footer-column">

            <h4>
              Contact
            </h4>

            <a href="mailto:coastalhavenbnb@outlook.com">
              coastalhavenbnb@outlook.com
            </a>

            <a href="tel:+254105845387">
              +254 105 845 387
            </a>

            <span>
              Kilifi, Kenya
            </span>

          </div>

        </div>

        <div className="footer-bottom">

          <span>
            © 2026 Find My BnB Kilifi
          </span>

          <span>
            Made with love on the Kenyan coast.
          </span>

        </div>

      </footer>

    </div>
  );
}

export default Home;