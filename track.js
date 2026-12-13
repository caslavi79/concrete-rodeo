/* GA4 conversion tracking — fires key events on contact / visit link clicks.
   Event delegation so it catches links anywhere on the page, current or future.
   Mirrors the West End Elixir / Citrus & Salt tracking convention. */
document.addEventListener("click", function (e) {
  var a = e.target.closest ? e.target.closest("a") : null;
  if (!a || typeof gtag !== "function") return;
  if (a.protocol === "mailto:") {
    gtag("event", "email_click", {
      contact_type: a.search.indexOf("?subject=") === 0 ? "event_inquiry" : "general"
    });
  } else if (a.protocol === "tel:") {
    gtag("event", "phone_click");
  } else if (a.protocol === "https:" || a.protocol === "http:") {
    var host = a.hostname;
    if (host === "www.google.com" && /^\/maps\/search(?:\/|$)/.test(a.pathname)) {
      // These links open the Google listing and are labeled Google & Reviews.
      gtag("event", a.textContent.trim() === "Google & Reviews" ? "review_click" : "map_click");
    } else if (host === "www.google.com" && /^\/maps\/dir(?:\/|$)/.test(a.pathname)) {
      gtag("event", "directions_click");
    } else if (host === "maps.google.com" || host === "maps.apple.com") {
      gtag("event", "map_click");
    } else if (host === "instagram.com" || host === "www.instagram.com") {
      gtag("event", "instagram_click");
    } else if (host === "facebook.com" || host === "www.facebook.com") {
      gtag("event", "facebook_click");
    } else if (host === "tiktok.com" || host === "www.tiktok.com") {
      gtag("event", "tiktok_click");
    }
  }
});
