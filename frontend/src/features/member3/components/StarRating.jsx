// Shows a rating like ★★★★☆ 4.0 (3). Shows "No reviews yet" when there are none.
export default function StarRating({ average, count }) {
  if (!count) return <span className="m3-muted">No reviews yet</span>;
  const full = Math.round(average);
  return (
    <span className="m3-stars" title={`${average} out of 5`}>
      {"★".repeat(full)}
      {"☆".repeat(5 - full)} {average.toFixed(1)} <span className="m3-muted">({count})</span>
    </span>
  );
}
