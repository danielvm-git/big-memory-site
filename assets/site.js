// Interações: sistema, copiar, exemplo, perguntas e o painel de teste. O progresso fica só no navegador.
(() => {
  const copiedText = document.currentScript.dataset.copied;
  const root = document.documentElement;
  const $$ = (selector, base = document) => [...base.querySelectorAll(selector)];
  const KEY = "bigmemory";

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const state = { agents: {}, done: [], ...load() };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* navegação privada: segue sem salvar */ } };

  // Sistema
  const guess = () => {
    const agent = navigator.userAgent;
    if (/Windows/i.test(agent)) return "windows";
    if (/Linux|X11|CrOS/i.test(agent) && !/Android/i.test(agent)) return "linux";
    return "mac";
  };
  const setOs = (os) => {
    root.dataset.osNow = os;
    $$("[data-os-picker] input").forEach((input) => { input.checked = input.value === os; });
  };
  setOs(state.os || guess());
  $$("[data-os-picker] input").forEach((input) => input.addEventListener("change", () => {
    state.os = input.value;
    save();
    setOs(input.value);
  }));

  // Copiar
  const fallbackCopy = (text) => {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  };
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch { return fallbackCopy(text); }
  };
  const timers = new WeakMap();
  $$(".copy").forEach((button) => {
    const label = button.textContent;
    button.setAttribute("aria-live", "polite");
    button.addEventListener("click", async () => {
      if (!(await copy("question" in button.dataset ? question() : button.dataset.copy))) return;
      button.textContent = copiedText;
      clearTimeout(timers.get(button));
      timers.set(button, setTimeout(() => { button.textContent = label; }, 1600));
      button.focus();
    });
  });

  // Perguntas
  $$(".quiz").forEach((quiz) => {
    const feedback = quiz.querySelector(".feedback");
    $$(".options button", quiz).forEach((button) => button.addEventListener("click", () => {
      const right = button.dataset.i === quiz.dataset.answer;
      if (right) $$(".options button", quiz).forEach((other) => other.classList.remove("wrong"));
      button.classList.add(right ? "right" : "wrong");
      feedback.textContent = right ? quiz.dataset.right : quiz.dataset.wrong;
    }));
  });

  // Lições concluídas
  const paintLessons = () => $$("[data-lesson]").forEach((item) => item.classList.toggle("done", state.done.includes(item.dataset.lesson)));
  const current = document.querySelector("[data-current]")?.dataset.current;
  $$("[data-finish]").forEach((link) => link.addEventListener("click", () => {
    if (current && !state.done.includes(current)) state.done.push(current);
    save();
  }));
  paintLessons();
  window.addEventListener("pageshow", () => { Object.assign(state, load()); paintLessons(); });

  $$("[data-print]").forEach((button) => button.addEventListener("click", () => window.print()));

  // Painel de teste
  const board = document.querySelector(".board");
  if (!board) return;
  const topic = document.getElementById("topic");
  const preview = document.getElementById("question");
  function question() {
    return board.dataset.template.replace("{topic}", () => topic.value.trim() || board.dataset.default);
  }
  topic.value = state.topic || "";
  topic.addEventListener("input", () => {
    state.topic = topic.value;
    save();
    preview.textContent = question();
  });

  const boxes = $$(".chips input");
  if (state.picked) boxes.forEach((box) => { box.checked = state.picked.includes(box.value); });
  const paint = () => {
    const picked = boxes.filter((box) => box.checked).map((box) => box.value);
    let passed = 0;
    $$("[data-agent]", board).forEach((row) => {
      const id = row.dataset.agent;
      const result = state.agents[id];
      const on = picked.includes(id);
      row.classList.toggle("on", on);
      row.classList.toggle("pass", result === "pass");
      row.classList.toggle("fail", result === "fail");
      $$("[data-set]", row).forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.set === result)));
      if (on && result === "pass") passed += 1;
    });
    document.getElementById("score").textContent = picked.length
      ? board.dataset.score.replace("{n}", passed).replace("{total}", picked.length) : "";
    board.querySelector(".none").classList.toggle("show", !picked.length);
    board.querySelector(".all-pass").classList.toggle("show", picked.length > 0 && passed === picked.length);
    preview.textContent = question();
  };
  boxes.forEach((box) => box.addEventListener("change", () => {
    state.picked = boxes.filter((item) => item.checked).map((item) => item.value);
    save();
    paint();
  }));
  $$("[data-set]", board).forEach((button) => button.addEventListener("click", () => {
    const id = button.closest("[data-agent]").dataset.agent;
    state.agents[id] = state.agents[id] === button.dataset.set ? undefined : button.dataset.set;
    save();
    paint();
  }));
  board.querySelector("[data-reset]").addEventListener("click", () => {
    state.agents = {};
    save();
    paint();
  });
  paint();
})();
