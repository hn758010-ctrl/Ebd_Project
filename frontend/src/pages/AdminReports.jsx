import { useEffect, useState } from "react";
import { apiRequest } from "../api";

function AdminReports() {
  const [issues, setIssues] = useState([]);
  const [notes, setNotes] = useState({}); // the note typed for each report, by id
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadIssues = () => {
    apiRequest("/issues")
      .then(setIssues)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadIssues();
  }, []);

  const handleResolve = async (e, issue) => {
    e.preventDefault();
    try {
      await apiRequest(`/issues/${issue._id}/resolve`, "PUT", { adminNote: notes[issue._id] || "" });
      setMessage(`The report about ${issue.room ? issue.room.name : "the room"} is resolved.`);
      setError("");
      loadIssues();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>All reports</h1>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      {loading && <p>Loading reports...</p>}
      {!loading && issues.length === 0 && <p>No problems have been reported.</p>}

      {issues.map((issue) => (
        <div key={issue._id} className="card">
          <div className="row-between">
            <h3>
              {issue.room ? `${issue.room.name} (${issue.room.building})` : "Deleted room"} · {issue.category}
            </h3>
            <span className={issue.status === "open" ? "badge badge-orange" : "badge badge-green"}>
              {issue.status === "open" ? "Open" : "Resolved"}
            </span>
          </div>
          <p>{issue.description}</p>
          <p className="muted">
            Reported by {issue.user ? `${issue.user.name} (${issue.user.email})` : "a deleted user"} on{" "}
            {new Date(issue.createdAt).toLocaleDateString()}
          </p>

          {issue.status === "open" ? (
            <form className="form" onSubmit={(e) => handleResolve(e, issue)}>
              <label>
                Note to the student
                <input
                  value={notes[issue._id] || ""}
                  onChange={(e) => setNotes({ ...notes, [issue._id]: e.target.value })}
                  placeholder="e.g. The projector was replaced"
                />
              </label>
              <button type="submit" className="btn-small">Mark as resolved</button>
            </form>
          ) : (
            issue.adminNote && (
              <p className="note">
                <strong>Your note:</strong> {issue.adminNote}
              </p>
            )
          )}
        </div>
      ))}
    </div>
  );
}

export default AdminReports;
