import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import RoomForm from "../components/RoomForm";

function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [editingRoom, setEditingRoom] = useState(null); // the room being edited, or null
  const [formKey, setFormKey] = useState(0); // changing it empties the "Add a room" form
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadRooms = () => {
    apiRequest("/rooms")
      .then(setRooms)
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const showResult = (text) => {
    setMessage(text);
    setError("");
    loadRooms();
  };

  const handleAdd = async (data) => {
    try {
      await apiRequest("/rooms", "POST", data);
      setFormKey(formKey + 1);
      showResult(`Room ${data.name} was added.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = async (data) => {
    try {
      await apiRequest(`/rooms/${editingRoom._id}`, "PUT", data);
      setEditingRoom(null);
      showResult(`Room ${data.name} was updated.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggle = async (room) => {
    try {
      await apiRequest(`/rooms/${room._id}`, "PUT", { isAvailable: !room.isAvailable });
      showResult(`Room ${room.name} is now ${room.isAvailable ? "closed" : "open"} for booking.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (room) => {
    const sure = window.confirm(
      `Delete ${room.name}? Its bookings, reports and reviews will be deleted too.`
    );
    if (!sure) return;
    try {
      await apiRequest(`/rooms/${room._id}`, "DELETE");
      showResult(`Room ${room.name} was deleted.`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>Manage rooms</h1>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      {editingRoom ? (
        <RoomForm key={editingRoom._id} room={editingRoom} onSubmit={handleEdit} onCancel={() => setEditingRoom(null)} />
      ) : (
        <RoomForm key={formKey} onSubmit={handleAdd} />
      )}

      <h2>All rooms ({rooms.length})</h2>
      {rooms.length === 0 && <p>No rooms yet. Add the first one above.</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Building</th>
              <th>Floor</th>
              <th>Capacity</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((room) => (
              <tr key={room._id}>
                <td>{room.name}</td>
                <td>{room.building}</td>
                <td>{room.floor}</td>
                <td>{room.capacity}</td>
                <td>
                  <span className={room.isAvailable ? "badge badge-green" : "badge badge-grey"}>
                    {room.isAvailable ? "Open" : "Closed"}
                  </span>
                </td>
                <td className="actions">
                  <button className="btn-small btn-light" onClick={() => setEditingRoom(room)}>Edit</button>
                  <button className="btn-small btn-light" onClick={() => handleToggle(room)}>
                    {room.isAvailable ? "Close" : "Open"}
                  </button>
                  <button className="btn-small btn-danger" onClick={() => handleDelete(room)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminRooms;
