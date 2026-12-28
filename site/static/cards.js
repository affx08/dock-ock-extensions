// Small live docks on the pictures of docks.
import { Dock, luminance } from "./dock.js";
import { samples } from "./items.js";
import { skinFor } from "./site.js";

const up = document.documentElement.dataset.up;
const seen = new IntersectionObserver(entries => { for (const e of entries) if (e.isIntersecting) { seen.unobserve(e.target); show(e.target) } }, { rootMargin: "200px" });
async function show(box) {
    const it = JSON.parse(box.dataset.live), skin = skinFor(it.style), dark = luminance(skin.ground) < 0.18;
    box.style.setProperty("--c", skin.ground);
    let shader;
    if (it.shader) try { const r = await fetch(up + it.shader); if (r.ok) shader = await r.text() } catch {}
    const stage = document.createElement("div");
    stage.className = "live";
    stage.inert = true;   // a picture for the keyboard and for screen readers; the pointer still moves it
    box.append(stage);
    const dock = new Dock(stage, { items: samples(), style: it.style, dark, accent: skin.pop });
    dock.setStyle(it.style, { dark, accent: skin.pop, shader });
    box.addEventListener("pointermove", e => dock.moved(e));
    box.addEventListener("pointerleave", () => dock.leave());
    new IntersectionObserver(([e]) => { dock.asleep = !e.isIntersecting; dock.wake() }).observe(box);
}
document.querySelectorAll("[data-live]").forEach(b => seen.observe(b));
