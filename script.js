/* ============================================================================
   CUSTOMIZATION — EDIT THESE VALUES
   ============================================================================ */

// Optional name greeting shown gently above the constellation (leave "" to hide)
const RECIPIENT_NAME = "";

// Opening title/message shown beneath the constellation before Star 1 is tapped
const INITIAL_PROMPT = "Tap on the glowing star";

// The 4 sequential messages revealed as each star is tapped
const STAR_MESSAGES = [
  "I know we haven't known each other for very long...",
  "...but you've been on my mind way more than I expected.",
  "I really want to get to know you properly, not just in passing.",
  "And I'd love to do that as more than just friends.",
];

// Post-response copy
const RESPONSE_MESSAGES = {
  yes: "You just made my whole week.",
  slow: "Totally fair — I'd still really love getting to know you at our own pace.",
};

// Replace with your Instagram DM, WhatsApp, or preferred chat URL
const CHAT_LINK = "YOUR_CHAT_LINK_HERE";

// Replace with your Discord channel webhook URL to receive a silent response alert
const DISCORD_WEBHOOK_URL = "https://discord.com/api/webhooks/1579066538781184030/vugRvYh_rATO0qe7MV3ozHRCQSaQqvcxEfbmvVLOEOQizbonCrIjxsBPaNz5psY0rkss";

/* ============================================================================
   BACKGROUND STARFIELD CANVAS
   ============================================================================ */

const canvas = document.getElementById("sky-canvas");
const ctx = canvas.getContext("2d");

const STAR_COUNT = 90;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let viewportWidth = window.innerWidth;
let viewportHeight = window.innerHeight;
let dpr = window.devicePixelRatio || 1;

const pointer = {
  targetX: 0,
  targetY: 0,
  currentX: 0,
  currentY: 0,
};

let bgStars = [];
let shootingStars = [];
let starlightBursts = [];

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function createBackgroundStars() {
  const palette = [
    "254, 243, 199", // warm starlight (#fef3c7)
    "248, 250, 252", // soft white
    "219, 234, 254", // cool midnight star
  ];

  bgStars = Array.from({ length: STAR_COUNT }, () => {
    const depth = randomBetween(0.2, 1);
    return {
      x: Math.random() * viewportWidth,
      y: Math.random() * viewportHeight,
      radius: randomBetween(0.55, 1.55) * (0.65 + depth * 0.45),
      baseAlpha: randomBetween(0.18, 0.72),
      twinkleSpeed: randomBetween(0.0005, 0.0018),
      twinklePhase: Math.random() * Math.PI * 2,
      driftX: randomBetween(-0.015, 0.015) * depth,
      driftY: randomBetween(-0.025, -0.006) * depth,
      depth,
      color: palette[Math.floor(Math.random() * palette.length)],
    };
  });
}

function resizeCanvas() {
  viewportWidth = window.innerWidth;
  viewportHeight = window.innerHeight;
  dpr = window.devicePixelRatio || 1;

  canvas.width = Math.floor(viewportWidth * dpr);
  canvas.height = Math.floor(viewportHeight * dpr);
  canvas.style.width = `${viewportWidth}px`;
  canvas.style.height = `${viewportHeight}px`;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (bgStars.length === 0) {
    createBackgroundStars();
  } else {
    bgStars.forEach((star) => {
      if (star.x > viewportWidth) star.x = Math.random() * viewportWidth;
      if (star.y > viewportHeight) star.y = Math.random() * viewportHeight;
    });
  }
}

function spawnShootingStar(delayMs = 0) {
  setTimeout(() => {
    const startX = randomBetween(viewportWidth * 0.12, viewportWidth * 0.55);
    const startY = randomBetween(viewportHeight * 0.08, viewportHeight * 0.28);
    const speed = randomBetween(8, 11);
    const angle = randomBetween(0.45, 0.65);

    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length: randomBetween(75, 115),
      life: 0,
      maxLife: randomBetween(48, 66),
    });
  }, delayMs);
}

function spawnStarlightBurst() {
  const originX = viewportWidth * 0.5;
  const originY = viewportHeight * 0.36;
  const particleCount = 22;

  for (let i = 0; i < particleCount; i += 1) {
    const angle = (Math.PI * 2 * i) / particleCount + randomBetween(-0.12, 0.12);
    const speed = randomBetween(0.45, 1.85);
    starlightBursts.push({
      x: originX + randomBetween(-18, 18),
      y: originY + randomBetween(-14, 14),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.15,
      radius: randomBetween(0.9, 2.1),
      life: 0,
      maxLife: randomBetween(68, 105),
    });
  }
}

function triggerCelebrationSky() {
  if (prefersReducedMotion) return;
  spawnShootingStar(80);
  spawnShootingStar(520);
  spawnStarlightBurst();
}

