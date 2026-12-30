// Gera o site estático em dist/: uma pasta por idioma, inglês na raiz. Sem dependências.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import en from "./content/en.mjs";
import pt from "./content/pt.mjs";
import es from "./content/es.mjs";
import { AGENTS, CLAUDE_SETTINGS, CMD, HIDE, INSTALL, LESSONS, LINKS, OS, OS_NAME, PATH_LINE, SITE } from "./content/shared.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const out = join(root, "dist");
const LANGS = [{ dir: "", t: en }, { dir: "pt/", t: pt }, { dir: "es/", t: es }];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const lessonPath = (i) => `lessons/${LESSONS[i]}.html`;
const CHEAT = "reference/cheat-sheet.html";

const command = (t, cmd) => `<div class="cmd"><pre><code>${esc(cmd)}</code></pre><button type="button" class="copy" data-copy="${esc(cmd)}">${t.ui.copy}</button></div>`;
// Um bloco por sistema. Sem JavaScript, os três aparecem com o nome.
const perOs = (render) => OS.map((os) => `<div data-os="${os}"><p class="os-name">${OS_NAME[os]}</p>${render(os)}</div>`).join("");
const osPicker = (t) => `<fieldset class="segmented" data-os-picker><legend>${t.ui.system}</legend>${OS.map((os) => `<label><input type="radio" name="os" value="${os}"><span>${OS_NAME[os]}</span></label>`).join("")}</fieldset>`;
const quiz = (t, q) => `<section class="quiz" data-answer="${q.answer}" data-right="${esc(`${t.ui.right} ${q.why}`)}" data-wrong="${esc(t.ui.wrong)}">
<h2>${t.ui.question}</h2><p>${q.q}</p>
<div class="options">${q.options.map((o, i) => `<button type="button" data-i="${i}">${o}</button>`).join("")}</div>
<p class="feedback" role="status"></p></section>`;

function page({ t, dir, path, title, desc, body, cls = "" }) {
  const up = "../".repeat((dir + path).split("/").length - 1);
  const home = up + dir;
  const alternates = LANGS.map((l) => `<link rel="alternate" hreflang="${l.t.code}" href="${SITE}/${l.dir}${path}">`).join("\n");
  const url = (p) => p.replace(/index\.html$/, "");
  const langs = LANGS.map((l) => `<a href="${up}${l.dir}${path}" lang="${l.t.code}" hreflang="${l.t.code}"${l.t === t ? ' aria-current="true"' : ""}>${l.t.name}</a>`).join("");
  return `<!doctype html>
<html lang="${t.code}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}/${url(dir + path)}">
${alternates.replace(/index\.html/g, "")}
<link rel="alternate" hreflang="x-default" href="${SITE}/${url(path)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230d6b6b'/%3E%3Cpath d='M8 11h16M8 16h16M8 21h9' stroke='%23fffcf7' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E">
<script>document.documentElement.className="js"</script>
<link rel="stylesheet" href="${up}assets/site.css">
</head>
<body class="${cls}">
<a class="skip" href="#main">${t.ui.skip}</a>
<header class="top"><div class="wrap">
<a class="brand" href="${home}index.html">BigMemory</a>
<nav aria-label="${t.ui.lessons}"><a href="${home}${lessonPath(0)}">${t.ui.lessons}</a><a href="${home}${CHEAT}">${t.ui.cheat}</a></nav>
<div class="langs">${langs}</div>
</div></header>
<main id="main" class="wrap">
${body(home)}
</main>
<footer><div class="wrap"><p>${t.ui.credit} <a href="${LINKS.deja}">deja-vu</a>, ${t.ui.credit2} <a href="${LINKS.code}">${t.ui.code}</a></p></div></footer>
<script src="${up}assets/site.js" data-copied="${esc(t.ui.copied)}" defer></script>
</body>
</html>
`;
}

const homeBody = (t) => (home) => `
<section class="hero">
<div>
<h1>${t.home.h1.split(/(?<=\.) /).map((s) => `<span class="line">${s}</span>`).join(" ")}</h1>
<p class="lead">${t.home.lead}</p>
<p><a class="button" href="${home}${lessonPath(0)}">${t.home.start}</a></p>
</div>
<figure class="panel demo">
<div class="panel-head"><span>${t.home.demoLabel}</span><label class="switch"><input type="checkbox" role="switch" checked data-demo>${t.home.demoSwitch}</label></div>
<p class="said">${t.home.demoAsk}</p>
<div class="answers" aria-live="polite">
<div class="answer with"><p>${t.home.demoOn}</p><p class="cite">${t.home.demoSource}</p></div>
<div class="answer without"><p>${t.home.demoOff}</p></div>
</div>
<figcaption>${t.home.demoNote}</figcaption>
</figure>
</section>
<section>
<h2>${t.home.path}</h2>
<ol class="path">${t.lessons.map((l, i) => `<li data-lesson="${LESSONS[i]}"><a href="${home}${lessonPath(i)}"><strong>${l.nav}</strong><span>${l.win}</span></a></li>`).join("")}</ol>
</section>
<section>
<h2>${t.home.before}</h2>
<dl class="facts">${t.home.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
</section>`;

