const stands = [
  { key: "general", label: "General" },
  { key: "premium", label: "Premium" },
  { key: "vip", label: "VIP" },
];

function formatINR(amount) {
  return "₹" + amount.toLocaleString("en-IN");
}

// props: match (an object with the match details) and onBook (a function)
function MatchCard({ match, onBook }) {
  const { id, title, date, datetime, venue, prices } = match;

  return (
    <article className="match-card">
      <div className="match-info">
        <p className="match-no">Match {id}</p>
        <h3>{title}</h3>
        <p className="match-meta">
          <time dateTime={datetime}>{date}</time>
        </p>
        <p className="match-meta">{venue}</p>
      </div>

      <ul className="price-list">
        {stands.map((stand) => (
          <li key={stand.key}>
            <span>{stand.label}</span>
            <strong>{formatINR(prices[stand.key])}</strong>
          </li>
        ))}
      </ul>

      <button type="button" className="btn btn-small" onClick={() => onBook(match)}>
        Book
      </button>
    </article>
  );
}

export default MatchCard;