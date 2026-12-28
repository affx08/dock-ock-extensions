// Shared by every page: the colours the site wears, the dock at the bottom, and search.
import "./eggs.js";
import { Dock, luminance, resolve } from "./dock.js";
import { docks } from "./docks.js";
import { items } from "./items.js";

const root = document.documentElement, up = root.dataset.up;
const store = { get(k) { try { return JSON.parse(localStorage.getItem("dock-ock." + k)) } catch {} }, set(k, v) { try { localStorage.setItem("dock-ock." + k, JSON.stringify(v)) } catch {} } };
const calm = matchMedia("(prefers-reduced-motion: reduce)");
export const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) };
const mix = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

// A dock from the marketplace or the playground has no skin of its own, so it gets one from its colours.
export function skinFor(style) {
    if (!style.color && !style.glow && !style.border) return docks.find(d => (d.style.material ?? "glass") === (style.material ?? "glass"))?.skin ?? docks[0].skin;
    const pick = c => typeof c === "object" ? c.light : c, s = resolve(style, false, "#6236E0");
    const color = s.color.slice(0, 7), dark = luminance(color) < 0.18;
    const ink = dark ? "#FFFFFF" : mix(color, "#000000", 0.84);
    let pop = [style.indicatorColor, style.glow, style.border].map(pick).find(c => c?.startsWith("#"))?.slice(0, 7) ?? ink;
    const ground = luminance(color) < 0.02 ? mix(color, pop, 0.22) : dark ? mix(color, "#000000", 0.42) : mix(color, "#FFFFFF", 0.45);
    if (contrast(pop, ground) < 1.6) pop = ink;
    return { ground, ink, pop };
}

const best = (on, ...from) => from.sort((a, b) => contrast(b, on) - contrast(a, on))[0];
function paint({ ground, ink, pop, ...more }) {
    const vars = { ground, ink, pop, "on-pop": best(pop, ink, ground, "#FFFFFF", "#000000"), block: more.block ?? "initial", "on-block": more["on-block"] ?? "initial" };
    for (const [k, v] of Object.entries(vars)) root.style.setProperty("--" + k, v);
    const scheme = root.dataset.scheme = luminance(ground) < 0.18 ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]').content = ground;
    store.set("colours", { ...vars, scheme });
}

// The change of skin: spots of the new colour open up around the pointer until they meet, the way an
// octopus does it.
let spots = 0;
function change(skin, from) {
    const old = getComputedStyle(root).getPropertyValue("--ground").trim();
    const canvas = document.getElementById("skin");
    if (calm.matches || !canvas || old === skin.ground) return paint(skin);
    const W = canvas.width = innerWidth, H = canvas.height = innerHeight, c = canvas.getContext("2d"), cell = 44, run = ++spots;
    const at = from ?? { x: W / 2, y: H }, dots = [];
    for (let y = 0, r = 0; y < H + cell; y += cell * 0.86, r++) for (let x = r % 2 ? cell / 2 : 0; x < W + cell; x += cell) dots.push([x, y, Math.hypot(x - at.x, y - at.y) * 0.55 + Math.random() * 130]);
    canvas.hidden = false;
    paint(skin);
    const begin = performance.now(), last = Math.max(...dots.map(d => d[2])) + 420;
    (function frame(now) {
        if (run !== spots) return;
        const t = now - begin;
        c.fillStyle = old; c.fillRect(0, 0, W, H);
        c.fillStyle = skin.ground; c.beginPath();
        for (const [x, y, wait] of dots) { const k = Math.min(1, (t - wait) / 420); if (k <= 0) continue; const r = (1 - (1 - k) ** 3) * cell * 0.62; c.moveTo(x + r, y); c.arc(x, y, r, 0, 7) }
        c.fill();
        if (t < last) requestAnimationFrame(frame); else canvas.hidden = true;
    })(begin);
}