const step = (title, ...parts) => `<li><h2>${title}</h2>${parts.join("")}</li>`;

const lessonContent = [
  ({ t, l }) => `
<p>${l.p1}</p><p>${l.p2}</p>
<h2>${l.flow}</h2>
<ol class="flow">${l.steps.map(([a, b]) => `<li><strong>${a}</strong><span>${b}</span></li>`).join("")}</ol>
<p>${l.p3}</p>
<h2>${l.ruleTitle}</h2><p>${l.rule}</p>
${quiz(t, l.quiz)}`,

  ({ t, l }) => `
${osPicker(t)}
<ol class="steps">
${step(l.open, perOs((os) => `<p>${l.openHow[os]}</p>`))}
${step(l.get, `<p>${l.getHow}</p>`, perOs((os) => `${command(t, INSTALL[os].main)}<details><summary>${l.other}</summary><p>${l.otherHow[os]}</p>${command(t, INSTALL[os].other)}</details>`), perOs((os) => `<p>${l.path[os]}</p>${os === "linux" ? command(t, PATH_LINE) : ""}`))}
${step(l.preview, `<p>${l.previewHow}</p>`, command(t, CMD.preview))}
${step(l.connect, `<p>${l.connectHow}</p>`, command(t, CMD.connect), `<p>${l.some}</p>`, command(t, CMD.some))}
${step(l.check, `<p>${l.checkHow}</p>`, command(t, CMD.check))}
${step(l.restart, `<p>${l.restartHow}</p>`)}
</ol>
<p class="note">${l.tested}</p>
${quiz(t, l.quiz)}`,

  ({ t, l }) => `
<ol class="steps">
${step(l.topicTitle, `<p>${l.topicHow}</p>`, `<label class="field"><span>${l.topicLabel}</span><input type="text" id="topic" maxlength="80" autocomplete="off" placeholder="${esc(l.topicPlaceholder)}"></label>`, `<blockquote id="question">${esc(l.template.replace("{topic}", l.topicDefault))}</blockquote>`)}
${step(l.pickTitle, `<div class="chips">${AGENTS.map((a) => `<label><input type="checkbox" value="${a.id}"${a.on ? " checked" : ""}><span>${a.name}</span></label>`).join("")}</div>`)}
${step(l.testTitle, `<p>${l.testHow}</p>`)}
</ol>
<section class="panel board" data-template="${esc(l.template)}" data-default="${esc(l.topicDefault)}" data-score="${esc(l.score)}" data-share="${SITE}/${t.dir}">
<div class="panel-head"><span id="score" role="status"></span><button type="button" class="quiet" data-reset>${l.reset}</button></div>
<p class="none">${l.none}</p>
<ul>${AGENTS.map((a) => `<li data-agent="${a.id}">
<div class="row"><div class="who"><strong>${a.name}</strong><span>${a.cmd ? `${l.openWith} <code>${a.cmd}</code>` : l.openApp}</span></div>
<button type="button" class="copy" data-question>${l.copyQ}</button>
<div class="verdict"><button type="button" data-set="pass" aria-pressed="false">${l.pass}</button><button type="button" data-set="fail" aria-pressed="false">${l.fail}</button></div></div>
<div class="help"><p>${l.helpTitle}</p><ul>${(a.tip ? [l.tips[a.tip]] : []).concat(l.help).map((h) => `<li>${h}</li>`).join("")}</ul></div>
</li>`).join("")}</ul>
<div class="all-pass"><p>${l.allPass}</p><button type="button" class="copy" data-copy="${SITE}/${t.dir}">${l.share}</button></div>
</section>
<p class="note">${l.privacy}</p>
<p class="note">${l.app} <a href="${LINKS.app}">${l.appLink}</a></p>`,

  ({ t, l }) => `
${osPicker(t)}
<div class="topics">
<section><h2>${l.keep}</h2>${perOs((os) => `<p>${l.keepHow.replace("{file}", `<code>${esc(CLAUDE_SETTINGS[os])}</code>`)}</p>`)}${command(t, CMD.retention)}</section>
<section><h2>${l.hide}</h2><p>${l.hideHow}</p>${perOs((os) => command(t, HIDE[os]))}${command(t, CMD.rebuild)}<p class="note">${l.hideWarn}</p></section>
<section><h2>${l.forget}</h2><p>${l.forgetHow}</p>${command(t, CMD.forget)}</section>
<section><h2>${l.repair}</h2><p>${l.repairHow}</p>${command(t, CMD.connect)}</section>
<section><h2>${l.undo}</h2><p>${l.undoHow}</p>${command(t, CMD.undo)}</section>
</div>
${quiz(t, l.quiz)}
<section class="finish"><h2>${l.doneTitle}</h2><p>${l.done}</p><p><a href="${LINKS.discussions}">${l.community}</a></p></section>`,
];
const SOURCES = [LINKS.remember, LINKS.start, LINKS.agents, LINKS.privacy];

