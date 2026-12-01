const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");

menuToggle?.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  siteNav?.classList.toggle("is-open", !isExpanded);
});

siteNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle?.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("is-open");
  });
});

document.querySelectorAll("img.feature-screenshot").forEach((image) => {
  const media = image.parentElement;
  const updatePlaceholder = () => {
    const hasScreenshot = image.naturalWidth > 1;
    media.classList.toggle("has-screenshot", hasScreenshot);
    image.setAttribute("aria-hidden", String(!hasScreenshot));
  };

  image.addEventListener("load", updatePlaceholder);
  if (image.complete) updatePlaceholder();
});

// "View CV" points at assets/cv.pdf. Until that file exists, show the button as
// "coming soon" instead of sending recruiters to a 404.
const cvLink = document.querySelector("[data-cv-link]");
if (cvLink) {
  const markCvMissing = () => {
    cvLink.setAttribute("aria-disabled", "true");
    cvLink.removeAttribute("href");
    cvLink.textContent = "CV coming soon";
  };
  fetch(cvLink.href, { method: "HEAD" })
    .then((response) => {
      if (!response.ok) markCvMissing();
    })
    .catch(markCvMissing);
}

// Feature walkthrough videos: nothing downloads until a clip scrolls into view.
// Clips autoplay (muted) while visible and pause when scrolled away. For people who
// prefer reduced motion, clips never autoplay — they get a first frame and play controls.
const featureVideos = document.querySelectorAll(".feature-video");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

featureVideos.forEach((video) => {
  const media = video.parentElement;

  video.addEventListener("loadeddata", () => {
    media.classList.add("has-screenshot");
    video.setAttribute("aria-hidden", "false");
  });
  // A missing or broken file leaves the placeholder showing.
  video.addEventListener("error", () => media.classList.remove("has-screenshot"));

  if (prefersReducedMotion) {
    video.controls = true;
    video.preload = "metadata";
    video.load();
    return;
  }

  // Loop progress bar: follows playback each frame while playing, idle while paused.
  media.classList.add("is-autoplay");
  const progress = media.querySelector(".feature-progress");
  if (!progress) return;

  let frame = 0;
  const tick = () => {
    if (video.duration) {
      progress.style.transform = `scaleX(${video.currentTime / video.duration})`;
    }
    frame = requestAnimationFrame(tick);
  };
  video.addEventListener("playing", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  });
  video.addEventListener("pause", () => cancelAnimationFrame(frame));
});

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target: video, isIntersecting }) => {
        if (isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    },
    { threshold: 0.35 },
  );

  featureVideos.forEach((video) => videoObserver.observe(video));
}

// Gift reveal: the wrapped present that covers the page on the first visit of a session.
// The inline script in index.html's <head> adds .gift-pending before the first paint; this
// part opens it by itself: a short beat closed, then the unwrapping (about 1.9s).
// Reduced motion gets a plain crossfade instead.
const gift = document.querySelector(".gift");
const giftRoot = document.documentElement;

if (gift && giftRoot.classList.contains("gift-pending")) {
  // How long the closed gift stays on screen before it unwraps. The ribbon and bow finish
  // drawing themselves in at about 0.9s, so keep this at least that long.
  const holdClosed = 900;
  // Keep the page out of reach of the keyboard until the gift is out of the way.
  const pageParts = document.querySelectorAll("body > header, body > main, body > footer");
  pageParts.forEach((part) => (part.inert = true));

  const finish = () => {
    giftRoot.classList.remove("gift-pending", "gift-opening");
    pageParts.forEach((part) => (part.inert = false));
    gift.remove();
  };

  const unwrap = () => {
    try {
      sessionStorage.setItem("gift-unwrapped", "1");
    } catch (error) {}

    // The last thing to move: the right paper half, or the whole overlay when fading.
    const last = prefersReducedMotion ? gift : gift.querySelector(".gift-half--right");
    const property = prefersReducedMotion ? "opacity" : "transform";
    let fallback = 0;
    const onEnd = (event) => {
      if (event && (event.target !== last || event.propertyName !== property)) return;
      last.removeEventListener("transitionend", onEnd);
      clearTimeout(fallback);
      finish();
    };
    last.addEventListener("transitionend", onEnd);
    fallback = setTimeout(onEnd, 2600);
    giftRoot.classList.add("gift-opening"); // unlocks scrolling (see styles.css)
    gift.classList.add(prefersReducedMotion ? "is-fading" : "is-opening");
  };

  // Start the beat once the tag's handwriting font is in (or after 400ms at most), and only
  // while the tab is visible: a link opened in a background tab unwraps when it's viewed.
  const fontsReady = Promise.race([document.fonts?.ready, new Promise((resolve) => setTimeout(resolve, 400))]);
  const whenVisible = () =>
    new Promise((resolve) => {
      if (!document.hidden) return resolve();
      document.addEventListener("visibilitychange", function onVisible() {
        if (document.hidden) return;
        document.removeEventListener("visibilitychange", onVisible);
        resolve();
      });
    });

  fontsReady
    .then(whenVisible)
    .then(() => setTimeout(unwrap, holdClosed));
}

