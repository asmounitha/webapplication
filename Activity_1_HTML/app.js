/* =========================================================
   
   Activity 8: team filter, grid/list toggle, hamburger menu
   ========================================================= */

/* ---------- Match data (keep in sync with the match cards) ---------- */
const matches = {
  "1": {
    teams: "Mumbai Indians vs Chennai Super Kings",
    when: "28 Mar 2026, 7:30 PM",
    venue: "Wankhede Stadium, Mumbai",
    prices: { general: 1500, premium: 3500, vip: 7500 }
  },
  "2": {
    teams: "Royal Challengers Bengaluru vs Kolkata Knight Riders",
    when: "29 Mar 2026, 7:30 PM",
    venue: "M. Chinnaswamy Stadium, Bengaluru",
    prices: { general: 1800, premium: 4000, vip: 8000 }
  },
  "3": {
    teams: "Delhi Capitals vs Sunrisers Hyderabad",
    when: "30 Mar 2026, 3:30 PM",
    venue: "Arun Jaitley Stadium, Delhi",
    prices: { general: 1200, premium: 3000, vip: 6500 }
  },
  "4": {
    teams: "Rajasthan Royals vs Punjab Kings",
    when: "30 Mar 2026, 7:30 PM",
    venue: "Sawai Mansingh Stadium, Jaipur",
    prices: { general: 1100, premium: 2800, vip: 6000 }
  },
  "5": {
    teams: "Gujarat Titans vs Lucknow Super Giants",
    when: "31 Mar 2026, 7:30 PM",
    venue: "Narendra Modi Stadium, Ahmedabad",
    prices: { general: 1300, premium: 3200, vip: 7000 }
  },
  "6": {
    teams: "Chennai Super Kings vs Royal Challengers Bengaluru",
    when: "2 Apr 2026, 7:30 PM",
    venue: "M. A. Chidambaram Stadium, Chennai",
    prices: { general: 1600, premium: 3800, vip: 8500 }
  }
};

const standNames = { general: "General", premium: "Premium", vip: "VIP" };
const MAX_TICKETS = 6;
const MOBILE_BREAKPOINT = 800; // must match the CSS media query

/* ---------- Helpers ---------- */
function formatINR(amount) {
  return "₹" + amount.toLocaleString("en-IN");
}

/**
 * Reusable toast notification.
 * @param {string} message  - text to show
 * @param {string} type     - "success" | "error" | "info"
 * @param {number} duration - milliseconds before it disappears
 */
function showToast(message, type = "success", duration = 3000) {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.setAttribute("role", "status");
    container.setAttribute("aria-live", "polite");
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "toast toast-" + type;
  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(function () {
    toast.classList.add("show");
  });

  setTimeout(function () {
    toast.classList.remove("show");
    setTimeout(function () {
      toast.remove();
    }, 400);
  }, duration);
}

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/* =========================================================
   LIVE BOOKING SUMMARY (Activity 7)
   ========================================================= */
const matchSelect   = document.getElementById("match");
const standSelect   = document.getElementById("stand");
const quantityInput = document.getElementById("quantity");

const summaryMatch    = document.getElementById("summary-match");
const summaryVenue    = document.getElementById("summary-venue");
const summaryStand    = document.getElementById("summary-stand");
const summaryPrice    = document.getElementById("summary-price");
const summaryQuantity = document.getElementById("summary-quantity");
const summaryTotal    = document.getElementById("summary-total");

const hasSummary = matchSelect && standSelect && quantityInput && summaryTotal;

function updateSummary(announce) {
  if (!hasSummary) return;

  const match = matches[matchSelect.value];
  const standKey = standSelect.value;
  const quantity = parseInt(quantityInput.value, 10);
  const quantityValid =
    Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_TICKETS;

  const price = match && standKey ? match.prices[standKey] : 0;
  const total = quantityValid ? price * quantity : 0;

  summaryMatch.textContent = match ? match.teams : "Not selected";
  summaryVenue.textContent = match ? match.when + " | " + match.venue : "-";
  summaryStand.textContent = standKey ? standNames[standKey] : "Not selected";
  summaryPrice.textContent = price ? formatINR(price) + " per ticket" : formatINR(0);
  summaryQuantity.textContent = quantityValid ? quantity : "-";
  summaryTotal.textContent = formatINR(total);

  if (!announce) return;

  if (!quantityValid) {
    showToast("Enter between 1 and " + MAX_TICKETS + " tickets.", "error");
  } else if (match && standKey) {
    showToast("Summary updated. Total: " + formatINR(total), "success");
  } else {
    showToast("Summary updated. Choose a match and stand to see the total.", "info");
  }
}

