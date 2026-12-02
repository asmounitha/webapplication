/* =========================================================
   IPL 2026 Ticket Booking - app.js
   Activity 5: toast notifications + smooth scrolling
   ========================================================= */

/**
 * Reusable toast notification.
 * @param {string} message  - text to show
 * @param {string} type     - "success" | "error" | "info"
 * @param {number} duration - milliseconds before it disappears
 */
function showToast(message, type = "success", duration = 3000) {
  // Create the container once, the first time a toast is shown
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.setAttribute("role", "status");
    container.setAttribute("aria-live", "polite");
    document.body.appendChild(container);
  }

  // Create the toast itself
  const toast = document.createElement("div");
  toast.className = "toast toast-" + type;
  toast.textContent = message;
  container.appendChild(toast);

  // Next frame: add .show so the CSS transition plays
  requestAnimationFrame(function () {
    toast.classList.add("show");
  });

  // After `duration`, fade out and remove from the page
  setTimeout(function () {
    toast.classList.remove("show");
    setTimeout(function () {
      toast.remove();
    }, 400);
  }, duration);
}

/**
 * Smoothly scroll to the section with the given id.
 */
function scrollToSection(id) {
  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/* ---------- Event handling ---------- */

// 1. Book buttons in the match schedule table:
//    scroll to the form, pre-select the match, show a toast
const bookButtons = document.querySelectorAll("#matches tbody a.btn-small");

bookButtons.forEach(function (button) {
  button.addEventListener("click", function (event) {
    event.preventDefault();

    const row = button.closest("tr");
    const matchNumber = row.cells[0].textContent.trim();
    const teams = row.cells[1].textContent.trim();

    // Pre-select the match in the booking form dropdown
    const matchSelect = document.getElementById("match");
    if (matchSelect) {
      matchSelect.value = matchNumber;
    }

    scrollToSection("book-ticket");
    showToast("Match " + matchNumber + " selected: " + teams, "success");

    // Move keyboard focus to the next field to complete (stand category)
    const standSelect = document.getElementById("stand");
    if (standSelect) {
      standSelect.focus({ preventScroll: true });
    }
  });
});

// 2. All other in-page links (nav, hero buttons): smooth scroll only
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