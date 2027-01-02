/* Digits WebCounter, 2001. Each strip contains 1234567890 in 15 by 20 pixel cells. */
(function () {
  "use strict";
  function show(box, count) {
    var digits = String(Math.min(count, 9999)).padStart(4, "0");
    var label = "Recreated Digits counter. " + count + (count === 1 ? " visit" : " visits") +
      " in this browser. The original total is unknown.";
    box.title = label;
    box.setAttribute("aria-label", label);
    box.style.backgroundPosition = "0 20px";
    for (var i = 0; i < 4; i++) {
      var cell = document.createElement("span");
      var offset = -15 * ((Number(digits[i]) + 9) % 10);
      cell.style.cssText = "display:inline-block;width:15px;height:20px;background-image:inherit;background-repeat:no-repeat;background-position:" + offset + "px 0";
      box.appendChild(cell);
    }
  }
  document.addEventListener("DOMContentLoaded", function () {
    var box = document.querySelector("[data-spg-counter]");
    if (!box) return;
    var id = box.getAttribute("data-spg-counter");
    if (!/^(planetspg|mlprod|adano18|adano24)$/.test(id)) return;
    if (window.parent !== window && window.MessageChannel) {
      // Sandboxed pages cannot read the desktop's storage. Request just this counter.
      var channel = new MessageChannel();
      channel.port1.onmessage = function (e) {
        channel.port1.close();
        if (Number.isSafeInteger(e.data) && e.data > 0) show(box, e.data);
      };
      window.parent.postMessage({ spgDigits: id }, "*", [channel.port2]);
      return;
    }
    // Standalone copies on disk and GitHub Pages. Leave the labelled example when storage is blocked.
    try {
      var key = "spg.digits." + id;
      var n = Number(localStorage.getItem(key));
      var count = Number.isSafeInteger(n) && n >= 0 && n < Number.MAX_SAFE_INTEGER ? n + 1 : 1;
      localStorage.setItem(key, String(count));
      show(box, count);
    } catch (e) {}
  });
}());
