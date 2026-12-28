import { wear } from "./site.js";

document.addEventListener("click", e => { const b = e.target.closest("[data-try]"); if (b) wear(JSON.parse(b.dataset.try), { x: e.clientX, y: e.clientY }) });

const form = document.querySelector(".filter");
if (form) {
    const all = JSON.parse(document.getElementById("extensions").textContent), cards = new Map([...document.querySelectorAll("#grid .card")].map(c => [c.dataset.id, c]));
    const nothing = document.querySelector(".nothing"), asked = new URLSearchParams(location.search);
    for (const [k, v] of asked) if (form.elements[k]) form.elements[k].value = v;
    const filter = () => {
        const { q, kind, category } = Object.fromEntries(new FormData(form)), words = q.toLowerCase().split(/\s+/).filter(Boolean);
        let n = 0;
        for (const e of all) { const on = words.every(w => e.words.includes(w)) && (!kind || e[kind]) && (!category || e.category === category); cards.get(e.id).hidden = !on; n += on }
        nothing.hidden = n > 0;
        nothing.textContent = n ? "" : "Nothing here fits that. Try another word, or show everything.";
        const query = new URLSearchParams(Object.entries({ q, kind, category }).filter(([, v]) => v)).toString();
        history.replaceState(null, "", query ? "?" + query : location.pathname);
    };
    form.addEventListener("input", filter);
    form.addEventListener("submit", e => e.preventDefault());
    filter();
}
