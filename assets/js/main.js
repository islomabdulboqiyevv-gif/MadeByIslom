// Theme toggle + presentation generator logic
(function () {
  const THEME_KEY = "madebyislom_theme";
  const root = document.documentElement;
  const toggleBtn = document.getElementById("themeToggle");

  function applyTheme(theme) {
    root.classList.remove("theme-dark", "theme-light");
    root.classList.add(theme === "light" ? "theme-light" : "theme-dark");
    if (toggleBtn) {
      toggleBtn.textContent = theme === "light" ? "🌙" : "☀️";
    }
  }

  function detectInitialTheme() {
    try {
      const stored = localStorage.getItem(THEME_KEY);
      if (stored === "light" || stored === "dark") return stored;
    } catch (e) {
      // ignore
    }
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      return "light";
    }
    return "dark";
  }

  let currentTheme = detectInitialTheme();
  applyTheme(currentTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      currentTheme = currentTheme === "light" ? "dark" : "light";
      applyTheme(currentTheme);
      try {
        localStorage.setItem(THEME_KEY, currentTheme);
      } catch (e) {
        // ignore
      }
    });
  }

  // --- Presentation generator ---

  const topicInput = document.getElementById("topicInput");
  const styleSelect = document.getElementById("styleSelect");
  const slideCountInput = document.getElementById("slideCount");
  const generateBtn = document.getElementById("generateBtn");
  const slidesContainer = document.getElementById("slidesContainer");
  const funFactText = document.getElementById("funFactText");
  const refreshFactBtn = document.getElementById("refreshFactBtn");
  const downloadPdfBtn = document.getElementById("downloadPdfBtn");
  const downloadPptBtn = document.getElementById("downloadPptBtn");
  const prevSlideBtn = document.getElementById("prevSlideBtn");
  const nextSlideBtn = document.getElementById("nextSlideBtn");
  const playPauseBtn = document.getElementById("playPauseBtn");
  const dotsContainer = document.getElementById("slideshowDots");

  const funFacts = [
    "If you could drive a car straight up, you would reach space in just about one hour.",
    "Octopuses have three hearts and blue blood.",
    "Bananas are berries, but strawberries are not.",
    "There are more possible chess games than atoms in the known universe.",
    "Honey never spoils — archaeologists have eaten honey that is thousands of years old.",
    "The Eiffel Tower can be 15 cm taller during the summer due to thermal expansion.",
    "Some metals, like gallium, can melt in your hand because of your body heat.",
    "Lightning is hotter than the surface of the sun.",
    "A day on Venus is longer than a year on Venus.",
    "Sharks existed before trees appeared on Earth."
  ];

  function randomItem(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function setLoading(isLoading) {
    if (!generateBtn) return;
    if (isLoading) {
      generateBtn.classList.add("is-loading");
      generateBtn.disabled = true;
    } else {
      generateBtn.classList.remove("is-loading");
      generateBtn.disabled = false;
    }
  }

  function normaliseTopic(topic) {
    return topic.trim().replace(/\s+/g, " ");
  }

  function deriveSubject(topic) {
    const t = topic.toLowerCase();
    if (/photosynthesis|cell|dna|ecosystem|bacteria|plant|animal/.test(t)) return "Biology";
    if (/force|motion|energy|velocity|planet|gravity|solar|light|electric/.test(t)) return "Physics";
    if (/chemical|atom|molecule|reaction|acid|base|periodic/.test(t)) return "Chemistry";
    if (/war|revolution|ancient|empire|civilization|president|king|dynasty/.test(t)) return "History";
    if (/algebra|geometry|equation|graph|function|fraction|probability/.test(t)) return "Mathematics";
    return "General Studies";
  }

  function buildImageUrl(topic, index) {
    const base = normaliseTopic(topic) || "education";
    const encoded = encodeURIComponent(`${base},school,learning`);
    // Unsplash source is open and does not require an API key.
    return `https://source.unsplash.com/featured/1200x675/?${encoded}&sig=${index}`;
  }

  function buildVideoUrl(topic) {
    const base = normaliseTopic(topic) || "science for kids";
    const encoded = encodeURIComponent(`${base} short educational`);
    return `https://www.youtube.com/results?search_query=${encoded}`;
  }

  function buildSlideOutline(topic, count) {
    const subject = deriveSubject(topic);
    const slides = [];
    const cleanTopic = normaliseTopic(topic);

    slides.push({
      title: `${cleanTopic} – Overview`,
      bullets: [
        `Define what ${cleanTopic.toLowerCase()} means in simple school-friendly language.`,
        `Explain why ${cleanTopic.toLowerCase()} is important in everyday life or science.`,
        `Introduce how this topic connects to ${subject.toLowerCase()}.`
      ],
      emphasis: true,
      icon: "📘",
      label: "Introduction"
    });

    slides.push({
      title: `Key facts about ${cleanTopic}`,
      bullets: [
        "List 3–4 core facts or ideas students must remember.",
        "Highlight one fact with a real-world example.",
        "Use simple numbers, dates, or comparisons where helpful."
      ],
      icon: "⭐",
      label: "Main ideas"
    });

    slides.push({
      title: `${cleanTopic} in real life`,
      bullets: [
        "Describe where we see this topic in the real world or in school experiments.",
        "Give one example from daily life or technology.",
        "Ask one short question that makes students think."
      ],
      icon: "🌍",
      label: "Real world"
    });

    slides.push({
      title: `Visualising ${cleanTopic}`,
      bullets: [
        "Suggest one simple diagram or sketch that explains the idea.",
        "Describe labels or arrows you would add to the diagram.",
        "Mention colours or symbols that make the picture easy to read."
      ],
      icon: "🖼️",
      label: "Diagram"
    });

    slides.push({
      title: `Mini quiz – ${cleanTopic}`,
      bullets: [
        "Write 1–2 quick multiple-choice questions.",
        "Add one true/false question.",
        "Include one open question students answer in their notebook."
      ],
      icon: "❓",
      label: "Check understanding"
    });

    slides.push({
      title: `Fun fact about ${cleanTopic}`,
      bullets: [
        "Share one surprising or weird fact connected to the topic.",
        "Explain why this fact is memorable for students.",
        "Encourage students to find one more fun fact at home."
      ],
      icon: "🎉",
      label: "Fun fact"
    });

    slides.push({
      title: `${cleanTopic} – Summary`,
      bullets: [
        "Repeat the 3 biggest ideas from the lesson.",
        "Connect the topic back to everyday life or another subject.",
        "Add one final sentence that motivates students to learn more."
      ],
      emphasis: true,
      icon: "✅",
      label: "Recap"
    });

    while (slides.length > count) {
      slides.pop();
    }
    return slides.slice(0, count);
  }

  // Slideshow state
  let currentIndex = 0;
  let currentSlides = [];
  let autoplay = true;
  const AUTOPLAY_DELAY = 7000;
  let autoplayTimer = null;

  function createSlideFrame(slide, index, total, style, topic) {
    const frame = document.createElement("section");
    frame.className = "slide-frame";
    frame.dataset.index = String(index);

    const media = document.createElement("div");
    media.className = "slide-media";
    const img = document.createElement("img");
    img.loading = "lazy";
    img.alt = `${topic} illustration`;
    img.src = buildImageUrl(topic, index);
    const overlay = document.createElement("div");
    overlay.className = "slide-media-overlay";
    const videoLink = document.createElement("a");
    videoLink.className = "slide-video-link";
    videoLink.href = buildVideoUrl(topic);
    videoLink.target = "_blank";
    videoLink.rel = "noopener noreferrer";
    const videoIcon = document.createElement("span");
    videoIcon.className = "slide-video-link-icon";
    videoIcon.textContent = "▶";
    const videoText = document.createElement("span");
    videoText.textContent = "Watch a short video";
    videoLink.appendChild(videoIcon);
    videoLink.appendChild(videoText);

    media.appendChild(img);
    media.appendChild(overlay);
    media.appendChild(videoLink);

    const content = document.createElement("div");
    content.className = "slide-content";

    const header = document.createElement("div");
    header.className = "slide-card-header";

    const title = document.createElement("h3");
    title.className = "slide-title";
    title.textContent = slide.title;

    const indexEl = document.createElement("span");
    indexEl.className = "slide-index";
    indexEl.textContent = `Slide ${index + 1} of ${total}`;

    header.appendChild(title);
    header.appendChild(indexEl);

    const body = document.createElement("div");
    body.className = "slide-body";

    const list = document.createElement("ul");
    list.className = "slide-bullets";
    slide.bullets.forEach((b) => {
      const li = document.createElement("li");
      li.textContent = b;
      list.appendChild(li);
    });

    const tag = document.createElement("div");
    tag.className = "slide-tag";
    if (slide.emphasis && style !== "simple") {
      tag.classList.add("slide-card-emphasis");
    }
    const icon = document.createElement("span");
    icon.className = "slide-tag-icon";
    icon.textContent = slide.icon || "📌";
    const label = document.createElement("span");
    label.textContent = slide.label || "Slide";
    tag.appendChild(icon);
    tag.appendChild(label);

    body.appendChild(list);
    body.appendChild(tag);

    content.appendChild(header);
    content.appendChild(body);

    frame.appendChild(media);
    frame.appendChild(content);

    return frame;
  }

  function clearAutoplayTimer() {
    if (autoplayTimer) {
      window.clearTimeout(autoplayTimer);
      autoplayTimer = null;
    }
  }

  function scheduleNextSlide() {
    clearAutoplayTimer();
    if (!autoplay || currentSlides.length <= 1) return;
    autoplayTimer = window.setTimeout(() => {
      goToSlide(currentIndex + 1, "right");
    }, AUTOPLAY_DELAY);
  }

  function updateDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = "";
    currentSlides.forEach((_, idx) => {
      const dot = document.createElement("div");
      dot.className = "slideshow-dot";
      if (idx === currentIndex) {
        dot.classList.add("is-active");
      }
      dotsContainer.appendChild(dot);
    });
  }

  function goToSlide(targetIndex, direction) {
    if (!slidesContainer || !currentSlides.length) return;
    const total = currentSlides.length;
    const newIndex = (targetIndex + total) % total;
    if (newIndex === currentIndex) return;

    const previousIndex = currentIndex;
    currentIndex = newIndex;

    const frames = Array.from(slidesContainer.querySelectorAll(".slide-frame"));
    const outgoing = frames[previousIndex];
    const incoming = frames[newIndex];

    frames.forEach((f) => f.classList.remove("is-active", "is-exiting-left", "is-exiting-right"));

    if (outgoing) {
      outgoing.classList.add(direction === "left" ? "is-exiting-left" : "is-exiting-right");
    }
    if (incoming) {
      incoming.classList.add("is-active");
    }

    if (dotsContainer) {
      const dots = Array.from(dotsContainer.querySelectorAll(".slideshow-dot"));
      dots.forEach((d, idx) => {
        d.classList.toggle("is-active", idx === currentIndex);
        if (idx < currentIndex) {
          d.classList.add("was-active");
        }
      });
    }

    scheduleNextSlide();
  }

  function renderSlides(outline, style, topic) {
    if (!slidesContainer) return;
    slidesContainer.innerHTML = "";
    currentSlides = outline;
    currentIndex = 0;

    outline.forEach((slide, index) => {
      const frame = createSlideFrame(slide, index, outline.length, style, topic);
      if (index === 0) {
        frame.classList.add("is-active");
      }
      slidesContainer.appendChild(frame);
    });

    updateDots();
    scheduleNextSlide();
  }
  function generatePresentation() {
    if (!topicInput || !slidesContainer) return;

    const rawTopic = topicInput.value;
    const topic = normaliseTopic(rawTopic);
    if (!topic) {
      topicInput.focus();
      topicInput.classList.add("card-pulse");
      setTimeout(() => topicInput.classList.remove("card-pulse"), 450);
      return;
    }

    const style = styleSelect ? styleSelect.value : "simple";
    let slideCount = parseInt(slideCountInput?.value || "7", 10);
    if (Number.isNaN(slideCount)) slideCount = 7;
    slideCount = Math.min(Math.max(slideCount, 4), 12);

    setLoading(true);

    // OPTIONAL: replace this section with a real AI API call.
    // Example structure:
    // fetch("YOUR_API_ENDPOINT", { method: "POST", body: JSON.stringify({ topic, style, slideCount }) })
    //   .then((res) => res.json())
    //   .then((data) => renderSlides(data.slides));

    const outline = buildSlideOutline(topic, slideCount);
    renderSlides(outline, style, topic);

    const subject = deriveSubject(topic);
    if (funFactText) {
      const baseFact = randomItem(funFacts);
      funFactText.textContent = `${baseFact} This connects to ${subject.toLowerCase()} and our topic “${topic}”.`;
    }

    setTimeout(() => setLoading(false), 150);
  }

  function generateRandomFactOnly() {
    if (!funFactText) return;
    const topic = topicInput ? normaliseTopic(topicInput.value || "") : "";
    const subject = topic ? deriveSubject(topic) : "science";
    const baseFact = randomItem(funFacts);
    funFactText.textContent = `${baseFact} It’s a cool connection to ${subject.toLowerCase()}.`;
  }

  function downloadPdf() {
    // Rely on print styles to create a clean PDF of the slides section.
    window.print();
  }

  function downloadPpt() {
    if (typeof PptxGenJS === "undefined") {
      alert("PowerPoint export requires the PPTX library, which could not be loaded.");
      return;
    }
    const pptx = new PptxGenJS();
    const slides = slidesContainer
      ? Array.from(slidesContainer.querySelectorAll(".slide-frame"))
      : [];
    if (!slides.length) {
      alert("Generate a presentation before exporting to PowerPoint.");
      return;
    }

    slides.forEach((card, idx) => {
      const slide = pptx.addSlide();
      const titleEl = card.querySelector(".slide-title");
      const bulletEls = card.querySelectorAll(".slide-bullets li");

      const title = titleEl ? titleEl.textContent || "" : `Slide ${idx + 1}`;
      const bullets = Array.from(bulletEls).map((li) => li.textContent || "");

      slide.addText(title, {
        x: 0.5,
        y: 0.5,
        w: 9,
        h: 1,
        fontSize: 26,
        bold: true
      });

      slide.addText(
        bullets.map((b) => `• ${b}`).join("\n"),
        {
          x: 0.8,
          y: 1.4,
          w: 8,
          h: 4,
          fontSize: 18,
          lineSpacingMultiple: 1.1
        }
      );
    });

    const topic = topicInput ? normaliseTopic(topicInput.value || "Presentation") : "Presentation";
    const safeName = topic.replace(/[^a-z0-9\-_]+/gi, "_").slice(0, 60) || "presentation";
    pptx.writeFile(`${safeName}.pptx`);
  }

  if (generateBtn) {
    generateBtn.addEventListener("click", generatePresentation);
  }
  if (topicInput) {
    topicInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        generatePresentation();
      }
    });
  }
  if (refreshFactBtn) {
    refreshFactBtn.addEventListener("click", generateRandomFactOnly);
  }
  if (downloadPdfBtn) {
    downloadPdfBtn.addEventListener("click", downloadPdf);
  }
  if (downloadPptBtn) {
    downloadPptBtn.addEventListener("click", downloadPpt);
  }
  if (prevSlideBtn) {
    prevSlideBtn.addEventListener("click", () => {
      autoplay = false;
      if (playPauseBtn) playPauseBtn.textContent = "Play";
      goToSlide(currentIndex - 1, "left");
    });
  }
  if (nextSlideBtn) {
    nextSlideBtn.addEventListener("click", () => {
      autoplay = false;
      if (playPauseBtn) playPauseBtn.textContent = "Play";
      goToSlide(currentIndex + 1, "right");
    });
  }
  if (playPauseBtn) {
    playPauseBtn.addEventListener("click", () => {
      autoplay = !autoplay;
      playPauseBtn.textContent = autoplay ? "Pause" : "Play";
      if (autoplay) {
        scheduleNextSlide();
      } else {
        clearAutoplayTimer();
      }
    });
  }
})();
