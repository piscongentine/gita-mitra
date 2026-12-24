import Art from "../components/Art";
import { ArrowRight, BookOpen, Flower2, Heart, Leaf, LibraryBig, Lightbulb, Search, Sparkles, Star, Sunrise } from "lucide-react";
import Logo from "../components/Logo";
import { Link } from "react-router-dom";
import TodayVerse from "../components/TodayVerse";
import HeartVerse from "../components/HeartVerse";

function Home() {
  const token = localStorage.getItem("token");

  return (
    <div className="home-page">

      {/* ================= NAVBAR ================= */}
      <nav className="home-nav">

        <Link to="/" className="logo">
          <Logo />
          <span>GitaMitra</span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/chapters">Chapters</Link>

          {token ? (
            <Link to="/dashboard">Dashboard</Link>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>

      </nav>


      {/* ================= HERO ================= */}
      <section className="hero-section">

        <div className="rays" aria-hidden="true" />

        <div className="hero-content">

          <p className="hero-small">
            Shrimad Bhagavad Gita
          </p>

          <h1>
            Still the mind.
            <em>Find your dharma.</em>
          </h1>

          <p className="hero-description">
            Explore the sacred teachings of the Bhagavad Gita,
            read powerful shlokas, understand their meanings,
            and bring ancient wisdom into your everyday life.
          </p>

          <div className="hero-buttons">

            <Link
              to="/chapters"
              className="primary-button"
            >
              <BookOpen className="ic" /> Explore Gita
            </Link>

            {!token && (
              <Link
                to="/register"
                className="secondary-button"
              >
                <Flower2 className="ic" /> Start Your Journey
              </Link>
            )}

          </div>

        </div>


        {/* Krishna and Arjuna in a temple arch */}
        <div className="arch arch-hero">
          <div className="arch-window">
            <img
              src="/art/kurukshetra.webp"
              alt="Krishna drives Arjuna's chariot onto the field of Kurukshetra at dawn"
              width="1344"
              height="756"
            />
          </div>
        </div>

      </section>


      {/* ================= STATS ================= */}
      <section className="stats-section">

        <div className="stats-grid">

          <div className="stat-card">
            <span className="stat-icon"><LibraryBig className="ic" /></span>

            <h3>18</h3>

            <p>Chapters</p>
          </div>


          <div className="stat-card">
            <span className="stat-icon"><Sparkles className="ic" /></span>

            <h3>701</h3>

            <p>Shlokas</p>
          </div>


          <div className="stat-card">
            <span className="stat-icon"><Leaf className="ic" /></span>

            <h3>∞</h3>

            <p>Wisdom for Life</p>
          </div>

        </div>

      </section>


      <TodayVerse />
      <HeartVerse />


{/* ================= ABOUT GITA ================= */}
      <section className="about-section">

        <div className="about-container">

          <div className="about-content">

            <span className="about-label">
              ABOUT THE GITA
            </span>

            <h2>
              A timeless guide
              <br />
              to life
            </h2>

            <h3>
              The Bhagavad Gita
            </h3>

            <p>
              The Bhagavad Gita is a timeless spiritual dialogue
              between Lord Krishna and Arjuna on the battlefield
              of Kurukshetra.
            </p>

            <p>
              Through its teachings, we learn about duty,
              self-knowledge, devotion, discipline and the path
              towards inner peace.
            </p>

            <p>
              GitaMitra brings these teachings together in a
              simple digital experience so that anyone can
              explore the wisdom of the Gita.
            </p>

            <Link
              to="/chapters"
              className="primary-button"
            >
              Explore 18 Chapters <ArrowRight className="ic" />
            </Link>

          </div>


          <div className="about-visual">

            <div className="about-visual-content">
              <Logo size={300} />
            </div>

          </div>

        </div>

      </section>


      {/* ================= VISHWAROOP ================= */}
      <section className="vishwa">
        <div className="murti">
          <div>
            <img
              src="/art/krishna.webp"
              alt="Krishna in his fierce form, holding the Sudarshana chakra"
              loading="lazy"
              width="440"
              height="701"
            />
          </div>
        </div>
        <div>
          <span className="kicker">Chapter 11 · Vishwaroop Darshan</span>
          <h2>The vision of the universal form</h2>
          <p className="verse-line" lang="sa">कालोऽस्मि लोकक्षयकृत्प्रवृद्धो</p>
          <p>
            "I am Time, the mighty destroyer of worlds." Arjuna asks to see Krishna as he
            truly is, and is given the eyes to behold it.
          </p>
          <Link to="/chapters/11" className="primary-button">
            Read chapter 11 <ArrowRight className="ic" />
          </Link>
        </div>
      </section>


      <section className="dawn-block">
        <Art
          name="counsel"
          alt="Arjuna bows his head in sorrow as Krishna turns to counsel him"
          caption="In the middle of the battlefield, the teaching begins."
        />
      </section>

      {/* ================= WISDOM SECTION ================= */}
      <section className="wisdom-section">

        <h2>
          Wisdom for Every Journey
        </h2>

        <p>
          Discover teachings that can help you find clarity,
          courage and peace in everyday life.
        </p>


        <div className="wisdom-grid">

          <div className="wisdom-card">

            <span><Sunrise className="ic" /></span>

            <h3>
              Find Inner Peace
            </h3>

            <p>
              Learn how to calm the mind and develop
              inner balance through the wisdom of Krishna.
            </p>

          </div>


          <div className="wisdom-card">

            <span><Lightbulb className="ic" /></span>

            <h3>
              Gain Clarity
            </h3>

            <p>
              Understand timeless teachings about
              life, responsibility and decision making.
            </p>

          </div>


          <div className="wisdom-card">

            <span><Heart className="ic" /></span>

            <h3>
              Practice Devotion
            </h3>

            <p>
              Explore the path of devotion and develop
              a deeper connection with the divine.
            </p>

          </div>

        </div>

      </section>


      {/* ================= FEATURES ================= */}
      <section className="features-section">

        <h2>
          Your Digital Gita Companion
        </h2>

        <p className="section-subtitle">
          Everything you need to explore and understand
          the teachings of Bhagavad Gita.
        </p>


        <div className="feature-grid">

          <div className="feature-card">

            <span><BookOpen className="ic" /></span>

            <h3>
              Read Shlokas
            </h3>

            <p>
              Explore all 18 chapters and 701 sacred
              verses of the Bhagavad Gita.
            </p>

          </div>


          <div className="feature-card">

            <span><Search className="ic" /></span>

            <h3>
              Understand Meaning
            </h3>

            <p>
              Read Hindi and English meanings along
              with simple explanations.
            </p>

          </div>


          <div className="feature-card">

            <span><Star className="ic" /></span>

            <h3>
              Save Favorites
            </h3>

            <p>
              Bookmark the shlokas that inspire you
              and revisit them whenever you want.
            </p>

          </div>

        </div>

      </section>


      {/* ================= QUOTE ================= */}
      <section className="quote-section">

        <div className="quote-card">

          <div className="quote-symbol">
            <Logo size={72} />
          </div>

          <h2>
            "You have a right to perform your
            prescribed duties, but you are not
            entitled to the fruits of your actions."
          </h2>

          <p>
            — Bhagavad Gita · Chapter 2, Verse 47
          </p>

        </div>

      </section>


      {/* ================= CTA ================= */}
      <section className="features-section">

        <h2>
          Begin Your Journey Within
        </h2>

        <p className="section-subtitle">
          Take a moment to explore the wisdom of the
          Bhagavad Gita and discover something meaningful
          for your journey.
        </p>

        <Link
          to="/chapters"
          className="primary-button"
        >
          <LibraryBig className="ic" /> Explore All Chapters
        </Link>

      </section>


      {/* ================= FOOTER ================= */}
      <footer className="home-footer">

        <h3>
          <Logo size={30} /> GitaMitra
        </h3>

        <p>
          A digital companion for exploring the
          wisdom of Bhagavad Gita.
        </p>

        <p>
          © 2026 GitaMitra. Built with devotion
        </p>

      </footer>

    </div>
  );
}

export default Home;