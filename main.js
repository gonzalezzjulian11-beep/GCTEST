/* Gonzo Construction — minimal interactions, no dependencies */
(function () {
  "use strict";

  // ---- Mobile drawer ----
  var burger = document.querySelector("[data-burger]");
  var drawer = document.querySelector("[data-drawer]");
  var closeBtn = document.querySelector("[data-drawer-close]");

  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  if (burger) burger.addEventListener("click", openDrawer);
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  if (drawer) {
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeDrawer);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeDrawer();
  });

  // ---- Header reacts to scroll (transparent goes solid; sticky gains depth) ----
  var header = document.querySelector("[data-header-transparent], [data-header]");
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 40) header.classList.add("is-scrolled");
      else header.classList.remove("is-scrolled");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // ---- Scroll reveal (with per-parent stagger, Emil-style) ----
  var reveals = document.querySelectorAll(".reveal");
  // group siblings so children of the same container animate in sequence
  var groups = {};
  reveals.forEach(function (el) {
    var parent = el.parentNode;
    var key = (parent.__revKey = parent.__revKey || "g" + Math.random().toString(36).slice(2));
    (groups[key] = groups[key] || []).push(el);
  });
  Object.keys(groups).forEach(function (k) {
    var list = groups[k];
    if (list.length < 2) return;
    list.forEach(function (el, i) {
      el.style.setProperty("--reveal-delay", Math.min(i * 65, 260) + "ms");
    });
  });
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    reveals.forEach(function (el) {
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  // ---- Current year ----
  var y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();

  // ---- Design Studio hand-off (contact page reads ?project= & ?d=) ----
  try {
    var params = new URLSearchParams(window.location.search);
    var spec = params.get("d");
    var proj = params.get("project");
    if (spec) {
      var noteField = document.querySelector("[data-design-note]");
      if (noteField) noteField.value = spec;
      var chip = document.querySelector("[data-design-chip]");
      if (chip) {
        chip.textContent = "Your design: " + spec;
        chip.hidden = false;
      }
    }
    if (proj) {
      var sel = document.getElementById("project");
      if (sel) {
        for (var i = 0; i < sel.options.length; i++) {
          if (sel.options[i].text.indexOf(proj) === 0) { sel.selectedIndex = i; break; }
        }
      }
    }
  } catch (e) {}
})();
