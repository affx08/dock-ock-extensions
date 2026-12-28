// The dock builder: every control changes the dock on this page, and the result is what goes in extension.json.
import { chosen, dock, wear } from "./site.js";

const rules = JSON.parse(document.getElementById("dock-rules").textContent), normal = { icon: 52, magnified: 92, padding: 6, spacing: 5, edgeGap: 6, roundness: 0.32 };
const box = document.querySelector(".builder"), out = box.querySelector("code");
const titles = { shape: "Shape", material: "Material", hover: "When you point", launch: "When an app opens", reveal: "When it appears", indicator: "Running apps", iconShape: "Icon shape", color: "Dock", border: "Border", indicatorColor: "Running apps", iconBackground: "Behind icons", opacity: "Opacity", icon: "Icon size", magnified: "Grows to", padding: "Padding", spacing: "Space between", edgeGap: "Gap to the edge", roundness: "Roundness" };
const word = { glass: "Glass", clear: "Clear glass", bar: "Bar", none: "Nothing", number: "Window count", label: "App name", notch: "Notch" };
const say = (key, v) => key === "iconShape" && v === "none" ? "As they are" : word[v] ?? v[0].toUpperCase() + v.slice(1);
let style = structuredClone(chosen().style), waiting = 0;
const whole = box.dataset.full !== undefined;

const pick = key => `<label class="field"><span>${titles[key]}</span><select data-key="${key}">${rules[key].map(v => `<option value="${v}">${say(key, v)}</option>`).join("")}</select></label>`;
const chips = key => `<fieldset class="chips"><legend>${titles[key]}</legend>${rules[key].map(v => `<label><input type="radio" name="b-${key}" data-key="${key}" value="${v}"><span>${say(key, v)}</span></label>`).join("")}</fieldset>`;
const slide = (key, [from, to], step) => `<label class="field range"><span>${titles[key]}<output></output></span><input type="range" min="${from}" max="${to}" step="${step}" data-${key === "opacity" ? "number" : "size"}="${key}"></label>`;
const colour = key => `<div class="colour"><label><input type="color" data-colour="${key}"><span>${titles[key]}</span></label><button type="button" data-clear="${key}">Clear</button></div>`;
const size = key => slide(key, rules.size[key], key === "roundness" ? 0.01 : 1);
box.querySelector(".controls").innerHTML = chips("shape") + chips("material") + chips("hover")
    + `<div class="fields">${pick("indicator")}${pick("iconShape")}${pick("launch")}${whole ? pick("reveal") : ""}</div>`
    + `<fieldset class="colours"><legend>Colours</legend>${["color", "border", "indicatorColor", ...(whole ? ["iconBackground"] : [])].map(colour).join("")}</fieldset>`
    + `<div class="fields">${(whole ? ["icon", "magnified", "padding", "spacing", "edgeGap"] : ["icon", "spacing"]).map(size).join("")}${size("roundness")}${whole ? slide("opacity", rules.numbers.opacity, 0.01) : ""}</div>`;

function show() {
    for (const e of box.querySelectorAll("[data-key]")) { const v = style[e.dataset.key] ?? rules[e.dataset.key][0]; if (e.type === "radio") e.checked = e.value === v; else e.value = v }
    for (const e of box.querySelectorAll("[data-size]")) { e.value = style.size?.[e.dataset.size] ?? normal[e.dataset.size]; e.parentNode.querySelector("output").textContent = e.value }
    for (const e of box.querySelectorAll("[data-number]")) { e.value = style[e.dataset.number] ?? dock.s.opacity; e.parentNode.querySelector("output").textContent = Math.round(e.value * 100) + "%" }
    for (const e of box.querySelectorAll("[data-colour]")) {
        const v = style[e.dataset.colour], one = typeof v === "object" ? (dock.dark ? v.dark : v.light) : v, set = !!one;
        e.value = one?.startsWith("#") ? one.slice(0, 7) : "#888888";
        e.closest(".colour").classList.toggle("unset", !set);
        e.closest(".colour").querySelector("button").hidden = !set;
    }
    const files = ["shader", "texture"], shown = Object.fromEntries(Object.entries(style).filter(([k]) => !files.includes(k)));
    out.textContent = '"style": ' + JSON.stringify(shown, null, 2).replace(/\{\s+"light": ("[^"]+"),\s+"dark": ("[^"]+")\s+\}/g, '{ "light": $1, "dark": $2 }');
}
function apply() {
    show();
    clearTimeout(waiting);
    dock.setStyle(style);
    waiting = setTimeout(() => wear({ id: "mine", name: "Your dock", style }), 260);   // the page's colours follow when you pause
}
box.addEventListener("input", e => {
    const { key, size, number, colour } = e.target.dataset;
    style = structuredClone(style);
    if (key) style[key] = e.target.value;
    else if (size) style.size = { ...normal, ...style.size, [size]: +e.target.value };
    else if (number) style[number] = +e.target.value;
    else if (colour) { style[colour] = e.target.value.toUpperCase(); if (colour === "color") delete style.color2; if (colour === "border") style.borderWidth ||= 2 }
    else return;
    if (key === "material") for (const k of ["opacity", "color", "color2", "border", "borderWidth", "ink"]) delete style[k];   // a material brings its own
    apply();
});
box.addEventListener("click", e => { const key = e.target.dataset?.clear; if (!key) return; style = structuredClone(style); delete style[key]; if (key === "border") delete style.borderWidth; if (key === "color") delete style.color2; apply() });
document.addEventListener("dockchange", e => { if (e.detail.id !== "mine") { style = structuredClone(e.detail.style); show() } });
box.querySelector("[data-surprise]").addEventListener("click", e => {
    const any = l => l[Math.floor(Math.random() * l.length)], hue = Math.random() * 360;
    const hex = (h, s, l) => "#" + [0, 8, 4].map(n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0") }).join("").toUpperCase();
    const material = any(rules.material.filter(m => m !== "clear"));
    style = { shape: any(rules.shape.filter(s => s !== "compact")), material, hover: any(rules.hover.filter(h => h !== "none")), indicator: any(["dots", "bar", "glow", "number"]), iconShape: any(["none", "none", "circle", "squircle", "hexagon"]),
        size: { icon: 44 + Math.floor(Math.random() * 12), magnified: 84, padding: 8, spacing: 8, edgeGap: 10, roundness: Math.round(Math.random() * 50) / 100 } };
    if (material === "solid") Object.assign(style, { color: hex(hue, 0.75, 0.3 + Math.random() * 0.45), indicatorColor: hex(hue + 150, 0.9, 0.62) });
    if (material === "neon") Object.assign(style, { border: hex(hue, 0.95, 0.65), glow: hex(hue, 0.95, 0.6), indicatorColor: hex(hue, 0.95, 0.72) });
    show();
    wear({ id: "mine", name: "Your dock", style }, { x: e.clientX, y: e.clientY });
});
show();
