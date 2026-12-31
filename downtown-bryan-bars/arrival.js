/* Regular Bryan hours. Use the calendar day of arrival, so 1 AM Sunday
   belongs to Saturday's overnight shift. No live status or holiday claims. */
(function () {
  "use strict";
  const control = document.getElementById("arrival");
  const day = document.getElementById("arrival-day");
  const time = document.getElementById("arrival-time");
  const now = document.getElementById("bryan-time");
  const message = document.getElementById("arrival-status");
  if (!control || !day || !time || !message || time.type !== "time") return;

  const days = Array.from(day.options, opt => opt.text);
  const rows = Array.from(document.querySelectorAll("#pick [data-week]"), row => ({
    row,
    hours: JSON.parse(row.dataset.week),
    name: row.querySelector("strong").textContent,
    result: row.querySelector("[data-hours]")
  }));
  const minute = 60;
  const fullDay = 24 * minute;

  function clock(value) {
    const hours = Math.floor(value / minute) % 24;
    const mins = value % minute;
    const tail = mins ? ":" + String(mins).padStart(2, "0") : "";
    return (hours % 12 || 12) + tail + (hours < 12 ? " AM" : " PM");
  }

  // Sunday first. A closing minute beyond 1440 is early the next day.
  function windowAt(hours, weekday, arrival) {
    const previous = hours[(weekday + 6) % 7];
    const today = hours[weekday];
    let close;
    if (previous && previous[1] > fullDay + arrival) close = previous[1] - fullDay;
    else if (today && today[0] <= arrival && arrival < today[1]) close = today[1];

    if (close != null) {
      const left = close - arrival;
      const end = close === fullDay ? "midnight" : clock(close);
      const warning = left <= 60 ? " · " + left + " min left" : "";
      return { open: true, text: "Open until " + end + warning };
    }
    for (let i = 0; i <= 7; i++) {
      const next = (weekday + i) % 7;
      const shift = hours[next];
      if (shift && (i || arrival < shift[0])) {
        const on = i ? days[next] + " " : "";
        return { open: false, text: "Opens " + on + "at " + clock(shift[0]) };
      }
    }
    return { open: false, text: "Check with the venue" };
  }

  function update() {
    const [h, m] = time.value.split(":").map(Number);
    const mins = h * minute + m;
    const weekday = day.selectedIndex;
    if (!Number.isInteger(mins) || mins < 0 || mins >= fullDay || weekday < 0) {
      for (const {row, result} of rows) {
        delete row.dataset.open;
        result.textContent = "";
      }
      message.textContent = "Choose an arrival time to compare regular hours.";
      return;
    }
    const announced = [];
    for (const {row, result, hours, name} of rows) {
      const state = windowAt(hours, weekday, mins);
      row.dataset.open = String(state.open);
      result.textContent = state.text;
      announced.push(name + ". " + state.text + ".");
    }
    message.textContent = "Regular hours for " + days[weekday] + " at " + clock(mins) + ". " + announced.join(" ");
  }

  function localTime() {
    const parts = {};
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago", weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    });
    for (const piece of fmt.formatToParts(new Date())) parts[piece.type] = piece.value;
    const index = days.indexOf(parts.weekday);
    const local = (parts.hour === "24" ? "00" : parts.hour) + ":" + parts.minute;
    if (index < 0 || !/^\d{2}:\d{2}$/.test(local)) return;
    day.selectedIndex = index;
    time.value = local;
    update();
  }

  day.addEventListener("change", update);
  time.addEventListener("input", update);
  time.addEventListener("change", update);
  // Leave the example intact until a guest chooses the current time.
  if (window.Intl && Intl.DateTimeFormat && Intl.DateTimeFormat.prototype.formatToParts) {
    now.hidden = false;
    now.addEventListener("click", () => {
      try { localTime(); }
      catch { message.textContent = "Select the day and time in Bryan manually."; }
    });
  }
  update();
  control.hidden = false;
  window.addEventListener("pageshow", update);
})();
