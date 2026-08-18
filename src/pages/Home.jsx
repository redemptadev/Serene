import {
  Heart,
  Moon,
  Search,
  MapPin,
  Star,
  MessageCircle,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";

import { stays } from "../data/stay";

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
  return (
    <div className="app">

      {/* HEADER */}
      <header className="header">
        <Link to="/" className="brand">
          <div className="brand-mark">
            <span>≈</span>
            <span>≈</span>
            <span>≈</span>
          </div>

          <div>
            <div className="brand-name">Coastal Haven</div>
            <div className="brand-subtitle">KENYAN COAST</div>
          </div>
        </Link>

        <nav className="nav">
          <Link to="/" className="nav-link active">
            Home
          </Link>

          <a href="#stays" className="nav-link sand">
            Stays
          </a>

          <a href="#experiences" className="nav-link aqua">
            Experiences
          </a>

          <a href="#about" className="nav-link">
            About
          </a>

          <a href="#contact" className="nav-link">
            Contact
          </a>
        </nav>

        <div className="header-actions">
          <button className="round-button">
            <Heart size={19} />
          </button>

          <button className="round-button">
            <Moon size={18} />
          </button>

          <Link to="/login" className="find-button">
            Host login
          </Link>
        </div>
      </header>

      <main>

        {/* HERO */}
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
              <em>beautifully found.</em>
            </h1>

            <p>
              Handpicked stays and unforgettable experiences
              along the Kenyan coast.
            </p>

            <a href="#stays" className="hero-button">
              Explore stays
              <ArrowRight size={18} />
            </a>
          </div>

          <div className="hero-search">
            <div className="search-item">
              <MapPin size={19} />

              <div>
                <span>Destination</span>
                <strong>Anywhere in Kilifi</strong>
              </div>
            </div>

            <div className="search-item">
              <div>
                <span>Check in</span>
                <strong>Add dates</strong>
              </div>
            </div>

            <div className="search-item">
              <div>
                <span>Guests</span>
                <strong>Any guests</strong>
              </div>
            </div>

            <button className="search-submit">
              <Search size={19} />
              Search
            </button>
          </div>
        </section>

        {/* INTRO */}
        <section className="intro">
          <div className="section-label">
            WHY COASTAL HAVEN
          </div>

          <h2>
            Stay somewhere
            <br />
            <em>worth remembering.</em>
          </h2>

          <p className="intro-text">
            We make discovering the Kenyan coast simple.
            Every property is carefully selected so you can
            spend less time searching and more time enjoying
            the sea, sunshine and slow coastal life.
          </p>

          <div className="benefits">
            <div className="benefit">
              <div className="benefit-icon">
                <MapPin size={23} />
              </div>

              <h3>Curated by locals</h3>

              <p>
                Discover stays chosen by people who genuinely
                know and love Kilifi.
              </p>
            </div>

            <div className="benefit">
              <div className="benefit-icon">
                <Star size={23} />
              </div>

              <h3>Beautiful stays</h3>

              <p>
                From intimate beach homes to private villas,
                find somewhere that feels right.
              </p>
            </div>

            <div className="benefit">
              <div className="benefit-icon">
                <Heart size={23} />
              </div>

              <h3>Hosts who care</h3>

              <p>
                Genuine hospitality, thoughtful details and
                stays worth coming back to.
              </p>
            </div>
          </div>
        </section>

        {/* STAYS */}
        <section className="stays-section" id="stays">
          <div className="section-heading">
            <div>
              <div className="section-label">
                FIND YOUR PLACE
              </div>

              <h2>
                Stays across
                <br />
                <em>Kilifi County</em>
              </h2>
            </div>

            <a href="#stays" className="view-link">
              View all stays
              <ArrowRight size={17} />
            </a>
          </div>

          <div className="stay-layout">

            <aside className="filters">
              <h3>Find your stay</h3>

              <label>Destination</label>

              <div className="filter-input">
                <span>Any part of Kilifi</span>
                <MapPin size={16} />
              </div>

              <label>Guests</label>

              <div className="filter-input">
                <span>Any</span>
              </div>

              <label>Property type</label>

              <div className="filter-options">
                <button className="filter-pill selected">
                  All
                </button>

                <button className="filter-pill">
                  Villa
                </button>

                <button className="filter-pill">
                  Beach House
                </button>

                <button className="filter-pill">
                  Apartment
                </button>
              </div>

              <button className="filter-button">
                <Search size={17} />
                Search stays
              </button>
            </aside>

            <div className="stay-grid">

              {stays.map((stay) => (
                <article className="stay-card" key={stay.id}>

                  <Link to={`/property/${stay.id}`}>
                    <div
                      className="stay-photo"
                      style={{
                        backgroundImage: `url(${stay.image})`,
                      }}
                    >
                      <span className="property-type">
                        {stay.type}
                      </span>

                      <button
                        className="favorite-button"
                        onClick={(event) => event.preventDefault()}
                      >
                        <Heart size={19} />
                      </button>
                    </div>
                  </Link>

                  <div className="stay-details">

                    <div className="stay-title-row">
                      <div>
                        <Link to={`/property/${stay.id}`}>
                          <h3>{stay.name}</h3>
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
                        KSh {stay.price.toLocaleString()}
                      </strong>

                      <span>/ night</span>
                    </div>
                  </div>
                </article>
              ))}

            </div>
          </div>
        </section>

        {/* EXPERIENCES */}
        <section className="experiences" id="experiences">
          <div className="experience-heading">
            <div>
              <div className="section-label">
                BEYOND THE STAY
              </div>

              <h2>
                Experiences on
                <br />
                the <em>Kilifi coast</em>
              </h2>
            </div>

            <p>
              The ocean is just the beginning. Discover the
              adventures, flavours and traditions that make
              Kilifi unforgettable.
            </p>
          </div>

          <div className="experience-grid">
            {experiences.map((experience) => (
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
                  <h3>{experience.title}</h3>

                  <p>{experience.text}</p>

                  <a href="#experiences">
                    Discover
                    <ArrowRight size={16} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ABOUT */}
        <section className="about" id="about">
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
              Coastal Haven was created for people who want
              to experience the coast differently. Not rushed.
              Not generic. Just beautiful places, thoughtful
              hosts and the freedom to slow down.
            </p>

            <a href="#contact" className="about-button">
              Our story
              <ArrowRight size={17} />
            </a>
          </div>
        </section>
      </main>

      {/* WHATSAPP */}
      <button className="whatsapp">
        <MessageCircle size={23} />
      </button>

      {/* FOOTER */}
      <footer className="footer" id="contact">
        <div className="footer-main">

          <div className="footer-brand">
            <Link to="/" className="brand footer-logo">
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

            <p>
              Beautiful stays and unforgettable coastal
              experiences in Kilifi, Kenya.
            </p>
          </div>

          <div className="footer-column">
            <h4>Explore</h4>
            <a href="#stays">Stays</a>
            <a href="#experiences">Experiences</a>
            <a href="#about">Our story</a>
          </div>

          <div className="footer-column">
            <h4>Contact</h4>
            <a href="mailto:hello@coastalhaven.co.ke">
              hello@coastalhaven.co.ke
            </a>
            <a href="tel:+254700000000">
              +254 700 000 000
            </a>
            <span>Kilifi, Kenya</span>
          </div>

        </div>

        <div className="footer-bottom">
          <span>
            © 2026 Coastal Haven BnB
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