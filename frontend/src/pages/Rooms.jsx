import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import RoomCard from "../components/RoomCard";

function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [building, setBuilding] = useState("");
  const [groupSize, setGroupSize] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Load the list of buildings once, for the filter
  useEffect(() => {
    apiRequest("/rooms/buildings")
      .then(setBuildings)
      .catch((err) => setError(err.message));
  }, []);

  // Load the rooms again every time a filter changes
  useEffect(() => {
    const params = new URLSearchParams();
    if (building) params.append("building", building);
    if (groupSize) params.append("groupSize", groupSize);

    setLoading(true);
    apiRequest(`/rooms?${params.toString()}`)
      .then((data) => {
        setRooms(data);
        setError("");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [building, groupSize]);

  return (
    <div>
      <h1>Study rooms</h1>

      <div className="card filters">
        <label>
          Building
          <select value={building} onChange={(e) => setBuilding(e.target.value)}>
            <option value="">All buildings</option>
            {buildings.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </label>
        <label>
          Group size
          <input
            type="number"
            min="1"
            placeholder="Any"
            value={groupSize}
            onChange={(e) => setGroupSize(e.target.value)}
          />
        </label>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading rooms...</p>}
      {!loading && rooms.length === 0 && <p>No rooms match these filters.</p>}

      <div className="grid">
        {rooms.map((room) => (
          <RoomCard key={room._id} room={room} />
        ))}
      </div>
    </div>
  );
}

export default Rooms;
