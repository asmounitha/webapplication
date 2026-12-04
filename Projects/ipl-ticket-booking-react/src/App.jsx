import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import MatchList from "./components/MatchList";
import BookingForm from "./components/BookingForm";

function App() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMatchId, setSelectedMatchId] = useState("");

  // Fetch all matches from the database
  const loadMatches = useCallback(async () => {
    const { data, error } = await supabase
      .from("matches")
      .select("*")
      .order("id");

    if (error) {
      setError(error.message);
    } else {
      setMatches(data);
      setError("");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadMatches();

    // Realtime: reload whenever the matches table changes
    const channel = supabase
      .channel("matches-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "matches" },
        () => loadMatches()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadMatches]);

  function handleBook(match) {
    setSelectedMatchId(String(match.id));
    document
      .getElementById("book-ticket")
      .scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <Navbar />

      <main>
        <Hero
          title="Experience The Stadium Energy Live!"
          subtitle="Pick your match, choose your stand and lock in your seats for the loudest nights of the cricket season."
        />

        <MatchList
          matches={matches}
          loading={loading}
          error={error}
          onBook={handleBook}
        />

        <BookingForm
          matches={matches}
          selectedMatchId={selectedMatchId}
          onSelectMatch={setSelectedMatchId}
          onBooked={loadMatches}
        />
      </main>

      <footer>
        <p>&copy; 2026 IPL Ticket Booking. All rights reserved.</p>
      </footer>
    </>
  );
}

export default App;