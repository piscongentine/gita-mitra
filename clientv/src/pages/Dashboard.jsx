import { ArrowRight, BookOpen, Flower2, Heart, LibraryBig, UserRound } from "lucide-react";
import Logo from "../components/Logo";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const [bookmarkCount, setBookmarkCount] = useState(0);

  useEffect(() => {
    const updateBookmarks = () => {
      const bookmarks = JSON.parse(
        localStorage.getItem("gitaBookmarks") || "[]"
      );

      setBookmarkCount(bookmarks.length);
    };

    updateBookmarks();

    window.addEventListener("storage", updateBookmarks);

    return () => {
      window.removeEventListener("storage", updateBookmarks);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <div className="dashboard">

      {/* ================= NAVBAR ================= */}

      <nav className="dashboard-nav">

        <Link
          to="/"
          className="dashboard-logo"
        >
          <Logo />
          GitaMitra
        </Link>

        <div className="dashboard-nav-links">

          <Link to="/">
            Home
          </Link>

          <Link to="/chapters">
            Chapters
          </Link>

          <Link to="/bookmarks">
            <Heart className="ic" /> Bookmarks
          </Link>

          <button onClick={handleLogout}>
            Logout
          </button>

        </div>

      </nav>


      {/* ================= MAIN ================= */}

      <main className="dashboard-content">

        {/* ================= WELCOME ================= */}

        <section className="dashboard-welcome">

          <div>

            <p className="dashboard-small-title">
              <Flower2 className="ic" /> YOUR SPIRITUAL JOURNEY
            </p>

            <h1>
              Namaste,{" "}
              {user?.name || "Seeker"}
            </h1>

            <p>
              Welcome back to GitaMitra.
              Continue exploring the timeless
              wisdom of the Bhagavad Gita.
            </p>

          </div>

          <div className="dashboard-om">
            <Logo size={72} />
          </div>

        </section>


        {/* ================= STATS ================= */}

        <section className="dashboard-stats">

          {/* Chapters */}

          <div className="dashboard-stat-card">

            <div className="dashboard-stat-icon">
              <LibraryBig className="ic" />
            </div>

            <div>
              <h2>18</h2>
              <p>Chapters</p>
            </div>

          </div>


          {/* Shlokas */}

          <div className="dashboard-stat-card">

            <div className="dashboard-stat-icon">
              <BookOpen className="ic" />
            </div>

            <div>
              <h2>701</h2>
              <p>Shlokas</p>
            </div>

          </div>


          {/* Bookmarks */}

          <div className="dashboard-stat-card">

            <div className="dashboard-stat-icon">
              <Heart className="ic" />
            </div>

            <div>
              <h2>{bookmarkCount}</h2>
              <p>Bookmarks</p>
            </div>

          </div>

        </section>


        {/* ================= CONTINUE READING ================= */}

        <section className="continue-section">

          <div className="continue-content">

            <p className="dashboard-section-label">
              CONTINUE YOUR JOURNEY
            </p>

            <h2>
              Explore the Bhagavad Gita
            </h2>

            <p>
              Read all 18 chapters, explore sacred
              shlokas and discover their meanings,
              translations and explanations.
            </p>

            <Link
              to="/chapters"
              className="dashboard-primary-button"
            >
              <BookOpen className="ic" /> Explore Chapters <ArrowRight className="ic" />
            </Link>

          </div>

          <img className="continue-art" src="/art/manuscript.webp" alt="An open manuscript beside a lit lamp" width="1344" height="756" />

        </section>


        {/* ================= QUICK ACTIONS ================= */}

        <section className="quick-section">

          <div className="dashboard-section-heading">

            <div>

              <p className="dashboard-section-label">
                QUICK ACTIONS
              </p>

              <h2>
                What would you like to do?
              </h2>

            </div>

          </div>


          <div className="quick-grid">


            {/* ================= BROWSE CHAPTERS ================= */}

            <Link
              to="/chapters"
              className="quick-card"
            >

              <span className="quick-icon">
                <LibraryBig className="ic" />
              </span>

              <h3>
                Browse Chapters
              </h3>

              <p>
                Explore all 18 chapters of
                Bhagavad Gita.
              </p>

              <span className="quick-arrow">
                <ArrowRight className="ic" />
              </span>

            </Link>


            {/* ================= MY BOOKMARKS ================= */}

            <Link
              to="/bookmarks"
              className="quick-card"
            >

              <span className="quick-icon">
                <Heart className="ic" />
              </span>

              <h3>
                My Bookmarks
              </h3>

              <p>
                Revisit the shlokas that
                inspired you.
              </p>

              <span className="quick-arrow">
                <ArrowRight className="ic" />
              </span>

            </Link>


            {/* ================= START READING ================= */}

            <Link
              to="/chapters/2"
              className="quick-card"
            >

              <span className="quick-icon">
                <Flower2 className="ic" />
              </span>

              <h3>
                Start Reading
              </h3>

              <p>
                Begin with Chapter 2 and
                discover Krishna's teachings.
              </p>

              <span className="quick-arrow">
                <ArrowRight className="ic" />
              </span>

            </Link>


            {/* ================= MY PROFILE ================= */}

            <div
              className="quick-card"
              onClick={() => navigate("/profile")}
              style={{ cursor: "pointer" }}
            >

              <span className="quick-icon">
                <UserRound className="ic" />
              </span>

              <h3>
                My Profile
              </h3>

              <p>
                View your account and
                Gita journey.
              </p>

              <span className="quick-arrow">
                <ArrowRight className="ic" />
              </span>

            </div>


          </div>

        </section>


        {/* ================= DAILY WISDOM ================= */}

        <section className="daily-wisdom">

          <div className="daily-symbol">
            <Logo size={72} />
          </div>

          <div>

            <p className="dashboard-section-label">
              DAILY WISDOM
            </p>

            <h2 lang="sa">
              कर्मण्येवाधिकारस्ते मा फलेषु कदाचन
            </h2>

            <p className="daily-translation">
              You have the right to perform your
              duties, but not to the fruits of your
              actions.
            </p>

            <span>
              Bhagavad Gita · Chapter 2, Verse 47
            </span>

          </div>

        </section>

      </main>


      {/* ================= FOOTER ================= */}

      <footer className="dashboard-footer">

        <h3>
          <Logo size={30} /> GitaMitra
        </h3>

        <p>
          Discover wisdom. Find peace. Live with purpose.
        </p>

        <p>
          © 2026 GitaMitra
        </p>

      </footer>

    </div>
  );
}

export default Dashboard;
