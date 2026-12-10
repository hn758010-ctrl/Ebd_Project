import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest, today } from "../api";
import TakenTimes from "./TakenTimes";

function BookingForm({ room }) {
  const navigate = useNavigate();
  const [date, setDate] = useState(today());
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [attendees, setAttendees] = useState(1);
  const [purpose, setPurpose] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/bookings", "POST", {
        roomId: room._id,
        date,
        startTime,
        endTime,
        attendees: Number(attendees),
        purpose,
      });
      navigate("/bookings", {
        state: { message: `Booked ${room.name} on ${date} from ${startTime} to ${endTime}.` },
      });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Book this room</h2>
      {error && <p className="error">{error}</p>}

      <label>
        Date
        <input type="date" value={date} min={today()} onChange={(e) => setDate(e.target.value)} required />
      </label>

      <TakenTimes roomId={room._id} date={date} />

      <div className="form-row">
        <label>
          Start time
          <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
        </label>
        <label>
          End time
          <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
        </label>
      </div>

      <label>
        Number of people (max {room.capacity})
        <input
          type="number"
          min="1"
          value={attendees}
          onChange={(e) => setAttendees(e.target.value)}
          required
        />
      </label>

      <label>
        Purpose
        <input
          placeholder="e.g. BINF 503 project meeting"
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
        />
      </label>

      <p className="muted">A booking can last at most 3 hours.</p>
      <button type="submit">Book</button>
    </form>
  );
}

export default BookingForm;