// Title highlight: wrap each word of a title in a span numbered left to right,
// so CSS can sweep a highlight across them in order on hover (see .title-word).
// Used on the main title and the project names. The text itself stays in index.html;
// without JS the titles simply have no highlight.
document.querySelectorAll(".hero h1, .project-details h3").forEach((title) => {
  title.classList.add("sweep-title");
  let wordIndex = 0;
  let lastWord = null;
  const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  textNodes.forEach((node) => {
    const fragment = document.createDocumentFragment();
    // Keep each word's trailing space inside its span so the highlight bridges the gap.
    node.textContent.match(/\S+\s*|\s+/g)?.forEach((piece) => {
      if (!piece.trim()) {
        // A space at the start of a text node (e.g. after the accent span) belongs to
        // the previous word, so the highlight doesn't leave a gap there.
        if (lastWord) lastWord.textContent += piece;
        else fragment.append(piece);
        return;
      }
      // Outer span draws the highlight band; the inner span holds the text on a layer
      // above every band, so a band never covers letters from the line above.
      const word = document.createElement("span");
      const text = document.createElement("span");
      word.className = "title-word";
      word.style.setProperty("--i", wordIndex++);
      text.textContent = piece;
      word.append(text);
      fragment.append(word);
      lastWord = text;
    });
    node.replaceWith(fragment);
  });
  title.style.setProperty("--words", wordIndex);
});

// Custom cursor: white dots with mix-blend-mode: difference (see .cursor in styles.css),
// so they invert the text and page under them. Over pictures the dots fade out and the
// normal cursor returns. Mouse/trackpad only; touch devices keep the default.
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const cursor = document.createElement("div");
  cursor.className = "cursor";
  cursor.setAttribute("aria-hidden", "true");

  // Trail: smaller, fainter dots that each chase the one in front. None for reduced motion.
  const trailLength = prefersReducedMotion ? 0 : 10;
  const trail = Array.from({ length: trailLength }, (_, i) => {
    const dot = document.createElement("span");
    const size = 16 - i * 1.2;
    dot.className = "cursor-trail";
    dot.style.width = dot.style.height = `${size}px`;
    dot.style.margin = `${-size / 2}px 0 0 ${-size / 2}px`;
    dot.style.opacity = String(0.55 - i * 0.045);
    cursor.append(dot);
    return dot;
  });
  const head = document.createElement("span");
  head.className = "cursor-dot";
  cursor.append(head);

  document.body.append(cursor);
  document.documentElement.classList.add("has-custom-cursor");

  const interactive = "a, button, .skill-orbs li";
  const media = "img, video, .project-window, .feature-media, .profile-card";
  const target = { x: 0, y: 0 };
  // points[0] is the main dot; the rest are the trail.
  const points = Array.from({ length: trailLength + 1 }, () => ({ x: 0, y: 0 }));
  let frame = 0;

  const render = () => {
    // The main dot eases toward the pointer (snaps with reduced motion); each trail dot
    // eases toward the dot ahead of it.
    let settled = true;
    points.forEach((point, i) => {
      const leader = i === 0 ? target : points[i - 1];
      const ease = i === 0 ? (prefersReducedMotion ? 1 : 0.28) : 0.42;
      point.x += (leader.x - point.x) * ease;
      point.y += (leader.y - point.y) * ease;
      if (Math.abs(target.x - point.x) > 0.1 || Math.abs(target.y - point.y) > 0.1) settled = false;
    });
    head.style.transform = `translate3d(${points[0].x}px, ${points[0].y}px, 0)`;
    trail.forEach((dot, i) => {
      dot.style.transform = `translate3d(${points[i + 1].x}px, ${points[i + 1].y}px, 0)`;
    });
    frame = settled ? 0 : requestAnimationFrame(render);
  };
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(render);
  };

  document.addEventListener("pointermove", (event) => {
    target.x = event.clientX;
    target.y = event.clientY;
    if (!cursor.classList.contains("is-visible")) {
      // First move: start every dot at the pointer instead of sliding in from the corner.
      points.forEach((point) => {
        point.x = target.x;
        point.y = target.y;
      });
      cursor.classList.add("is-visible");
    }
    queue();
  });
  document.addEventListener("pointerover", (event) => {
    const overMedia = Boolean(event.target.closest(media));
    cursor.classList.toggle("is-over-media", overMedia);
    cursor.classList.toggle("is-hovering", !overMedia && Boolean(event.target.closest(interactive)));
  });
  document.documentElement.addEventListener("pointerleave", () => cursor.classList.remove("is-visible"));
  document.addEventListener("pointerdown", () => cursor.classList.add("is-pressed"));
  document.addEventListener("pointerup", () => cursor.classList.remove("is-pressed"));
}

// A hello for anyone who opens the console.
console.log(
  "%cHey, you found the source 👋%c\nI'm G — this site is hand-built with plain HTML, CSS & JS.\nLike what you see? Let's build stuff: https://github.com/gift-perez",
  "font: 700 16px/1.6 Manrope, sans-serif; color: #f5a524;",
  "font: 13px/1.6 'DM Sans', sans-serif; color: inherit;",
);
