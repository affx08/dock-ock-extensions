// The row of docks to choose from. On the playground it also holds the ones from the marketplace.
import { chosen, wear } from "./site.js";
import { docks } from "./docks.js";

const box = document.querySelector(".picker"), row = box.querySelector("div"), about = box.querySelector("p");
const all = [...docks, ...JSON.parse(box.dataset.more ?? "[]")];
row.innerHTML = all.map(d => `<label style="--c:${d.skin?.ground ?? d.colours[0]};--p:${d.skin?.pop ?? d.colours[1]}"><input type="radio" name="dock" value="${d.id}"><span>${d.name}</span></label>`).join("");
const mark = first => {
    const now = chosen();
    for (const r of row.querySelectorAll("input")) {
        r.checked = r.value === now.id;
        // On a phone the row scrolls sideways, so bring the chosen one into it without moving the page.
        if (r.checked && row.scrollWidth > row.clientWidth) { const l = r.parentNode; row.scrollTo({ left: l.offsetLeft - row.offsetLeft - (row.clientWidth - l.offsetWidth) / 2, behavior: first === true ? "instant" : "smooth" }) }
    }
    // The landing page shows only colours, so there the line below them says the name.
    about.textContent = document.body.dataset.page === "home" ? now.name ?? "Your own" : now.about ?? "A mix of your own";
};
let last = null;
row.addEventListener("pointerdown", e => last = { x: e.clientX, y: e.clientY });
row.addEventListener("input", e => { wear(all.find(d => d.id === e.target.value), last); last = null });
document.addEventListener("dockchange", mark);
mark(true);
