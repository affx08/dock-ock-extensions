import { dock, wear } from "./site.js";
import "./picker.js";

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
const openers = document.querySelectorAll("[data-open]"), phone = matchMedia("(max-width: 700px)");
let guest = null;   // a phone's dock has room for one more, so the next one takes its place
openers.forEach(b => {
    b.dataset.panel = "";
    b.addEventListener("click", () => {
        const id = b.dataset.open;
        dock.putAway(false);
        if (dock.opened?.item.id === id) return dock.close();
        if (!dock.items.some(i => i.id === id)) { dock.choose([...dock.items.map(i => i.id).filter(i => !phone.matches || i !== guest), id]); guest = id }
        dock.open(id, { focus: b.matches(":focus-visible") });
    });
});
dock.onopen = id => openers.forEach(b => b.setAttribute("aria-pressed", b.dataset.open === id));
dock.onclose = () => openers.forEach(b => b.setAttribute("aria-pressed", "false"));
document.querySelectorAll('[name="edge"]').forEach(r => r.addEventListener("change", () => { dock.setEdge(r.value); document.body.dataset.edge = r.value }));

