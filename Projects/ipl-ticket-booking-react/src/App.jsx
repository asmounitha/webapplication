import { useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import MatchList from "./components/MatchList";

function App() {
  // state: the match the user clicked "Book" on
  const [selectedMatch, setSelectedMatch] = useState(null);

  function handleBook(match) {
    setSelectedMatch(match);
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

        <MatchList onBook={handleBook} />

        <section id="book-ticket">
          <div className="wrap">
            <h2>Book Your Ticket</h2>
            {selectedMatch ? (
              <div className="card">
                <h3>{selectedMatch.title}</h3>
                <p>{selectedMatch.date}</p>
                <p>{selectedMatch.venue}</p>
              </div>
            ) : (
              <p>Select a match above to start booking.</p>
            )}
          </div>
        </section>
      </main>

      <footer>
        <p>&copy; 2026 IPL Ticket Booking. All rights reserved.</p>
      </footer>
    </>
  );
}

export default App;