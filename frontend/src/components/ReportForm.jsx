import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api";

const CATEGORIES = ["Equipment", "Cleanliness", "Furniture", "Air conditioning", "Other"];

function ReportForm({ room }) {
  const navigate = useNavigate();
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/issues", "POST", { roomId: room._id, category, description });
      navigate("/reports", { state: { message: `Your report about ${room.name} was sent.` } });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Report a problem in {room.name}</h2>
      {error && <p className="error">{error}</p>}
      <label>
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        What is wrong?
        <textarea
          rows="3"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. The projector does not turn on"
          required
        />
      </label>
      <button type="submit">Send report</button>
    </form>
  );
}

export default ReportForm;
