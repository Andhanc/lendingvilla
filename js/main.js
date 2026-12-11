(function () {
  var WA = "447700183959";
  var NOW = 1750000;
  var DONE = 2200000;
  var english = document.documentElement.lang === "en";

  function syncLanguageLinks() {
    document.querySelectorAll(".language-switch a").forEach(function (link) {
      var url = new URL(link.href);
      url.search = window.location.search;
      url.hash = window.location.hash;
      link.href = url.href;
    });
  }
  syncLanguageLinks();
  window.addEventListener("hashchange", syncLanguageLinks);

  function waLink(text) {
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
  }

  var investText = english ? "Hello, I’m interested in the villa in Callao Salvaje as an investment at the off-plan price of €1,750,000."
    : "Здравствуйте. Интересует вилла в Callao Salvaje как инвестиция, €1 750 000 на предстройке.";
  var liveText = english ? "Hello, I’m interested in the €1,750,000 villa in Callao Salvaje as a home. Could you send me the floor plans and arrange a viewing?"
    : "Здравствуйте. Интересует вилла в Callao Salvaje для себя, €1 750 000. Хочу планировки и просмотр.";
  var commonText = english ? "Hello, I’d like more details about the €1,750,000 villa in Callao Salvaje and would like to book a viewing."
    : "Здравствуйте. Хочу узнать подробности и забронировать просмотр виллы в Callao Salvaje, €1 750 000.";

  var waInvest = document.getElementById("waInvest");
  var waLive = document.getElementById("waLive");
  var waFooter = document.getElementById("waFooter");
  var waCalc = document.getElementById("waCalc");
  if (waInvest) waInvest.href = waLink(investText);
  if (waLive) waLive.href = waLink(liveText);
  if (waFooter) waFooter.href = waLink(commonText);
  if (waCalc) waCalc.href = waLink(commonText);

  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  var header = document.querySelector(".header");
  function closeMenu() {
    nav.classList.remove("is-open");
    header.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
  }
  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    header.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) closeMenu();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      closeMenu();
      burger.focus();
    }
  });
  document.addEventListener("click", function (event) {
    if (!header.contains(event.target) && nav.classList.contains("is-open")) closeMenu();
  });
  window.addEventListener("hashchange", closeMenu);


  var heroVideo = document.getElementById("heroVideo");
  var heroScroll = document.getElementById("heroScroll");
  if (heroVideo && heroScroll) {
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var phoneHero = window.matchMedia("(max-width: 760px)");
    var deepLink = /^#(about|plans|invest|stages|contact|goals|property-specs|top)/.test(window.location.hash);
    var targetTime = 0;
    var displayTime = 0;
    var ready = false;
    var raf = 0;
    var scrubUntil = 0.93;
    var holdPinned = false;

    function pinIntroEnd() {
      if (holdPinned) return;
      var scrolled = Math.max(-heroScroll.getBoundingClientRect().top, 0);
      // Keep the landed frame; leave only a short nudge before the next section.
      heroScroll.style.height = Math.ceil(scrolled + window.innerHeight + 48) + "px";
      holdPinned = true;
    }

    function unpinIntro(restoreProgress) {
      if (!holdPinned) return;
      heroScroll.style.height = "";
      holdPinned = false;
      if (restoreProgress == null) return;
      requestAnimationFrame(function () {
        var total = heroScroll.offsetHeight - window.innerHeight;
        if (total <= 0) return;
        window.scrollTo(0, heroScroll.offsetTop + restoreProgress * total);
      });
    }

    function loadHeroSrc() {
      var next = phoneHero.matches ? heroVideo.dataset.mobileSrc : heroVideo.dataset.desktopSrc;
      var poster = phoneHero.matches ? heroVideo.dataset.mobilePoster : heroVideo.dataset.desktopPoster;
      if (poster) heroVideo.setAttribute("poster", poster);
      if (heroVideo.getAttribute("src") !== next) {
        ready = false;
        heroVideo.setAttribute("src", next);
        heroVideo.load();
      }
    }

    function introProgress() {
      var total = heroScroll.offsetHeight - window.innerHeight;
      if (total <= 0) return 1;
      var raw = -heroScroll.getBoundingClientRect().top;
      return Math.min(Math.max(raw / total, 0), 1);
    }

    function maxVideoTime() {
      return Math.max((heroVideo.duration || 0) - 0.05, 0);
    }

    function applyVideoTime() {
      raf = 0;
      if (!ready || !heroVideo.duration) return;
      var goal = Math.min(Math.max(targetTime, 0), maxVideoTime());
      var delta = goal - displayTime;
      if (Math.abs(delta) < 0.008) {
        displayTime = goal;
      } else {
        displayTime += delta * 0.22;
        raf = requestAnimationFrame(applyVideoTime);
      }
      if (Math.abs(heroVideo.currentTime - displayTime) > 0.012) {
        try {
          heroVideo.currentTime = displayTime;
        } catch (err) {}
      }
    }

    function queueHeroTime() {
      if (!raf) raf = requestAnimationFrame(applyVideoTime);
    }

    function syncHeroIntro() {
      if (reduceMotion.matches || deepLink) {
        unpinIntro();
        document.body.classList.remove("is-hero-scrubbing");
        document.body.classList.remove("is-hero-hint-hide");
        document.body.classList.add("is-hero-settled");
        document.body.classList.add("is-hero-landed");
        targetTime = maxVideoTime();
        displayTime = targetTime;
        queueHeroTime();
        return;
      }

      var progress = introProgress();
      var pastIntro = progress >= 1 && heroScroll.getBoundingClientRect().bottom <= 0;
      var landed = progress >= scrubUntil;

      if (pastIntro) {
        unpinIntro();
        document.body.classList.remove("is-hero-scrubbing");
        document.body.classList.remove("is-hero-landed");
        document.body.classList.remove("is-hero-hint-hide");
        document.body.classList.add("is-hero-settled");
        return;
      }

      if (progress >= scrubUntil) pinIntroEnd();
      else if (progress < scrubUntil - 0.05) unpinIntro(scrubUntil * 0.98);

      var showLanded = holdPinned || landed;
      document.body.classList.toggle("is-hero-scrubbing", !showLanded);
      document.body.classList.toggle("is-hero-landed", showLanded);
      document.body.classList.toggle("is-hero-settled", showLanded);
      document.body.classList.toggle("is-hero-hint-hide", progress > 0.04 && !showLanded);

      var videoProgress = Math.min(progress / scrubUntil, 1);
      targetTime = videoProgress * maxVideoTime();
      queueHeroTime();
    }

    function markReady() {
      ready = true;
      heroVideo.pause();
      displayTime = heroVideo.currentTime || 0;
      syncHeroIntro();
    }

    function armHeroIntro() {
      if (reduceMotion.matches) {
        document.body.classList.remove("is-hero-scrubbing");
        document.body.classList.add("is-hero-settled");
        document.body.classList.add("is-hero-landed");
        return;
      }
      loadHeroSrc();
      heroVideo.pause();
      if (heroVideo.readyState >= 1) markReady();
      else heroVideo.addEventListener("loadeddata", markReady, { once: true });
      var unlock = heroVideo.play();
      if (unlock && unlock.then) {
        unlock.then(function () {
          heroVideo.pause();
          markReady();
        }).catch(function () {
          markReady();
        });
      }
      syncHeroIntro();
    }

    armHeroIntro();
    window.addEventListener("scroll", syncHeroIntro, { passive: true });
    window.addEventListener("resize", syncHeroIntro);
    phoneHero.addEventListener("change", function () {
      var keep = displayTime || heroVideo.currentTime || 0;
      loadHeroSrc();
      heroVideo.addEventListener("loadeddata", function () {
        targetTime = keep;
        displayTime = keep;
        markReady();
      }, { once: true });
    });
    reduceMotion.addEventListener("change", armHeroIntro);
    if (deepLink) {
      document.body.classList.remove("is-hero-scrubbing");
      document.body.classList.add("is-hero-settled");
      document.body.classList.add("is-hero-landed");
    } else {
      document.body.classList.add("is-hero-scrubbing");
    }
  }

  var video = document.getElementById("tour");
  var play = document.getElementById("play");
  var card = document.querySelector(".video-card");
  var desktopPoster = video.poster;
  var phone = window.matchMedia("(max-width: 760px)");
  function setTourPoster() {
    video.poster = phone.matches ? video.dataset.phonePoster : desktopPoster;
  }
  setTourPoster();
  phone.addEventListener("change", setTourPoster);
  function showPoster() {
    card.classList.remove("is-playing");
    video.controls = false;
  }
  play.addEventListener("click", function () {
    video.controls = true;
    card.classList.add("is-playing");
    video.play().catch(showPoster);
  });
  video.addEventListener("ended", function () {
    showPoster();
    video.load();
  });

  var sum = document.getElementById("sum");
  var out = document.getElementById("out");
  function digits(value) {
    return String(value || "").replace(/\D/g, "");
  }
  function grouped(value) {
    return digits(value).replace(/\B(?=(\d{3})+(?!\d))/g, english ? "," : " ");
  }
  function renderCalc() {
    var amount = parseInt(digits(sum.value), 10);
    if (!amount) {
      out.textContent = "—";
      return;
    }
    var projected = Math.round(amount * DONE / NOW);
    out.textContent = "€" + grouped(projected).replace(/ /g, "\u00a0");
  }
  sum.addEventListener("input", function () {
    var caret = sum.value.length;
    sum.value = grouped(sum.value);
    renderCalc();
    if (document.activeElement === sum) {
      var next = Math.min(caret, sum.value.length);
      sum.setSelectionRange(next, next);
    }
  });
  renderCalc();

  var dialog = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxOpenedAt = 0;
  document.querySelectorAll(".plan-hit").forEach(function (button) {
    button.addEventListener("click", function () {
      lightboxImg.src = button.getAttribute("data-full");
      lightboxImg.alt = button.getAttribute("data-alt") || "";
      lightboxOpenedAt = Date.now();
      dialog.showModal();
      var stage = lightboxImg.parentElement;
      if (stage) stage.scrollTop = 0;
    });
  });
  document.getElementById("lightboxClose").addEventListener("click", function () {
    dialog.close();
  });
  dialog.addEventListener("click", function (event) {
    if (Date.now() - lightboxOpenedAt < 350) return;
    if (event.target === dialog) dialog.close();
  });

  var track = document.getElementById("plansTrack");
  var dotsWrap = document.getElementById("plansDots");
  var prev = document.getElementById("plansPrev");
  var next = document.getElementById("plansNext");
  if (track && dotsWrap && prev && next) {
    var slides = Array.prototype.slice.call(track.querySelectorAll(".plans-slide"));
    var index = 0;
    slides.forEach(function (_, i) {
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "plans-dot" + (i === 0 ? " is-on" : "");
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", (english ? "Floor plan " : "Планировка ") + (i + 1));
      dot.addEventListener("click", function () { go(i); });
      dotsWrap.appendChild(dot);
    });
    var dots = Array.prototype.slice.call(dotsWrap.children);
    function go(i) {
      index = (i + slides.length) % slides.length;
      track.scrollTo({ left: slides[index].offsetLeft - track.offsetLeft, behavior: "smooth" });
      dots.forEach(function (dot, n) { dot.classList.toggle("is-on", n === index); });
    }
    function sync() {
      var nearest = 0;
      var best = Infinity;
      slides.forEach(function (slide, i) {
        var d = Math.abs(slide.offsetLeft - track.offsetLeft - track.scrollLeft);
        if (d < best) { best = d; nearest = i; }
      });
      index = nearest;
      dots.forEach(function (dot, n) { dot.classList.toggle("is-on", n === index); });
    }
    prev.addEventListener("click", function () { go(index - 1); });
    next.addEventListener("click", function () { go(index + 1); });
    track.addEventListener("scroll", sync, { passive: true });
  }
})();