function renderSky(timestamp) {
  ctx.clearRect(0, 0, viewportWidth, viewportHeight);

  // Smooth parallax easing
  pointer.currentX += (pointer.targetX - pointer.currentX) * 0.04;
  pointer.currentY += (pointer.targetY - pointer.currentY) * 0.04;

  // Draw gently twinkling background stars
  for (let i = 0; i < bgStars.length; i += 1) {
    const star = bgStars[i];

    if (!prefersReducedMotion) {
      star.x += star.driftX;
      star.y += star.driftY;

      if (star.x < -4) star.x = viewportWidth + 4;
      if (star.x > viewportWidth + 4) star.x = -4;
      if (star.y < -4) star.y = viewportHeight + 4;
      if (star.y > viewportHeight + 4) star.y = -4;
    }

    const twinkle = prefersReducedMotion
      ? 1
      : 0.65 + 0.35 * Math.sin(timestamp * star.twinkleSpeed + star.twinklePhase);

    const alpha = Math.max(0.08, Math.min(1, star.baseAlpha * twinkle));
    const px = star.x + pointer.currentX * star.depth * 14;
    const py = star.y + pointer.currentY * star.depth * 14;

    ctx.beginPath();
    ctx.arc(px, py, star.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${star.color}, ${alpha.toFixed(3)})`;
    ctx.fill();
  }

  // Draw graceful shooting stars (triggered on "Yes")
  for (let i = shootingStars.length - 1; i >= 0; i -= 1) {
    const s = shootingStars[i];
    s.x += s.vx;
    s.y += s.vy;
    s.life += 1;

    const progress = s.life / s.maxLife;
    const alpha = progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.2) / 0.8);

    const mag = Math.hypot(s.vx, s.vy);
    const tailX = s.x - (s.vx / mag) * s.length;
    const tailY = s.y - (s.vy / mag) * s.length;

    const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
    grad.addColorStop(0, `rgba(254, 243, 199, ${(alpha * 0.92).toFixed(3)})`);
    grad.addColorStop(0.35, `rgba(254, 243, 199, ${(alpha * 0.38).toFixed(3)})`);
    grad.addColorStop(1, "rgba(254, 243, 199, 0)");

    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(tailX, tailY);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(s.x, s.y, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(254, 243, 199, ${(alpha * 0.95).toFixed(3)})`;
    ctx.fill();

    if (s.life >= s.maxLife) {
      shootingStars.splice(i, 1);
    }
  }

  // Draw soft expanding starlight burst particles
  for (let i = starlightBursts.length - 1; i >= 0; i -= 1) {
    const p = starlightBursts[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.985;
    p.vy *= 0.985;
    p.life += 1;

    const progress = p.life / p.maxLife;
    const alpha = Math.sin(progress * Math.PI) * 0.72;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(254, 243, 199, ${Math.max(0, alpha).toFixed(3)})`;
    ctx.fill();

    if (p.life >= p.maxLife) {
      starlightBursts.splice(i, 1);
    }
  }

  requestAnimationFrame(renderSky);
}

/* ============================================================================
   INTERACTIVE CONSTELLATION & NARRATIVE FLOW
   ============================================================================ */

const greetingEl = document.getElementById("greeting");
const ambientGlowEl = document.querySelector(".ambient-glow");
const constellationWrapEl = document.getElementById("constellation-wrap");
const constellationSvgEl = document.getElementById("constellation-svg");
const messageStageEl = document.getElementById("message-stage");
const finalRevealEl = document.getElementById("final-reveal");
const postResponseEl = document.getElementById("post-response");
const responseTextEl = document.getElementById("response-text");
const messageLinkEl = document.getElementById("message-link");
const introPromptEl = document.getElementById("intro-prompt");
const btnYesEl = document.getElementById("btn-yes");
const btnSlowEl = document.getElementById("btn-slow");

const starNodes = Array.from(document.querySelectorAll(".star-node"));
const constellationLines = [
  document.getElementById("line-1"),
  document.getElementById("line-2"),
  document.getElementById("line-3"),
];
const storyLines = STAR_MESSAGES.map((_, idx) => document.getElementById(`story-line-${idx}`));

let activeStarIndex = 0;
let hasResponded = false;

function initializeScene() {
  // Optional recipient greeting
  const cleanName = RECIPIENT_NAME.trim();
  if (cleanName) {
    greetingEl.textContent = `For ${cleanName}`;
    greetingEl.classList.remove("is-hidden");
  }

  // Populate opening prompt, star lines, and chat link
  if (introPromptEl) {
    introPromptEl.textContent = INITIAL_PROMPT;
  }

  storyLines.forEach((el, idx) => {
    if (el) {
      el.textContent = STAR_MESSAGES[idx] || "";
    }
  });

  if (messageLinkEl) {
    messageLinkEl.href = CHAT_LINK;
  }

  // Initialize exact dash lengths for smooth stroke-dashoffset drawing
  constellationLines.forEach((line) => {
    if (!line) return;
    const length = line.getTotalLength();
    line.style.strokeDasharray = `${length}`;
    line.style.strokeDashoffset = `${length}`;
  });
}

function handleStarActivate(index) {
  if (index !== activeStarIndex) return;

  // Fade out opening prompt when Star 1 is tapped
  if (index === 0 && introPromptEl) {
    introPromptEl.classList.remove("is-visible");
    introPromptEl.classList.add("is-exiting");
  }

  // Lock tapped star into steady warm glow
  const currentStar = starNodes[index];
  currentStar.classList.remove("is-active");
  currentStar.classList.add("is-lit");
  currentStar.setAttribute("tabindex", "-1");
  currentStar.setAttribute("aria-disabled", "true");

  // Fade out previous story line
  if (index > 0 && storyLines[index - 1]) {
    storyLines[index - 1].classList.remove("is-visible");
    storyLines[index - 1].classList.add("is-exiting");
  }

  // Fade in new story line with upward drift
  if (storyLines[index]) {
    storyLines[index].classList.add("is-visible");
  }

  // Draw constellation line from previous star to newly tapped star
  if (index >= 1 && constellationLines[index - 1]) {
    constellationLines[index - 1].classList.add("is-drawn");
  }

  // Advance to next star or trigger final reveal
  if (index < starNodes.length - 1) {
    activeStarIndex = index + 1;
    const nextStar = starNodes[activeStarIndex];
    nextStar.classList.remove("is-dim");
    nextStar.classList.add("is-active");
    nextStar.setAttribute("tabindex", "0");
    nextStar.setAttribute("aria-disabled", "false");
  } else {
    activeStarIndex = starNodes.length;
    scheduleFinalReveal();
  }
}

function scheduleFinalReveal() {
  setTimeout(() => {
    // Brighten constellation and gently shift it upward to make room
    constellationSvgEl.classList.add("is-radiant");
    constellationWrapEl.classList.add("is-shifted");
    ambientGlowEl.classList.add("is-brightened");

    // Softly clear greeting and 4th story line before showing the question
    if (!greetingEl.classList.contains("is-hidden")) {
      greetingEl.classList.add("is-faded");
    }
    messageStageEl.classList.add("is-hidden");

    setTimeout(() => {
      finalRevealEl.classList.add("is-visible");
      finalRevealEl.setAttribute("aria-hidden", "false");
    }, 260);
  }, 1800);
}

async function sendDiscordNotification(choice) {
  if (!DISCORD_WEBHOOK_URL || DISCORD_WEBHOOK_URL === "YOUR_DISCORD_WEBHOOK_URL") {
    return;
  }

  const timestamp = new Date().toLocaleString();
  const payload = {
    content: `✨ **The Midnight Constellation**\n**Response:** ${choice}\n**Time:** ${timestamp}`,
  };

  try {
    await fetch(DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    // Fail silently so network/CORS issues never interrupt the UI
  }
}

function handleChoice(choice) {
  if (hasResponded) return;
  hasResponded = true;

  if (choice === "yes") {
    triggerCelebrationSky();
    responseTextEl.textContent = RESPONSE_MESSAGES.yes;
  } else {
    responseTextEl.textContent = RESPONSE_MESSAGES.slow;
  }

  finalRevealEl.classList.remove("is-visible");
  finalRevealEl.classList.add("is-exiting");
  finalRevealEl.setAttribute("aria-hidden", "true");

  setTimeout(() => {
    postResponseEl.classList.add("is-visible");
    postResponseEl.setAttribute("aria-hidden", "false");
  }, 360);
}

/* ============================================================================
   EVENT LISTENERS & STARTUP
   ============================================================================ */

starNodes.forEach((starEl, index) => {
  starEl.addEventListener("click", () => handleStarActivate(index));
  starEl.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleStarActivate(index);
    }
  });
});

btnYesEl.addEventListener("click", () => {
  if (hasResponded) return;
  sendDiscordNotification("Yes");
  handleChoice("yes");
});

btnSlowEl.addEventListener("click", () => {
  if (hasResponded) return;
  sendDiscordNotification("Let's take it slow");
  handleChoice("slow");
});

// Subtle parallax tracking on pointer movement
window.addEventListener(
  "pointermove",
  (event) => {
    const normX = (event.clientX / viewportWidth - 0.5) * 2;
    const normY = (event.clientY / viewportHeight - 0.5) * 2;
    pointer.targetX = normX;
    pointer.targetY = normY;
  },
  { passive: true }
);

window.addEventListener("resize", resizeCanvas, { passive: true });

resizeCanvas();
initializeScene();
requestAnimationFrame(renderSky);
