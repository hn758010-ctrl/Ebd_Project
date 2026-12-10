import { Link } from "react-router-dom";

function RoomCard({ room }) {
  return (
    <div className="card room-card">
      <div className="row-between">
        <h3>{room.name}</h3>
        <span className={room.isAvailable ? "badge badge-green" : "badge badge-grey"}>
          {room.isAvailable ? "Open" : "Closed"}
        </span>
      </div>
      <p>
        {room.building} · Floor {room.floor} · Up to {room.capacity} people
      </p>
      {room.equipment.length > 0 && <p className="muted">{room.equipment.join(", ")}</p>}
      <Link className="btn btn-small" to={`/rooms/${room._id}`}>
        View and book
      </Link>
    </div>
  );
}

export default RoomCard;
