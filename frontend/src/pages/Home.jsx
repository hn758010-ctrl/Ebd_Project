import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Home() {
  const { user } = useAuth();

  return (
    <section className="hero">
      {user ? (
        <>
          <h1>Welcome, {user.name}!</h1>
          <p>Find a free study room, book it, and manage your bookings and reports.</p>
          <div className="hero-links">
            <Link className="btn" to="/rooms">Browse rooms</Link>
            <Link className="btn btn-light" to="/bookings">My bookings</Link>
            <Link className="btn btn-light" to="/reports">My reports</Link>
          </div>
        </>
      ) : (
        <>
          <h1>Book a study room in a few clicks</h1>
          <p>
            See every room with its size, equipment and reviews, see which times are taken,
            and book a free slot. No more walking from building to building.
          </p>
          <div className="hero-links">
            <Link className="btn" to="/register">Get started</Link>
            <Link className="btn btn-light" to="/login">Log in</Link>
          </div>
        </>
      )}
    </section>
  );
}

export default Home;
