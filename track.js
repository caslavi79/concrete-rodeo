/* GA4 conversion tracking — fires key events on contact / visit link clicks.
   Event delegation so it catches links anywhere on the page, current or future.
   Mirrors the West End Elixir / Citrus & Salt tracking convention. */
document.addEventListener("click", function (e) {
  var a = e.target.closest ? e.target.closest("a") : null;
  if (!a || typeof gtag !== "function") return;
  if (a.protocol === "mailto:") {
    gtag("event", "email_click", {
      contact_type: a.hasAttribute("data-access") ? "access" : a.search.indexOf("?subject=") === 0 ? "event_inquiry" : "general"
    });
  } else if (a.protocol === "tel:") {
    gtag("event", "phone_click");
  } else if (a.protocol === "https:" || a.protocol === "http:") {
    var host = a.hostname;
    // Internal guide taps, parking and the hall's directions have distinct meanings.
    // Only send site-owned paths or fixed labels, never a visitor's query string.
    if (a.origin === location.origin && a.pathname !== location.pathname &&
        (a.hasAttribute("data-guide") || a.closest("#guides") ||
         (a.closest("main") && a.pathname !== "/" && a.pathname !== "/events/"))) {
      gtag("event", "guide_click", { guide_id: a.pathname.split("/")[1] });
      return;
    }
    if (a.hasAttribute("data-parking")) {
      gtag("event", "parking_click", { parking_destination: "roy_kelly" });
      return;
    }
    if (host === "www.google.com" && /^\/maps\/search(?:\/|$)/.test(a.pathname)) {
      // These links open the Google listing and are labeled Google & Reviews.
      gtag("event", a.textContent.trim() === "Google & Reviews" ? "review_click" : "map_click");
    } else if (host === "www.google.com" && /^\/maps\/dir(?:\/|$)/.test(a.pathname)) {
      var placement = a.closest(".nav-actions") ? "header" :
        a.closest(".mobile-menu") ? "menu" : a.closest("main header") ? "hero" :
        a.closest("#visit") ? "visit" : a.closest("footer") ? "footer" : "content";
      gtag("event", "directions_click", { cta_location: placement });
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
