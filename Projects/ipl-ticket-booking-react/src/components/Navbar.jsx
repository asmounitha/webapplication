import { useState } from "react";

const links = [
  { label: "Matches", href: "#matches" },
  { label: "Book Ticket", href: "#book-ticket" },
  { label: "My Bookings", href: "#my-bookings" },
  { label: "Guidelines", href: "#guidelines" },
];

function Navbar() {
  // state: is the mobile menu open?
  const [open, setOpen] = useState(false);

  return (
    <header>
      <nav aria-label="Main navigation">
        <a className="logo" href="#home">
          IPL 2026 Tickets
        </a>

        <button
          className={`menu-toggle ${open ? "open" : ""}`}
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen(!open)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <ul className={`nav-links ${open ? "open" : ""}`} id="nav-links">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export default Navbar;