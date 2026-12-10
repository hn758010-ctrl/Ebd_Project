import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { apiRequest, hasStarted } from "../api";
import EditBookingForm from "../components/EditBookingForm";

function MyBookings() {
  const location = useLocation();
  const [bookings, setBookings] = useState([]);
  const [editingId, setEditingId] = useState(null);
  // A message passed from the booking form, e.g. "Booked B2.104 on ..."
  const [message, setMessage] = useState(location.state?.message || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadBookings = () => {
    apiRequest("/bookings/mine")
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleSaved = (text) => {
    setEditingId(null);
    setMessage(text);
    setError("");
    loadBookings();
  };

  const handleCancelBooking = async (booking) => {
    if (!window.confirm(`Cancel your booking of ${booking.room.name} on ${booking.date}?`)) return;
    try {
      await apiRequest(`/bookings/${booking._id}`, "DELETE");
      setMessage(`Your booking of ${booking.room.name} on ${booking.date} was cancelled.`);
      setError("");
      loadBookings();
    } catch (err) {
      setError(err.message);
    }
  };

  const upcoming = bookings.filter((b) => !hasStarted(b.date, b.startTime));
  const past = bookings.filter((b) => hasStarted(b.date, b.startTime)).reverse();

  return (
    <div>
      <h1>My bookings</h1>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      {loading && <p>Loading bookings...</p>}

      <h2>Upcoming</h2>
      {!loading && upcoming.length === 0 && (
        <p>
          No upcoming bookings. <Link to="/rooms">Book a room</Link>
        </p>
      )}
      {upcoming.map((booking) => (
        <div key={booking._id} className="card">
          <h3>{booking.room.name}</h3>
          <p>
            {booking.date} · {booking.startTime}–{booking.endTime} · {booking.attendees} people
          </p>
          <p className="muted">
            {booking.room.building}, floor {booking.room.floor}
            {booking.purpose && ` · ${booking.purpose}`}
          </p>

          {editingId === booking._id ? (
            <EditBookingForm booking={booking} onSaved={handleSaved} onCancel={() => setEditingId(null)} />
          ) : (
            <div className="actions">
              <button className="btn-small" onClick={() => setEditingId(booking._id)}>
                Reschedule
              </button>
              <button className="btn-small btn-danger" onClick={() => handleCancelBooking(booking)}>
                Cancel booking
              </button>
            </div>
          )}
        </div>
      ))}

      <h2>Past</h2>
      {!loading && past.length === 0 && <p>No past bookings yet.</p>}
      {past.map((booking) => (
        <div key={booking._id} className="card past">
          <h3>
            <Link to={`/rooms/${booking.room._id}`}>{booking.room.name}</Link>
          </h3>
          <p>
            {booking.date} · {booking.startTime}–{booking.endTime} · {booking.attendees} people
          </p>
        </div>
      ))}
    </div>
  );
}

export default MyBookings;
