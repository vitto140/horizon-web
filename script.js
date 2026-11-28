/* Horizon Enterprise — interactions and GSAP animations.
   Without GSAP (or with reduced motion) the page is static and complete. */

(function () {
  "use strict";

  var root = document.documentElement;
  var nav = document.getElementById("nav");

  /* ---- Navigation: solid after the top, hides on scroll down, returns on scroll up ---- */
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle("is-solid", y > 40);
    nav.classList.toggle("is-hidden", y > 400 && y > lastY && !nav.contains(document.activeElement));
    lastY = y;
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!window.gsap || !window.ScrollTrigger || reduced) {
    root.classList.add("loaded");
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* ---- Helpers ---- */

  // Wrap each word so it can slide up from behind a mask. Screen readers get the original sentence.
  function splitWords(el, innerClass) {
    var text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.textContent = "";
    var out = [];
    text.split(/\s+/).forEach(function (word, i, all) {
      var outer = document.createElement("span");
      outer.setAttribute("aria-hidden", "true");
      if (innerClass) {
        outer.className = innerClass;
        outer.textContent = word;
        out.push(outer);
      } else {
        outer.className = "w";
        var inner = document.createElement("span");
        inner.textContent = word;
        outer.appendChild(inner);
        out.push(inner);
      }
      el.appendChild(outer);
      if (i < all.length - 1) el.appendChild(document.createTextNode(" "));
    });
    return out;
  }

  // Prepare an SVG path so it can be "drawn"
  function prepPath(path) {
    var len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    return path;
  }

  /* ---- 1. Hero intro: the one orchestrated moment ---- */
  var heroWords = splitWords(document.querySelector(".hero__title"));
  var heroArc = prepPath(document.getElementById("heroArc"));
  root.classList.add("loaded"); // hero is now ours to animate

  gsap.timeline({ defaults: { ease: "power4.out" } })
    .from(".nav", { yPercent: -120, duration: 1, clearProps: "transform" }, 0.1)
    .from(heroWords, { yPercent: 115, duration: 1.2, stagger: 0.055 }, 0.15)
    .from(".hero [data-intro]", { autoAlpha: 0, y: 24, duration: 1, stagger: 0.12 }, 0.85)
    .from(".bridge__dot--a", { scale: 0, duration: 0.6, ease: "back.out(2.5)" }, 1.0)
    .from(".bridge__ghost", { autoAlpha: 0, duration: 1 }, 1.0)
    .to(heroArc, { strokeDashoffset: 0, duration: 1.9, ease: "power2.inOut" }, 1.1)
    .from(".bridge__dot--b", { scale: 0, duration: 0.6, ease: "back.out(2.5)" }, 2.75)
    .from(".bridge__label", { autoAlpha: 0, y: 10, duration: 0.8, stagger: 1.5 }, 1.2);

  /* ---- 2. Statement: words light up as you read down the page ---- */
  var words = splitWords(document.querySelector("[data-words]"), "word");
  gsap.fromTo(words, { opacity: 0.14 }, {
    opacity: 1, ease: "none", stagger: 0.5,
    scrollTrigger: { trigger: ".statement__text", start: "top 78%", end: "bottom 45%", scrub: 0.4 }
  });

  /* ---- 3. Quiet reveals for everything marked data-reveal ---- */
  gsap.set("[data-reveal]", { autoAlpha: 0, y: 28 });
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 90%",
    once: true,
    onEnter: function (els) {
      gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.09, clearProps: "transform" });
    }
  });

  /* ---- 4. Process: the line fills and each step switches on as it passes ---- */
  gsap.from("#stepsFill", {
    scaleY: 0, ease: "none",
    scrollTrigger: { trigger: "#steps", start: "top 62%", end: "bottom 62%", scrub: 0.5 }
  });
  gsap.utils.toArray(".step").forEach(function (step) {
    ScrollTrigger.create({
      trigger: step,
      start: "top 62%",
      onEnter: function () { step.classList.add("is-active"); },
      onLeaveBack: function () { step.classList.remove("is-active"); }
    });
  });

  /* ---- 5. Contact: the bridge draws again, the headline rises ---- */
  var contactWords = splitWords(document.querySelector(".contact__title"));
  var contactArc = prepPath(document.getElementById("contactArc"));
  gsap.timeline({ scrollTrigger: { trigger: ".contact", start: "top 62%", once: true } })
    .to(contactArc, { strokeDashoffset: 0, duration: 1.5, ease: "power2.inOut" })
    .from(contactWords, { yPercent: 115, duration: 1.1, ease: "power4.out", stagger: 0.06 }, 0.25);

  /* ---- 6. Buttons lean toward the pointer (mouse only) ---- */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll("[data-magnetic]").forEach(function (btn) {
      var xTo = gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3.out" });
      var yTo = gsap.quickTo(btn, "y", { duration: 0.5, ease: "power3.out" });
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      btn.addEventListener("pointerleave", function () { xTo(0); yTo(0); });
    });
  }

  // Fonts and images change heights: re-measure once everything has loaded
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
