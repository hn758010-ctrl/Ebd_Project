import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { apiRequest } from "../api";

function MyReports() {
  const location = useLocation();
  const [issues, setIssues] = useState([]);
  const [message, setMessage] = useState(location.state?.message || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadIssues = () => {
    apiRequest("/issues/mine")
      .then(setIssues)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadIssues();
  }, []);

  const handleWithdraw = async (issue) => {
    if (!window.confirm("Withdraw this report?")) return;
    try {
      await apiRequest(`/issues/${issue._id}`, "DELETE");
      setMessage("Your report was withdrawn.");
      setError("");
      loadIssues();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>My reports</h1>
      <p className="muted">To report a problem, open a room from the rooms list and choose "Report a problem".</p>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}
      {loading && <p>Loading reports...</p>}
      {!loading && issues.length === 0 && (
        <p>
          You have not reported any problems. <Link to="/rooms">Go to rooms</Link>
        </p>
      )}

      {issues.map((issue) => (
        <div key={issue._id} className="card">
          <div className="row-between">
            <h3>
              {issue.room ? issue.room.name : "Deleted room"} · {issue.category}
            </h3>
            <span className={issue.status === "open" ? "badge badge-orange" : "badge badge-green"}>
              {issue.status === "open" ? "Open" : "Resolved"}
            </span>
          </div>
          <p>{issue.description}</p>
          <p className="muted">Reported on {new Date(issue.createdAt).toLocaleDateString()}</p>
          {issue.status === "resolved" && issue.adminNote && (
            <p className="note">
              <strong>Admin's note:</strong> {issue.adminNote}
            </p>
          )}
          {issue.status === "open" && (
            <button className="btn-small btn-danger" onClick={() => handleWithdraw(issue)}>
              Withdraw
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default MyReports;
