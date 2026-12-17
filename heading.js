(() => {
  // src/DecryptedText.js
  function DecryptedText(heading, options) {
    const {
      text,
      animateOn,
      effect,
      sequential,
      revealDirection,
      speed,
      maxIterations,
      hoverRadius,
      scrambleColor,
      loop,
      loopDelay,
      useOriginalCharsOnly,
      characters,
      className,
      encryptedClassName
    } = options;
    const words = [...heading.querySelectorAll("[data-decrypt]")];
    if (!words.length || effect !== "scramble") return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const alphabet = Array.from(useOriginalCharsOnly ? text.replace(/\s/g, "") : characters);
    const slots = [];
    heading.style.setProperty("--scramble", scrambleColor);
    const readable = document.createElement("span");
    readable.className = "sr";
    readable.textContent = text + " ";
    heading.prepend(readable);
    for (const word of words) {
      word.setAttribute("aria-hidden", "true");
      const slotsForWord = Array.from(word.textContent, (letter) => {
        const slot = document.createElement("span");
        slot.className = className;
        slot.textContent = letter;
        const code = document.createElement("span");
        code.className = "scramble-glyph";
        slot.append(code);
        slots.push({ slot, code });
        return slot;
      });
      word.replaceChildren(...slotsForWord);
    }
    if (revealDirection === "end") slots.reverse();
    let timer, visible = false, started = false, active = false;
    function reveal({ slot, code }) {
      slot.className = className;
      code.textContent = "";
    }
    function stop() {
      clearTimeout(timer);
      active = false;
      slots.forEach(reveal);
    }
    function play() {
      if (reduced.matches || active || !visible) return;
      clearTimeout(timer);
      active = true;
      let step = 0;
      const steps = sequential ? slots.length : maxIterations;
      function tick() {
        if (step >= steps) {
          stop();
          if (loop) timer = setTimeout(play, loopDelay);
          return;
        }
        if (sequential && step) reveal(slots[step - 1]);
        const pending = slots.slice(sequential ? step : 0);
        for (const { slot, code } of pending) {
          slot.className = encryptedClassName;
          code.textContent = alphabet[Math.floor(Math.random() * alphabet.length)];
        }
        const scales = pending.map(({ slot, code }) => Math.min(1, slot.offsetWidth / Math.max(1, code.offsetWidth)));
        pending.forEach(({ code }, i) => code.style.setProperty("--fit", scales[i]));
        step++;
        timer = setTimeout(tick, speed);
      }
      tick();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) stop();
      else if (!started && animateOn === "inViewHover") {
        started = true;
        play();
      }
    });
    observer.observe(heading);
    reduced.addEventListener("change", stop);
    if (animateOn === "inViewHover") {
      let overText = false;
      heading.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        const near = words.some((word) => {
          const { left, right, top, bottom } = word.getBoundingClientRect();
          const dx = Math.max(left - event.clientX, event.clientX - right, 0);
          const dy = Math.max(top - event.clientY, event.clientY - bottom, 0);
          return Math.hypot(dx, dy) <= hoverRadius;
        });
        if (near && !overText) play();
        overText = near;
      });
      heading.addEventListener("pointerleave", () => {
        overText = false;
      });
    }
  }

  // src/heading.js
  DecryptedText(document.querySelector("h1"), {
    text: "\u041D\u043E\u0432\u043E\u0433\u043E\u0434\u043D\u0438\u0439 \u043F\u0440\u043E\u0433\u043D\u043E\u0437",
    animateOn: "inViewHover",
    effect: "scramble",
    sequential: true,
    revealDirection: "start",
    speed: 55,
    maxIterations: 10,
    hoverRadius: 100,
    scrambleColor: "var(--lime)",
    loop: false,
    loopDelay: 2e3,
    useOriginalCharsOnly: false,
    characters: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*()_+",
    className: "revealed",
    encryptedClassName: "encrypted"
  });
})();
