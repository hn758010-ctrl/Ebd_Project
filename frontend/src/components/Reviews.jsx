import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import { useAuth } from "../context/AuthContext";

// "★★★☆☆" for a rating of 3
const stars = (rating) => "★".repeat(rating) + "☆".repeat(5 - rating);

function Reviews({ roomId }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [average, setAverage] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadReviews = () => {
    apiRequest(`/reviews/room/${roomId}`)
      .then((data) => {
        setReviews(data.reviews);
        setAverage(data.average);
      })
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    loadReviews();
  }, [roomId]);

  // The logged-in student's own review of this room, if they wrote one
  const myReview = reviews.find((r) => r.user && r.user._id === user._id);

  const startEditing = () => {
    setRating(myReview.rating);
    setComment(myReview.comment);
    setEditing(true);
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (editing) {
        await apiRequest(`/reviews/${myReview._id}`, "PUT", { rating: Number(rating), comment });
        setMessage("Your review was updated.");
      } else {
        await apiRequest("/reviews", "POST", { roomId, rating: Number(rating), comment });
        setMessage("Thank you for your review!");
      }
      setEditing(false);
      setRating(5);
      setComment("");
      loadReviews();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (review) => {
    if (!window.confirm("Delete this review?")) return;
    try {
      await apiRequest(`/reviews/${review._id}`, "DELETE");
      setMessage("The review was deleted.");
      setError("");
      setEditing(false);
      loadReviews();
    } catch (err) {
      setError(err.message);
    }
  };

  const showForm = user.role === "student" && (!myReview || editing);

  return (
    <div className="card">
      <h2>Reviews</h2>
      <p>
        {reviews.length === 0
          ? "No reviews yet."
          : `${stars(Math.round(average))} ${average} out of 5 (${reviews.length} review${reviews.length === 1 ? "" : "s"})`}
      </p>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      {showForm && (
        <form className="form" onSubmit={handleSubmit}>
          <h3>{editing ? "Edit your review" : "Review this room"}</h3>
          <p className="muted">You can review a room after you have booked it.</p>
          <label>
            Rating
            <select value={rating} onChange={(e) => setRating(e.target.value)}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {stars(n)} ({n})
                </option>
              ))}
            </select>
          </label>
          <label>
            Comment
            <textarea rows="3" value={comment} onChange={(e) => setComment(e.target.value)} />
          </label>
          <div className="actions">
            <button type="submit" className="btn-small">{editing ? "Save review" : "Post review"}</button>
            {editing && (
              <button type="button" className="btn-small btn-light" onClick={() => setEditing(false)}>
                Back
              </button>
            )}
          </div>
        </form>
      )}

      {reviews.map((review) => {
        const isMine = myReview && review._id === myReview._id;
        return (
          <div key={review._id} className="review">
            <p>
              <strong>{review.user ? review.user.name : "Deleted user"}</strong>{" "}
              <span className="stars">{stars(review.rating)}</span>
            </p>
            {review.comment && <p>{review.comment}</p>}
            <div className="actions">
              {isMine && !editing && (
                <button className="btn-small btn-light" onClick={startEditing}>Edit</button>
              )}
              {(isMine || user.role === "admin") && (
                <button className="btn-small btn-danger" onClick={() => handleDelete(review)}>Delete</button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Reviews;
