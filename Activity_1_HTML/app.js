/* =========================================================
   Activity 7: live Booking Summary from the form selectors
   ========================================================= */

/* ---------- Match data (keep in sync with the schedule table) ---------- */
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

/* ---------- Select the form controls and summary fields ---------- */
const matchSelect   = document.getElementById("match");
const standSelect   = document.getElementById("stand");
const quantityInput = document.getElementById("quantity");

const summaryMatch    = document.getElementById("summary-match");
const summaryVenue    = document.getElementById("summary-venue");
const summaryStand    = document.getElementById("summary-stand");
const summaryPrice    = document.getElementById("summary-price");
const summaryQuantity = document.getElementById("summary-quantity");
const summaryTotal    = document.getElementById("summary-total");

// The summary only exists on index.html, so check before using it
const hasSummary = matchSelect && standSelect && quantityInput && summaryTotal;

/* ---------- Live Booking Summary ---------- */
/**
 * Reads the three form controls, calculates the total and
 * writes everything into the Booking Summary Card.
 * @param {boolean} announce - show a toast confirming the update
 */
function updateSummary(announce) {
  if (!hasSummary) return;

  const match = matches[matchSelect.value];       // undefined if nothing chosen
  const standKey = standSelect.value;             // "", "general", "premium", "vip"
  const quantity = parseInt(quantityInput.value, 10);
  const quantityValid =
    Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_TICKETS;

  // Price per ticket depends on BOTH the match and the stand
  const price = match && standKey ? match.prices[standKey] : 0;
  const total = quantityValid ? price * quantity : 0;

  // Write the details into the card
  summaryMatch.textContent = match ? match.teams : "Not selected";
  summaryVenue.textContent = match ? match.when + " | " + match.venue : "-";
  summaryStand.textContent = standKey ? standNames[standKey] : "Not selected";
  summaryPrice.textContent = price ? formatINR(price) + " per ticket" : formatINR(0);
  summaryQuantity.textContent = quantityValid ? quantity : "-";
  summaryTotal.textContent = formatINR(total);

  if (!announce) return;

  // Toast feedback
  if (!quantityValid) {
    showToast("Enter between 1 and " + MAX_TICKETS + " tickets.", "error");
  } else if (match && standKey) {
    showToast("Summary updated. Total: " + formatINR(total), "success");
  } else {
    showToast("Summary updated. Choose a match and stand to see the total.", "info");
  }
}

/* ---------- Event listeners ---------- */
if (hasSummary) {
  // change: fires when a dropdown choice is made or a number is committed
  matchSelect.addEventListener("change", function () { updateSummary(true); });
  standSelect.addEventListener("change", function () { updateSummary(true); });
  quantityInput.addEventListener("change", function () { updateSummary(true); });

  // input: keeps the quantity and total live while typing or using the arrows (no toast)
  quantityInput.addEventListener("input", function () { updateSummary(false); });

  // Reset button: clear the summary after the form has been reset
  const bookingForm = matchSelect.closest("form");
  if (bookingForm) {
    bookingForm.addEventListener("reset", function () {
      setTimeout(function () { updateSummary(false); }, 0);
    });
  }

  // Show the starting values when the page loads
  updateSummary(false);
}

/* ---------- Book buttons in the schedule table (Activity 5 + 7) ---------- */
const bookButtons = document.querySelectorAll("#matches tbody a.btn-small");

bookButtons.forEach(function (button) {
  button.addEventListener("click", function (event) {
    event.preventDefault();

    const row = button.closest("tr");
    const matchNumber = row.cells[0].textContent.trim();
    const teams = row.cells[1].textContent.trim();

    if (matchSelect) {
      matchSelect.value = matchNumber;  // setting .value does not fire "change"...
      updateSummary(false);             // ...so update the summary ourselves
    }

    scrollToSection("book-ticket");
    showToast("Match " + matchNumber + " selected: " + teams, "success");

    if (standSelect) {
      standSelect.focus({ preventScroll: true });
    }
  });
});

/* ---------- Smooth scrolling for other in-page links ---------- */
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