// ---- the dock --------------------------------------------------------------------------------------------
export let dock = null;
export const chosen = () => store.get("look") ?? docks[0];
export async function wear(choice, from) {
    const skin = choice.skin ?? skinFor(choice.style);
    change(skin, from);
    store.set("look", { ...choice, skin });
    await dress(choice, skin);
    document.dispatchEvent(new CustomEvent("dockchange", { detail: choice }));
}
async function dress(choice, skin) {
    if (!dock) return;
    const dark = luminance(skin.ground) < 0.18, accent = dark || luminance(skin.pop) < 0.4 ? skin.pop : skin.ink;
    let shader;
    if (choice.shader) try { const r = await fetch(up + choice.shader); if (r.ok) shader = await r.text() } catch {}
    dock.setStyle(choice.style, { dark, accent, shader });
}
const stage = document.getElementById("dock");
if (stage) {
    const small = matchMedia("(max-width: 700px)"), list = (few = small.matches) => items({ small: few, repo: root.dataset.repo });
    const first = chosen(), skin = first.skin ?? docks[0].skin;
    dock = new Dock(stage, { items: list(), style: first.style, dark: luminance(skin.ground) < 0.18, window: true });
    dress(first, skin);
    dock.gone = [];
    const tell = () => document.dispatchEvent(new CustomEvent("dockitems"));
    dock.onremove = id => { dock.gone.push(id); tell() };
    dock.restore = () => { dock.gone = []; dock.setItems(list()); tell() };
    dock.everything = () => list(false);
    dock.choose = ids => {   // in the usual order, with separators only between things
        const now = dock.everything().filter(i => i.kind === "separator" || ids.includes(i.id));
        dock.gone = dock.gone.filter(id => !ids.includes(id));
        dock.setItems(now.filter((i, n) => i.kind !== "separator" || (n && now.slice(n + 1).some(x => x.kind !== "separator") && now[n - 1].kind !== "separator")));
        tell();
    };
    // While a phone's keyboard is open, the dock stands on top of it.
    const seen = window.visualViewport, lift = () => { const under = innerHeight - seen.height - seen.offsetTop; stage.style.bottom = seen.scale === 1 && under > 120 ? under + "px" : "" };
    seen?.addEventListener("resize", lift); seen?.addEventListener("scroll", lift);
    small.addEventListener("change", dock.restore);

    // One button, in the same corner of every page, puts the dock away and brings it back. The next page remembers.
    const button = document.getElementById("away");
    dock.putAway = away => {
        if (away) dock.close();
        root.classList.toggle("away", away);
        stage.inert = away;
        button.querySelector("span").textContent = button.title = away ? "Show dock" : "Hide dock";
        store.set("away", away);
    };
    dock.putAway(root.classList.contains("away"));
    button.addEventListener("click", () => dock.putAway(!root.classList.contains("away")));
}

// ---- search ------------------------------------------------------------------------------------------------
const box = document.getElementById("search"), field = box?.querySelector("input"), results = box?.querySelector("ul"), said = box?.querySelector("[role=status]");
let index = null;
const safe = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
async function search() {
    const words = field.value.toLowerCase().split(/\s+/).filter(Boolean);
    try { index ??= await (await fetch(up + "search.json")).json() } catch { said.textContent = "Search couldn’t load. Check your connection and try again."; return }
    const found = !words.length ? index.filter(e => e.first) : index.map(e => {
        const title = e.title.toLowerCase(), page = e.page.toLowerCase(), text = e.text.toLowerCase();
        let score = 0;
        for (const w of words) { const s = title === w ? 14 : title.startsWith(w) ? 9 : title.includes(w) ? 6 : page.includes(w) ? 3 : text.includes(w) ? 1 : 0; if (!s) return null; score += s }
        return { ...e, score: score + (e.title === e.page ? 6 : 0) };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12);
    if (words[0] === "affan") found.unshift({ title: "Affan", page: "The coolest person alive", text: "Also made Dock-Ock", egg: true });
    results.innerHTML = found.map((e, i) => {
        const at = words[0] ? Math.max(0, e.text.toLowerCase().indexOf(words[0]) - 30) : 0, from = at ? e.text.indexOf(" ", at) + 1 : 0;
        return `<li><a href="${e.egg ? "#affan" : up + e.url}"${i ? "" : ' class="on"'}><b>${safe(e.title)}</b><span>${safe(e.page === e.title ? "" : e.page + ". ")}${safe(e.text.slice(from, from + 110))}</span></a></li>`;
    }).join("");
    said.textContent = found.length ? "" : `Nothing matches “${field.value}”. Try a shorter word.`;
}
if (box) {
    const open = () => { if (box.open) return; box.showModal(); field.select(); search() };
    document.querySelectorAll("[data-search]").forEach(b => b.addEventListener("click", open));
    document.addEventListener("keydown", e => { if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !e.target.closest("input, textarea, select"))) { e.preventDefault(); open() } });
    field.addEventListener("input", search);
    box.addEventListener("click", e => { if (e.target === box || e.target.closest("a")) box.close() });
    field.addEventListener("keydown", e => {
        const all = [...results.querySelectorAll("a")], now = all.findIndex(a => a.classList.contains("on"));
        const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (step && all.length) { e.preventDefault(); all[now]?.classList.remove("on"); const next = all[(now + step + all.length) % all.length]; next.classList.add("on"); next.scrollIntoView({ block: "nearest" }) }
        if (e.key === "Enter") { e.preventDefault(); all[now]?.click() }
    });
}

// ---- copy buttons --------------------------------------------------------------------------------------------
document.addEventListener("click", async e => {
    const button = e.target.closest("[data-copy]");
    if (!button) return;
    const text = button.dataset.copy || button.closest("figure").querySelector("code").textContent;
    try { await navigator.clipboard.writeText(text); button.textContent = "Copied" } catch { button.textContent = "Couldn’t copy" }
    setTimeout(() => button.textContent = "Copy", 1600);
});
