import { useState } from "react";
import { supabase } from "../supabase";

const standOptions = [
  { key: "general", label: "General", column: "price_general" },
  { key: "premium", label: "Premium", column: "price_premium" },
  { key: "vip", label: "VIP", column: "price_vip" },
];

const emptyForm = { stand: "", quantity: 1, name: "", email: "", phone: "" };

function formatINR(amount) {
  return "₹" + amount.toLocaleString("en-IN");
}

function BookingForm({ matches, selectedMatchId, onSelectMatch, onBooked }) {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const match = matches.find((m) => String(m.id) === String(selectedMatchId));
  const standInfo = standOptions.find((s) => s.key === form.stand);
  const price = match && standInfo ? match[standInfo.column] : 0;
  const quantity = Number(form.quantity);
  const total = quantity >= 1 ? price * quantity : 0;
  const maxTickets = match ? Math.min(6, match.available_seats) : 6;

  function updateField(field, value) {
    setForm({ ...form, [field]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus(null);

    if (!match) {
      setStatus({ type: "error", text: "Select a match first." });
      return;
    }
    if (quantity > match.available_seats) {
      setStatus({ type: "error", text: "Only " + match.available_seats + " seats are left." });
      return;
    }

    setSubmitting(true);

    // 1. Take the seats. Succeeds only if enough seats are still available.
    const { data: updated, error: updateError } = await supabase
      .from("matches")
      .update({ available_seats: match.available_seats - quantity })
      .eq("id", match.id)
      .gte("available_seats", quantity)
      .select();

    if (updateError || !updated || updated.length === 0) {
      setStatus({ type: "error", text: "Those seats were just taken. Please try again." });
      setSubmitting(false);
      onBooked();
      return;
    }

    // 2. Save the booking.
    const { error: insertError } = await supabase.from("bookings").insert({
      match_id: match.id,
      name: form.name,
      email: form.email,
      phone: form.phone,
      stand: form.stand,
      quantity: quantity,
      total_amount: total,
    });

    if (insertError) {
      // put the seats back if the booking couldn't be saved
      await supabase
        .from("matches")
        .update({ available_seats: updated[0].available_seats + quantity })
        .eq("id", match.id);
      setStatus({ type: "error", text: "Booking failed: " + insertError.message });
      setSubmitting(false);
      onBooked();
      return;
    }

    setStatus({
      type: "success",
      text: "Booked " + quantity + " ticket(s) for " + formatINR(total) + ".",
    });
    setForm(emptyForm);
    setSubmitting(false);
    onBooked();
  }

  return (
    <section id="book-ticket">
      <div className="wrap">
        <h2>Book Your Ticket</h2>
        <div className="booking-grid">
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="match">Match</label>
              <select
                id="match"
                value={selectedMatchId}
                onChange={(e) => onSelectMatch(e.target.value)}
                required
              >
                <option value="">Select a match</option>
                {matches.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.id} - {m.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="stand">Stand Category</label>
              <select
                id="stand"
                value={form.stand}
                onChange={(e) => updateField("stand", e.target.value)}
                required
              >
                <option value="">Select a stand</option>
                {standOptions.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="quantity">Number of Tickets</label>
              <input
                id="quantity"
                type="number"
                min="1"
                max={maxTickets}
                value={form.quantity}
                onChange={(e) => updateField("quantity", e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                minLength="3"
                maxLength="50"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                pattern="[6-9][0-9]{9}"
                maxLength="10"
                title="Enter a 10-digit mobile number starting with 6, 7, 8 or 9."
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Booking..." : "Confirm Booking"}
            </button>

            {status && <p className={"form-status " + status.type}>{status.text}</p>}
          </form>

          <aside className="summary-card" aria-label="Booking summary" aria-live="polite">
            <h3>Booking Summary</h3>
            <dl>
              <dt>Match</dt>
              <dd>{match ? match.title : "Not selected"}</dd>
              <dt>Venue</dt>
              <dd>{match ? match.venue : "-"}</dd>
              <dt>Seats left</dt>
              <dd>{match ? match.available_seats : "-"}</dd>
              <dt>Stand</dt>
              <dd>{standInfo ? standInfo.label : "Not selected"}</dd>
              <dt>Ticket Price</dt>
              <dd>{price ? formatINR(price) : formatINR(0)}</dd>
              <dt>Quantity</dt>
              <dd>{quantity >= 1 ? quantity : "-"}</dd>
              <dt>Total Amount</dt>
              <dd className="total">{formatINR(total)}</dd>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default BookingForm;