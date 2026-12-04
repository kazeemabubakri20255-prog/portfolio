"use strict";

// The only script on the page: plays the request/response exchange once,
// and lets the visitor switch between the vulnerable and the fixed server.
document.documentElement.classList.add("js");

const exchange = document.querySelector(".exchange");
const response = exchange?.querySelector(".response");
const buttons = exchange ? [...exchange.querySelectorAll(".toggle button")] : [];

function show(state) {
  if (!response || response.dataset.show === state) return;
  response.dataset.show = state;
  for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.state === state));
  exchange.classList.remove("play");
  response.classList.remove("switched");
  void response.offsetWidth; // restart the animation
  response.classList.add("switched");
}

for (const b of buttons) b.addEventListener("click", () => show(b.dataset.state));

// Play the exchange the first time it scrolls into view (it's above the fold on most screens).
if (exchange && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      exchange.classList.add("play");
      io.disconnect();
    }
  }, { threshold: 0.35 });
  io.observe(exchange);
}
