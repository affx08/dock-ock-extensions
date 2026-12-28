import { chosen, dock, wear } from "./site.js";
import { docks } from "./docks.js";

// ---- pick a dock ----------------------------------------------------------------------------------------
const picker = document.querySelector(".picker div");
picker.innerHTML = docks.map(d => `<label style="--c:${d.skin.ground};--p:${d.skin.pop}"><input type="radio" name="dock" value="${d.id}"><span>${d.name}</span></label>`).join("");
const about = document.getElementById("about-dock");
const mark = () => { const now = chosen(); for (const r of picker.querySelectorAll("input")) r.checked = r.value === now.id; about.textContent = now.about ?? "A mix of your own" };
let last = null;
picker.addEventListener("pointerdown", e => last = { x: e.clientX, y: e.clientY });
picker.addEventListener("input", e => { wear(docks.find(d => d.id === e.target.value), last); last = null });
document.addEventListener("dockchange", mark);
mark();
document.addEventListener("click", e => {
    const button = e.target.closest("[data-try]");
    if (button) wear(JSON.parse(button.dataset.try), { x: e.clientX, y: e.clientY });
});

// ---- the headline grows under the pointer, as the dock's icons do ------------------------------------------
const title = document.querySelector("h1.stretch"), calm = matchMedia("(prefers-reduced-motion: reduce)");
if (title && !calm.matches && matchMedia("(hover: hover)").matches) {
    const text = title.innerText.replace(/\s+/g, " ").trim();
    title.setAttribute("aria-label", text);
    title.setAttribute("role", "heading"); title.setAttribute("aria-level", "1");
    for (const line of title.querySelectorAll("span")) line.innerHTML = [...line.textContent].map(c => c === " " ? " " : `<i aria-hidden="true">${c}</i>`).join("");
    const letters = [...title.querySelectorAll("i")];
    let rest = [], pointer = null, warm = 0, running = false;
    const measure = () => { letters.forEach(l => l.style.fontVariationSettings = ""); rest = letters.map(l => { const r = l.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2 + scrollY] }) };
    const frame = () => {
        const on = pointer && scrollY < innerHeight, near = 190;
        warm += ((on ? 1 : 0) - warm) * 0.16;
        letters.forEach((l, i) => {
            const d = pointer ? Math.hypot(pointer.x - rest[i][0], (pointer.y + scrollY - rest[i][1]) * 1.25) : 1e4, w = d < near ? (1 - (d / near) ** 2) ** 2 * warm : 0;
            l.style.fontVariationSettings = w > 0.004 ? `"wdth" ${92 + 58 * w}, "wght" ${760 + 140 * w}` : "";
        });
        running = on ? moved : warm > 0.01;
        moved = false;
        if (running) requestAnimationFrame(frame);
    };
    let moved = false;
    const start = () => { moved = true; if (!running) { running = true; requestAnimationFrame(frame) } };
    document.fonts.ready.then(measure);
    addEventListener("resize", measure);
    addEventListener("pointermove", e => { if (e.pointerType === "touch") return; pointer = { x: e.clientX, y: e.clientY }; start() }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { pointer = null; start() });
}

// ---- the octopus watches ---------------------------------------------------------------------------------------
const eyes = document.querySelectorAll(".ock .eyes");
if (!calm.matches) addEventListener("pointermove", e => eyes.forEach(eye => {
    const r = eye.parentNode.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / innerWidth, y = (e.clientY - r.top - r.height * 0.55) / innerHeight;
    eye.style.transform = `translate(${x * 1.5}%, ${y * 1.8}%)`;
}), { passive: true });

// ---- sections that work the dock ----------------------------------------------------------------------------------
const openers = document.querySelectorAll("[data-open]");
openers.forEach(b => {
    b.dataset.panel = "";
    b.addEventListener("click", () => {
        const id = b.dataset.open;
        if (dock.opened?.item.id === id) return dock.close();
        if (!dock.items.some(i => i.id === id)) { dock.gone = dock.gone.filter(g => g !== id); dock.restore() }
        dock.open(id, { focus: b.matches(":focus-visible") });
    });
});
dock.onopen = id => openers.forEach(b => b.setAttribute("aria-pressed", b.dataset.open === id));
dock.onclose = () => openers.forEach(b => b.setAttribute("aria-pressed", "false"));
for (const b of openers) if (!dock.items.some(i => i.id === b.dataset.open)) b.closest("li").hidden = true;   // phones have a shorter dock
document.querySelectorAll('[name="edge"]').forEach(r => r.addEventListener("change", () => { dock.setEdge(r.value); document.body.dataset.edge = r.value }));
document.getElementById("hide").addEventListener("change", e => { dock.hide = e.target.checked; dock.wake() });
