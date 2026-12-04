const stands = [
  { column: "price_general", label: "General" },
  { column: "price_premium", label: "Premium" },
  { column: "price_vip", label: "VIP" },
];

function formatINR(amount) {
  return "₹" + amount.toLocaleString("en-IN");
}

function formatDate(iso) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

function MatchCard({ match, onBook }) {
  const soldOut = match.available_seats === 0;

  return (
    <article className="match-card">
      <div className="match-info">
        <p className="match-no">Match {match.id}</p>
        <h3>{match.title}</h3>
        <p className="match-meta">
          <time dateTime={match.match_date}>{formatDate(match.match_date)}</time>
        </p>
        <p className="match-meta">{match.venue}</p>
        <p className="match-meta">
          <strong>{match.available_seats}</strong> of {match.total_seats} seats left
        </p>
      </div>

      <ul className="price-list">
        {stands.map((stand) => (
          <li key={stand.column}>
            <span>{stand.label}</span>
            <strong>{formatINR(match[stand.column])}</strong>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="btn btn-small"
        onClick={() => onBook(match)}
        disabled={soldOut}
      >
        {soldOut ? "Sold out" : "Book"}
      </button>
    </article>
  );
}

export default MatchCard;