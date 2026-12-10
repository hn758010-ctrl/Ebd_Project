import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <h2 id="project-name">StudySpot</h2>
      </Link>

      <div className="nav-links">
        {user ? (
          <>
            <Link to="/rooms">Rooms</Link>
            <Link to="/bookings">My bookings</Link>
            <Link to="/reports">My reports</Link>
            {user.role === "admin" && (
              <>
                <Link to="/admin/rooms">Manage rooms</Link>
                <Link to="/admin/reports">All reports</Link>
              </>
            )}
            <span className="nav-user">{user.name}</span>
            <button className="btn-small btn-light" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
