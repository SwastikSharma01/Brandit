import { useState } from "react";
import { submitReview } from "../api/member3Api";
import { getErrorMessage } from "../../member1/api/client";

export default function ReviewForm({ creatorUserId, onSubmitted }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 5) return setError("Comment must be at least 5 characters");
    setSaving(true);
    setError("");
    try {
      await submitReview(creatorUserId, rating, comment.trim());
      setComment("");
      onSubmitted();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="m3-form" onSubmit={handleSubmit}>
      <h3>Write a review</h3>
      {error && <div className="m3-error">{error}</div>}
      <label>
        Rating
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>{n} – {"★".repeat(n)}</option>
          ))}
        </select>
      </label>
      <label>
        Comment
        <textarea rows={3} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} />
      </label>
      <button className="m3-btn m3-btn-primary" disabled={saving}>{saving ? "Submitting…" : "Submit review"}</button>
    </form>
  );
}