const lessonBody = (t, i) => (home) => {
  const l = t.lessons[i];
  const prev = i > 0 ? `<a href="${home}${lessonPath(i - 1)}">${t.ui.back}: ${t.lessons[i - 1].nav}</a>` : "<span></span>";
  const next = i < 3
    ? `<a class="button" href="${home}${lessonPath(i + 1)}" data-finish>${t.ui.next}: ${t.lessons[i + 1].nav}</a>`
    : `<a class="button" href="${home}${CHEAT}" data-finish>${t.ui.cheat}</a>`;
  return `
<nav class="progress" aria-label="${t.ui.lessons}"><ol>${t.lessons.map((x, n) => `<li data-lesson="${LESSONS[n]}"><a href="${home}${lessonPath(n)}"${n === i ? ' aria-current="page"' : ""}>${x.nav}</a></li>`).join("")}</ol></nav>
<article class="lesson" data-current="${LESSONS[i]}">
<h1>${l.h1}</h1>
<p class="lead">${l.win}</p>
${lessonContent[i]({ t, l })}
<aside class="more"><p>${t.ui.source}: <a href="${SOURCES[i]}">${l.source}</a></p><p>${t.ui.ask}</p></aside>
<div class="pager">${prev}${next}</div>
</article>`;
};

const cheatBody = (t) => () => {
  const c = t.cheat;
  const row = (name, cell) => `<tr><th scope="row">${name}</th><td>${cell}</td></tr>`;
  return `
<article class="lesson cheat">
<h1>${c.title}</h1><p class="lead">${c.lead}</p>
<div class="tools">${osPicker(t)}<button type="button" class="button" data-print>${c.print}</button></div>
<h2>${c.commands}</h2>
<table><tbody>
${row(c.rows.install, perOs((os) => command(t, INSTALL[os].main)))}
${row(c.rows.preview, command(t, CMD.preview))}
${row(c.rows.connect, command(t, CMD.connect))}
${row(c.rows.check, command(t, CMD.check))}
${row(c.rows.search, command(t, CMD.search))}
${row(c.rows.hide, perOs((os) => command(t, HIDE[os])))}
${row(c.rows.rebuild, command(t, CMD.rebuild))}
${row(c.rows.undo, command(t, CMD.undo))}
</tbody></table>
<h2>${c.question}</h2>
<blockquote>${esc(t.lessons[2].template.replace("{topic}", t.lessons[2].topicDefault))}</blockquote>
<h2>${c.words}</h2>
<dl class="words">${c.glossary.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
</article>`;
};

rmSync(out, { recursive: true, force: true });
const urls = [];
for (const { dir, t: base } of LANGS) {
  const t = { ...base, dir };
  const ref = LANGS.find((l) => l.t === base);
  ref.t = t;
  const write = (path, spec) => {
    const file = join(out, dir, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, page({ t, dir, path, ...spec }));
    urls.push(`${SITE}/${(dir + path).replace(/index\.html$/, "")}`);
  };
  write("index.html", { title: t.home.title, desc: t.home.desc, body: homeBody(t), cls: "home" });
  t.lessons.forEach((l, i) => write(lessonPath(i), { title: `${l.h1} | BigMemory`, desc: l.win, body: lessonBody(t, i) }));
  write(CHEAT, { title: `${t.cheat.title} | BigMemory`, desc: t.cheat.lead, body: cheatBody(t) });
}
cpSync(join(root, "assets"), join(out, "assets"), { recursive: true });
writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${u}</loc></url>`).join("")}</urlset>\n`);
writeFileSync(join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${urls.length} páginas em ${out}`);
