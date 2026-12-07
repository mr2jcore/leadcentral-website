// Site-wide meeting & hero quick-launch controls.
const bookingUrl = "";
const dialog = document.getElementById("booking");
if (bookingUrl) {
  document.querySelectorAll(".booking").forEach(link => { link.href = bookingUrl; });
} else if (dialog) {
  document.querySelectorAll(".booking").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      dialog.showModal();
    });
  });
}

// Hero quick-launch form -> redirects cleanly to /demo with sample or custom URL
const heroQuickForm = document.getElementById("heroQuickDemo");
if (heroQuickForm) {
  heroQuickForm.addEventListener("submit", event => {
    event.preventDefault();
    const input = document.getElementById("heroListingInput");
    const raw = (input?.value || "").trim();
    if (raw) {
      window.location.href = "/demo?url=" + encodeURIComponent(raw);
    } else {
      window.location.href = "/demo?preset=marbella-flat";
    }
  });
}
