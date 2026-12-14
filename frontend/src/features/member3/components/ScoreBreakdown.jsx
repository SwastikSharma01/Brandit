const LABELS = {
  niche: "Niche",
  location: "Location",
  engagement: "Engagement rate",
  budget: "Budget",
  rating: "Rating",
};

// Shows the match score and how each factor contributed.
export default function ScoreBreakdown({ match }) {
  return (
    <details className="m3-breakdown">
      <summary>How is this score calculated?</summary>
      <ul>
        {Object.entries(match.breakdown).map(([key, item]) => (
          <li key={key}>
            {LABELS[key]} (weight {item.weight}%):{" "}
            {item.available ? `${Math.round(item.value * 100)}%` : "no data – skipped"}
          </li>
        ))}
      </ul>
    </details>
  );
}
