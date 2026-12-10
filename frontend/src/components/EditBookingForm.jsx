import { useState } from "react";
import { apiRequest, today } from "../api";
import TakenTimes from "./TakenTimes";

// Reschedule one booking: new date, times or number of people
function EditBookingForm({ booking, onSaved, onCancel }) {
  const [date, setDate] = useState(booking.date);
  const [startTime, setStartTime] = useState(booking.startTime);
  const [endTime, setEndTime] = useState(booking.endTime);
  const [attendees, setAttendees] = useState(booking.attendees);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await apiRequest(`/bookings/${booking._id}`, "PUT", {
        date,
        startTime,
        endTime,
        attendees: Number(attendees),
      });
      onSaved(`Your booking of ${booking.room.name} is now on ${date} from ${startTime} to ${endTime}.`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="form edit-form" onSubmit={handleSubmit}>
      {error && <p className="error">{error}</p>}

      <label>
        New date
        <input type="date" value={date} min={today()} onChange={(e) => setDate(e.target.value)} required />
      </label>

      <TakenTimes roomId={booking.room._id} date={date} ignoreId={booking._id} />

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
        Number of people (max {booking.room.capacity})
        <input type="number" min="1" value={attendees} onChange={(e) => setAttendees(e.target.value)} required />
      </label>

      <div className="actions">
        <button type="submit">Save changes</button>
        <button type="button" className="btn-light" onClick={onCancel}>
          Back
        </button>
      </div>
    </form>
  );
}

export default EditBookingForm;
