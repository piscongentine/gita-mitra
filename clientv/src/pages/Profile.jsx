import { ArrowRight, BookOpen, Flower2, Heart, LibraryBig, UserRound } from "lucide-react";
import Logo from "../components/Logo";
import { Link, useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const bookmarks = JSON.parse(
    localStorage.getItem("gitaBookmarks") || "[]"
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <div className="profile-page">

      {/* ================= NAVBAR ================= */}
      <nav className="profile-nav">

        <Link to="/" className="profile-logo">
          <Logo />
          GitaMitra
        </Link>

        <div className="profile-nav-links">
          <Link to="/">Home</Link>
          <Link to="/chapters">Chapters</Link>
          <Link to="/dashboard">Dashboard</Link>
        </div>

      </nav>


      {/* ================= PROFILE HEADER ================= */}
      <main className="profile-container">

        <section className="profile-header">

          <div className="profile-avatar">
            {user?.name
              ? user.name.charAt(0).toUpperCase()
              : "S"}
          </div>

          <div>
            <p className="profile-label">
              MY PROFILE
            </p>

            <h1>
              {user?.name || "Seeker"}
            </h1>

            <p>
              Your personal space in the GitaMitra journey.
            </p>
          </div>

        </section>


        {/* ================= ACCOUNT INFO ================= */}
        <section className="profile-card">

          <div className="profile-card-title">
            <span><UserRound className="ic" /></span>
            <h2>Account Information</h2>
          </div>

          <div className="profile-info">

            <div className="profile-info-item">
              <span>Name</span>
              <strong>
                {user?.name || "Not available"}
              </strong>
            </div>

            <div className="profile-info-item">
              <span>Email</span>
              <strong>
                {user?.email || "Not available"}
              </strong>
            </div>

          </div>

        </section>


        {/* ================= JOURNEY STATS ================= */}
        <section className="profile-card">

          <div className="profile-card-title">
            <span><Flower2 className="ic" /></span>
            <h2>My Gita Journey</h2>
          </div>

          <div className="profile-stats">

            <div className="profile-stat">
              <span><LibraryBig className="ic" /></span>
              <h3>18</h3>
              <p>Chapters</p>
            </div>

            <div className="profile-stat">
              <span><BookOpen className="ic" /></span>
              <h3>701</h3>
              <p>Shlokas</p>
            </div>

            <div className="profile-stat">
              <span><Heart className="ic" /></span>
              <h3>{bookmarks.length}</h3>
              <p>Bookmarks</p>
            </div>

          </div>

        </section>


        {/* ================= ACTIONS ================= */}
        <section className="profile-actions">

          <Link
            to="/bookmarks"
            className="profile-action-card"
          >
            <span><Heart className="ic" /></span>

            <div>
              <h3>My Bookmarks</h3>
              <p>
                Revisit your favorite shlokas.
              </p>
            </div>

            <strong><ArrowRight className="ic" /></strong>
          </Link>


          <Link
            to="/chapters"
            className="profile-action-card"
          >
            <span><LibraryBig className="ic" /></span>

            <div>
              <h3>Explore Chapters</h3>
              <p>
                Continue exploring the Bhagavad Gita.
              </p>
            </div>

            <strong><ArrowRight className="ic" /></strong>
          </Link>

        </section>


        {/* ================= LOGOUT ================= */}
        <button
          className="profile-logout"
          onClick={handleLogout}
        >
          Logout
        </button>

      </main>


      {/* ================= FOOTER ================= */}
      <footer className="profile-footer">

        <h3><Logo size={30} /> GitaMitra</h3>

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

export default Profile;