if (hasSummary) {
  matchSelect.addEventListener("change", function () { updateSummary(true); });
  standSelect.addEventListener("change", function () { updateSummary(true); });
  quantityInput.addEventListener("change", function () { updateSummary(true); });
  quantityInput.addEventListener("input", function () { updateSummary(false); });

  const bookingForm = matchSelect.closest("form");
  if (bookingForm) {
    bookingForm.addEventListener("reset", function () {
      setTimeout(function () { updateSummary(false); }, 0);
    });
  }

  updateSummary(false);
}

/* =========================================================
   BOOK BUTTONS ON MATCH CARDS (Activity 5 + 7)
   ========================================================= */
const bookButtons = document.querySelectorAll("#matches .match-card .btn-small");

bookButtons.forEach(function (button) {
  button.addEventListener("click", function (event) {
    event.preventDefault();

    const card = button.closest(".match-card");
    const matchNumber = card.dataset.match;
    const teams = card.querySelector("h3").textContent.trim();

    if (matchSelect) {
      matchSelect.value = matchNumber;
      updateSummary(false);
    }

    scrollToSection("book-ticket");
    showToast("Match " + matchNumber + " selected: " + teams, "success");

    if (standSelect) {
      standSelect.focus({ preventScroll: true });
    }
  });
});

/* =========================================================
   TEAM FILTER + GRID/LIST TOGGLE (Activity 8)
   ========================================================= */
const teamFilter = document.getElementById("team-filter");
const matchGrid  = document.getElementById("match-grid");
const noMatches  = document.getElementById("no-matches");

if (teamFilter && matchGrid) {
  const cards = matchGrid.querySelectorAll(".match-card");

  teamFilter.addEventListener("change", function () {
    const team = teamFilter.value;
    let visible = 0;

    cards.forEach(function (card) {
      // data-teams looks like "MI CSK", so split it into a list of codes
      const teamsInMatch = card.dataset.teams.split(" ");
      const show = team === "all" || teamsInMatch.includes(team);
      card.hidden = !show;
      if (show) visible++;
    });

    if (noMatches) {
      noMatches.hidden = visible !== 0;
    }

    const label = teamFilter.options[teamFilter.selectedIndex].text;
    const word = visible === 1 ? " match" : " matches";

    if (team === "all") {
      showToast("Showing all " + visible + word, "info");
    } else if (visible === 0) {
      showToast("No matches found for " + label, "error");
    } else {
      showToast(visible + word + " for " + label, "success");
    }
  });
}

const gridBtn = document.getElementById("grid-view-btn");
const listBtn = document.getElementById("list-view-btn");

function setView(view) {
  const isList = view === "list";

  matchGrid.classList.toggle("list-view", isList);

  listBtn.classList.toggle("active", isList);
  gridBtn.classList.toggle("active", !isList);
  listBtn.setAttribute("aria-pressed", String(isList));
  gridBtn.setAttribute("aria-pressed", String(!isList));

  showToast("Switched to " + (isList ? "list" : "grid") + " view", "info");
}

if (matchGrid && gridBtn && listBtn) {
  gridBtn.addEventListener("click", function () { setView("grid"); });
  listBtn.addEventListener("click", function () { setView("list"); });
}

/* =========================================================
   HAMBURGER MENU (Activity 8)
   ========================================================= */
const menuToggle = document.getElementById("menu-toggle");
const navLinks   = document.getElementById("nav-links");

function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuToggle.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
}

if (menuToggle && navLinks) {
  // Click the hamburger: toggle the "open" class
  menuToggle.addEventListener("click", function () {
    setMenu(!navLinks.classList.contains("open"));
  });

  // Close the menu after choosing a link
  navLinks.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { setMenu(false); });
  });

  // Close with the Escape key
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setMenu(false);
  });

  // Reset when the window grows back to desktop width
  window.addEventListener("resize", function () {
    if (window.innerWidth > MOBILE_BREAKPOINT) setMenu(false);
  });
}

/* =========================================================
   SMOOTH SCROLLING FOR OTHER IN-PAGE LINKS (Activity 5)
   ========================================================= */
const pageLinks = document.querySelectorAll('a[href^="#"]:not(.btn-small)');

pageLinks.forEach(function (link) {
  link.addEventListener("click", function (event) {
    const id = link.getAttribute("href").slice(1);
    if (id && document.getElementById(id)) {
      event.preventDefault();
      scrollToSection(id);
    }
  });
});