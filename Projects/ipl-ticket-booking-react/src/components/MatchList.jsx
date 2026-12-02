import { useState } from "react";
import MatchCard from "./MatchCard";
import { matches, teamOptions } from "../data/matches";

function MatchList({ onBook }) {
  // state: which team is selected in the filter?
  const [team, setTeam] = useState("all");

  const visibleMatches =
    team === "all" ? matches : matches.filter((m) => m.teams.includes(team));

  return (
    <section id="matches" className="alt">
      <div className="wrap">
        <h2>Match Schedule</h2>

        <div className="filter">
          <label htmlFor="team-filter">Filter by team:</label>
          <select
            id="team-filter"
            value={team}
            onChange={(event) => setTeam(event.target.value)}
          >
            {teamOptions.map((option) => (
              <option key={option.code} value={option.code}>
                {option.name}
              </option>
            ))}
          </select>
        </div>

        <div className="match-grid">
          {visibleMatches.map((match) => (
            <MatchCard key={match.id} match={match} onBook={onBook} />
          ))}
        </div>

        {visibleMatches.length === 0 && (
          <p className="empty-state">No matches found for this team.</p>
        )}
      </div>
    </section>
  );
}

export default MatchList;