import { useEffect, useState } from "react";
import { apiRequest } from "../api";

// Shows the times already booked in a room on one day.
// ignoreId hides one booking (the one being rescheduled).
function TakenTimes({ roomId, date, ignoreId }) {
  const [taken, setTaken] = useState([]);

  useEffect(() => {
    if (!date) return;
    apiRequest(`/bookings/room/${roomId}?date=${date}`)
      .then(setTaken)
      .catch(() => setTaken([]));
  }, [roomId, date]);

  const shown = taken.filter((slot) => slot._id !== ignoreId);

  return (
    <div className="taken">
      <strong>Already booked on {date}:</strong>{" "}
      {shown.length === 0
        ? "nothing, the whole day is free."
        : shown.map((slot) => `${slot.startTime}–${slot.endTime}`).join(", ")}
    </div>
  );
}

export default TakenTimes;
