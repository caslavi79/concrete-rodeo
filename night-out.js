/* Use Bryan's date, including when a visitor is planning from another time zone.
   Festival dates come from the published calendar in the page, never a recurrence guess. */
(function () {
  "use strict";

  const nextDate = document.querySelector("[data-next-date]");
  const weekly = document.querySelector("[data-regular-hours]");
  const calendar = document.querySelectorAll(".calendar-list time[datetime]");

  if ((nextDate || weekly) && window.Intl && Intl.DateTimeFormat) {
    const localTime = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
      weekday: "short", hour: "2-digit", hourCycle: "h23"
    });

    function showDate() {
      const parts = {};
      localTime.formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
      const today = [parts.year, parts.month, parts.day].join("-");
      const hour = Number(parts.hour);

      if (weekly) {
        // This describes the standing schedule only. No dated event or live open status.
        const night = ["Thu", "Fri", "Sat"].includes(parts.weekday);
        const late = hour < 2 && ["Fri", "Sat", "Sun"].includes(parts.weekday);
        let label = "Next regular night · Thu 8 PM";
        if (late) label = "Regular closing time · 2 AM";
        else if (night) label = parts.weekday + " hours · 8 PM to 2 AM";
        weekly.textContent = label;
      }

      if (nextDate) {
        let current;
        calendar.forEach(function (time) {
          const upcoming = time.dateTime > today || (time.dateTime === today && hour < 22);
          if (upcoming && !current) current = time;
          time.parentElement.classList.toggle("is-next", time === current);
        });
        nextDate.hidden = false;
        if (!current) {
          nextDate.textContent = "For newer dates, see the organizer’s calendar below.";
          return;
        }
        const prefix = current.dateTime === today ? "Today" : "Next First Friday";
        nextDate.textContent = prefix + " · " + current.textContent + ", " + current.dateTime.slice(0, 4);
      }
    }

    showDate();
    // Update an open tab across midnight and when returning from another app.
    window.addEventListener("pageshow", showDate);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) showDate(); });
    window.setInterval(function () { if (!document.hidden) showDate(); }, 60000);
  }

  document.querySelectorAll("[data-meet]").forEach(function (box) {
    const button = box.querySelector("[data-copy]");
    const spot = box.querySelector("[data-place]");
    const status = box.querySelector('[role="status"]');
    const route = box.querySelector('a[href*="/maps/dir/"]');
    if (!button || !spot || !route || !status || !navigator.clipboard || !navigator.clipboard.writeText) return;
    button.hidden = false;
    button.addEventListener("click", async function () {
      const message = spot.textContent.trim() + "\n" + route.href;
      try {
        await navigator.clipboard.writeText(message);
      } catch {
        status.textContent = "Select the address above to copy it, or press and hold the directions link.";
        return;
      }
      status.textContent = "Address and Google Maps pin copied.";
      if (typeof window.gtag === "function") window.gtag("event", "meetup_copy");
    });
  });
})();


// Calculate a planning allowance locally. No dates, times or visitor details enter analytics.
(function () {
  "use strict";
  const box = document.querySelector("[data-ceremony]");
  if (!box) return;
  const input = box.querySelector("input");
  const output = box.querySelector("output");
  if (!input || input.type !== "time" || !output) return;
  function render() {
    if (!input.value || !input.validity.valid) {
      output.textContent = "Enter the time on your ceremony schedule.";
      return;
    }
    const [h, mm] = input.value.split(":");
    const end = (Number(h) + 3) % 24;
    const time = (end % 12 || 12) + ":" + mm + (end < 12 ? " AM" : " PM");
    const day = Number(h) >= 21 ? " the following day" : "";
    output.textContent = "Allow until " + time + day + " for the ceremony.";
  }
  render();
  input.addEventListener("input", render);
  box.hidden = false;
})();

// Keep every guide link available until filtering is ready.
(function () {
  "use strict";
  const controls = document.querySelector(".guide-filter");
  const cards = document.querySelectorAll("#guides [data-category]");
  if (!controls || !cards.length) return;
  const status = document.querySelector(".guide-count");
  const choices = controls.querySelectorAll("[data-topic]");
  choices.forEach(function (choice) {
    choice.addEventListener("click", function () {
      const topic = choice.dataset.topic;
      let shown = 0;
      choices.forEach(function (other) {
        other.classList.toggle("active", other === choice);
        other.setAttribute("aria-pressed", other === choice ? "true" : "false");
      });
      cards.forEach(function (card) {
        card.hidden = topic !== "all" && card.dataset.category !== topic;
        if (!card.hidden) shown++;
      });
      if (status) status.textContent = shown + " guides shown";
    });
  });
  controls.hidden = false;
})();
