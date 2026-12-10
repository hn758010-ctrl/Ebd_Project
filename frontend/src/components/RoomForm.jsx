import { useState } from "react";

// The form to add a room, or to edit one when "room" is given
function RoomForm({ room, onSubmit, onCancel }) {
  const [name, setName] = useState(room ? room.name : "");
  const [building, setBuilding] = useState(room ? room.building : "");
  const [floor, setFloor] = useState(room ? room.floor : "");
  const [capacity, setCapacity] = useState(room ? room.capacity : "");
  const [equipment, setEquipment] = useState(room ? room.equipment.join(", ") : "");
  const [description, setDescription] = useState(room ? room.description : "");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      name,
      building,
      floor: Number(floor),
      capacity: Number(capacity),
      equipment, // "Whiteboard, Screen" - the back end splits it into a list
      description,
    });
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>{room ? `Edit ${room.name}` : "Add a room"}</h2>
      <div className="form-row">
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. B2.104" required />
        </label>
        <label>
          Building
          <input value={building} onChange={(e) => setBuilding(e.target.value)} placeholder="e.g. Building B" required />
        </label>
      </div>
      <div className="form-row">
        <label>
          Floor
          <input type="number" value={floor} onChange={(e) => setFloor(e.target.value)} required />
        </label>
        <label>
          Capacity
          <input type="number" min="1" value={capacity} onChange={(e) => setCapacity(e.target.value)} required />
        </label>
      </div>
      <label>
        Equipment (separated by commas)
        <input value={equipment} onChange={(e) => setEquipment(e.target.value)} placeholder="e.g. Whiteboard, Screen" />
      </label>
      <label>
        Description
        <textarea rows="2" value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      <div className="actions">
        <button type="submit">{room ? "Save changes" : "Add room"}</button>
        {onCancel && (
          <button type="button" className="btn-light" onClick={onCancel}>
            Back
          </button>
        )}
      </div>
    </form>
  );
}

export default RoomForm;
