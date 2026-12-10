import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiRequest } from "../api";
import BookingForm from "../components/BookingForm";
import ReportForm from "../components/ReportForm";
import Reviews from "../components/Reviews";

function RoomDetails() {
  const { id } = useParams();
  const [room, setRoom] = useState(null);
  const [error, setError] = useState("");
  const [showReport, setShowReport] = useState(false);

  useEffect(() => {
    apiRequest(`/rooms/${id}`)
      .then(setRoom)
      .catch((err) => setError(err.message));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!room) return <p>Loading room...</p>;

  return (
    <div>
      <Link to="/rooms">← All rooms</Link>
      <div className="row-between">
        <h1>{room.name}</h1>
        <span className={room.isAvailable ? "badge badge-green" : "badge badge-grey"}>
          {room.isAvailable ? "Open" : "Closed"}
        </span>
      </div>

      <div className="card">
        <p><strong>Building:</strong> {room.building}</p>
        <p><strong>Floor:</strong> {room.floor}</p>
        <p><strong>Capacity:</strong> {room.capacity} people</p>
        <p><strong>Equipment:</strong> {room.equipment.length > 0 ? room.equipment.join(", ") : "None listed"}</p>
        {room.description && <p>{room.description}</p>}

        <button className="btn-small btn-light" onClick={() => setShowReport(!showReport)}>
          {showReport ? "Close report form" : "Report a problem"}
        </button>
      </div>

      {showReport && <ReportForm room={room} />}

      <div className="two-columns">
        {room.isAvailable ? (
          <BookingForm room={room} />
        ) : (
          <div className="card">
            <h2>Book this room</h2>
            <p>This room is closed for booking at the moment.</p>
          </div>
        )}
        <Reviews roomId={room._id} />
      </div>
    </div>
  );
}

export default RoomDetails;
