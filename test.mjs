// Confere o que quebra em silêncio: textos que faltam num idioma, links mortos e dicas nas perguntas.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import en from "./content/en.mjs";
import pt from "./content/pt.mjs";
import es from "./content/es.mjs";

const langs = { en, pt, es };
const dist = resolve("dist");
const text = (s) => s.replace(/<[^>]+>/g, "");
const shape = (v) => Array.isArray(v) ? v.map(shape)
  : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])])) : typeof v;
const strings = (v) => typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : [];
const pages = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith(".html"));

test("os três idiomas têm os mesmos textos", () => {
  assert.deepEqual(shape(pt), shape(en));
  assert.deepEqual(shape(es), shape(en));
  for (const [name, t] of Object.entries(langs)) assert.ok(strings(t).every((s) => s.trim()), `texto vazio em ${name}`);
});

test("código e comandos são iguais nos três idiomas", () => {
  const codes = (t) => strings(t).flatMap((s) => [...s.matchAll(/<code>(.*?)<\/code>|\{(\w+)\}/g)].map((m) => m[0])).sort();
  assert.deepEqual(codes(pt), codes(en));
  assert.deepEqual(codes(es), codes(en));
});

test("as opções de cada pergunta têm o mesmo número de palavras", () => {
  for (const [name, t] of Object.entries(langs)) for (const l of t.lessons.filter((x) => x.quiz)) {
    const counts = l.quiz.options.map((o) => text(o).split(/\s+/).length);
    assert.equal(new Set(counts).size, 1, `${name}: ${l.quiz.options.join(" / ")} = ${counts}`);
  }
});

test("frases curtas: no máximo 20 palavras", () => {
  for (const [name, t] of Object.entries(langs)) for (const s of strings(t)) for (const sentence of text(s).split(/(?<=[.?!:])\s+/)) {
    const n = sentence.split(/\s+/).filter(Boolean).length;
    assert.ok(n <= 20, `${name} (${n} palavras): ${sentence}`);
  }
});

test("inglês simples: sem contrações", () => {
  for (const s of strings(en)) assert.doesNotMatch(s, /\w'(t|s|re|ll|ve|d)\b/i, s);
});

test("todo link interno existe e nenhuma página tem texto por preencher", () => {
  assert.equal(pages.length, 18);
  for (const page of pages) {
    const html = readFileSync(join(dist, page), "utf8");
    assert.doesNotMatch(html.replace(/data-(template|score)="[^"]*"/g, ""), /undefined|\{(topic|n|total|file)\}/, page);
    for (const [, link] of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
      if (/^(https?:|data:)/.test(link)) continue;
      assert.ok(existsSync(resolve(dist, dirname(page), link)), `${page} -> ${link}`);
    }
  }
});
