// Small surprises about Affan, who made Dock-Ock. Type the name anywhere, look it up in the search, or
// click the big octopus.
const up = document.documentElement.dataset.up ?? "", calm = matchMedia("(prefers-reduced-motion: reduce)");
let note = null, ends = 0;

export function cheer(words) {
    note ??= document.body.appendChild(Object.assign(document.createElement("p"), { id: "egg" }));
    note.setAttribute("role", "status");
    note.textContent = words;
    note.classList.add("on");
    clearTimeout(ends);
    ends = setTimeout(() => note.classList.remove("on"), 5000);
    shades(true);
    if (calm.matches || document.querySelector(".rain")) return;
    const rain = document.body.appendChild(Object.assign(document.createElement("div"), { className: "rain" }));
    rain.setAttribute("aria-hidden", "true");
    rain.innerHTML = Array.from({ length: 26 }, (_, i) => `<svg viewBox="0 0 764 516" style="left:${(i * 37 + 5) % 100}%;width:${2 + i % 4 * 0.7}rem;animation-delay:${i * 53 % 900}ms;--turn:${i % 2 ? 200 : -160}deg"><use href="${up}ock.svg#body"/></svg>`).join("");
    setTimeout(() => rain.remove(), 4200);
}

// The coolest octopus wears sunglasses.
function shades(on) {
    for (const ock of document.querySelectorAll("svg.ock")) {
        if (!ock.querySelector(".shades")) ock.insertAdjacentHTML("beforeend", '<g class="shades"><path d="M285 250h195v12l-6 8c-4 30-16 46-44 46-26 0-38-14-42-40h-11c-4 26-16 40-42 40-28 0-40-16-44-46l-6-8z"/><path class="glint" d="M312 296l20-26M326 300l20-26M409 296l20-26M423 300l20-26"/></g>');
        ock.getBoundingClientRect();
        ock.classList.toggle("cool", on ?? !ock.classList.contains("cool"));
    }
}

const found = "You found Affan, the coolest person alive.";
let typed = "";
document.addEventListener("keydown", e => {
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, textarea, select")) return;
    typed = (typed + e.key.toLowerCase()).slice(-5);
    if (typed === "affan") cheer(found);
});
document.addEventListener("click", e => {
    if (e.target.closest("svg.ock")) shades();
    if (e.target.closest('a[href="#affan"]')) { e.preventDefault(); cheer(found) }
});
const day = new Date();
try {
    if (day.getMonth() === 0 && day.getDate() === 26 && !sessionStorage.getItem("dock-ock.birthday")) { sessionStorage.setItem("dock-ock.birthday", "1"); setTimeout(() => cheer("It’s 26 January. Happy birthday, Affan!"), 900) }
} catch {}
console.log("%cHello. You look under things, so you’d get along with Affan.\n%cType “affan” anywhere on this page.", "font: 700 16px sans-serif", "font: 14px sans-serif");
