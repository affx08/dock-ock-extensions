// The playground, and the short version of it on the landing page. Every control changes the dock on this
// page. What comes out is the `style` of an extension.json.
import { chosen, dock, wear } from "./site.js";

const rules = JSON.parse(document.getElementById("dock-rules").textContent), normal = { icon: 52, magnified: 92, padding: 6, spacing: 5, edgeGap: 6, roundness: 0.32 };
const box = document.querySelector(".play"), whole = box.dataset.full !== undefined, find = s => box.querySelector(s), each = (s, run) => box.querySelectorAll(s).forEach(run);
const titles = { shape: "Shape", material: "Made of", hover: "When you point", launch: "When an app opens", reveal: "When it appears", indicator: "Under running apps", iconShape: "Icon shape", color: "Dock", border: "Border", glow: "Glow", ink: "Text and lines", indicatorColor: "Running apps", iconBackground: "Behind icons",
    opacity: "See-through", borderWidth: "Border width", glowSize: "Glow size", shadow: "Shadow", grain: "Paper grain", pixelSize: "Pixel size", iconScale: "Size inside the shape", iconSaturation: "Colour in icons", icon: "Icon size", magnified: "Grows to", padding: "Padding", spacing: "Between icons", edgeGap: "From the edge", roundness: "Round corners" };
const word = { glass: "Glass", clear: "Clear glass", bar: "Bar", none: "Nothing", number: "Window count", label: "App name", notch: "Notch" };
const say = (key, v) => key === "iconShape" && v === "none" ? "As they are" : word[v] ?? v[0].toUpperCase() + v.slice(1);

// ---- controls -------------------------------------------------------------------------------------------
const chips = key => `<fieldset class="chips"><legend>${titles[key]}</legend>${rules[key].map(v => `<label><input type="radio" name="p-${key}" data-key="${key}" value="${v}"><span>${say(key, v)}</span></label>`).join("")}</fieldset>`;
const slide = (key, [from, to], kind) => `<label class="field"><span>${titles[key]}<output></output></span><input type="range" min="${from}" max="${to}" step="${to - from > 5 ? 1 : 0.01}" data-${kind}="${key}"></label>`;
const number = key => slide(key, rules.numbers[key], "number"), size = key => slide(key, rules.size[key], "size");
const colours = keys => `<fieldset class="colours"><legend>Colours</legend>${keys.map(key => `<div class="colour"><label><input type="color" data-colour="${key}"><span>${titles[key]}</span></label><button type="button" data-clear="${key}" aria-label="Clear the colour: ${titles[key]}">Clear</button></div>`).join("")}</fieldset>`;
const fields = list => `<div class="fields">${list.join("")}</div>`;
if (whole) {
    const things = dock.everything().filter(i => i.kind !== "separator");
    const parts = {
        Shape: chips("shape") + chips("material") + fields([size("roundness"), number("opacity")]),
        Movement: chips("hover") + chips("launch") + chips("reveal") + '<div class="row"><button type="button" class="button quiet" data-show="launch">Open an app</button><button type="button" class="button quiet" data-show="reveal">Make it appear</button></div>',
        Colours: colours(["color", "border", "glow", "ink"]) + fields(["borderWidth", "glowSize", "shadow", "grain", "pixelSize"].map(number)),
        Icons: chips("iconShape") + chips("indicator") + colours(["iconBackground", "indicatorColor"]) + fields(["iconSaturation", "iconScale"].map(number)),
        Sizes: fields(["icon", "magnified", "padding", "spacing", "edgeGap"].map(size)),
        "In the dock": `<fieldset class="chips"><legend>Side of the screen</legend>${["left", "bottom", "right"].map(e => `<label><input type="radio" name="p-edge" data-edge value="${e}"${e === "bottom" ? " checked" : ""}><span>${say("", e)}</span></label>`).join("")}</fieldset>
            <fieldset class="chips things"><legend>What’s in it</legend>${things.map(i => `<label><input type="checkbox" data-thing value="${i.id}"><span>${i.name}</span></label>`).join("")}</fieldset>
            <label class="switch"><input type="checkbox" role="switch" data-hide><span>Slide away until you reach for the edge</span></label>`
    };
    find(".tabs").innerHTML = Object.keys(parts).map((name, i) => `<button type="button" role="tab" id="tab-${i}" aria-controls="part-${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${name}</button>`).join("");
    find(".controls").innerHTML = Object.values(parts).map((html, i) => `<div role="tabpanel" id="part-${i}" aria-labelledby="tab-${i}"${i ? " hidden" : ""}>${html}</div>`).join("");
    const tabs = [...box.querySelectorAll("[role=tab]")];
    const turn = to => {
        tabs.forEach((t, i) => { const on = t === to; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; document.getElementById("part-" + i).hidden = !on });
        const strip = to.parentNode; strip.scrollTo({ left: to.offsetLeft - (strip.clientWidth - to.offsetWidth) / 2, behavior: "smooth" });
    };
    find(".tabs").addEventListener("click", e => e.target.role === "tab" && turn(e.target));
    find(".tabs").addEventListener("keydown", e => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const to = tabs[(tabs.indexOf(e.target) + step + tabs.length) % tabs.length];
        turn(to); to.focus({ preventScroll: true });
    });
    const tick = () => each("[data-thing]", t => t.checked = dock.items.some(i => i.id === t.value));
    document.addEventListener("dockitems", tick);
    tick();
} else find(".controls").innerHTML = chips("shape") + chips("material") + chips("hover");

// ---- a style from a link is somebody else's text: keep only what the rules allow -----------------------------
const hex = v => typeof v === "string" && /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v);
function clean(from) {
    const style = {}, within = (v, [a, b]) => Math.max(a, Math.min(b, v));
    if (!from || typeof from !== "object") return null;
    for (const [k, v] of Object.entries(from)) {
        if (["shape", "material", "hover", "launch", "reveal", "iconShape", "indicator"].includes(k) && rules[k].includes(v)) style[k] = v;
        else if (rules.colors.includes(k) && (hex(v) || v === "accent")) style[k] = v;
        else if (rules.colors.includes(k) && hex(v?.light) && hex(v?.dark)) style[k] = { light: v.light, dark: v.dark };
        else if (Object.hasOwn(rules.numbers, k) && Number.isFinite(v)) style[k] = within(v, rules.numbers[k]);
        else if (k === "size" && v && typeof v === "object") style.size = Object.fromEntries(Object.entries(v).filter(([s, n]) => Object.hasOwn(rules.size, s) && Number.isFinite(n)).map(([s, n]) => [s, within(n, rules.size[s])]));
    }
    return style;
}
const shown = () => clean(style);   // without the pictures and shaders of a marketplace dock, which can't be copied as text
const link = () => location.origin + location.pathname + "#dock=" + btoa(JSON.stringify(shown())).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// ---- the dock and the controls, kept in step --------------------------------------------------------------------
let shader = chosen().shader, style = structuredClone(chosen().style), waiting = 0, past = [], lastKey = "", lastTime = 0;
function show() {
    each("[data-key]", e => e.checked = e.value === (style[e.dataset.key] ?? rules[e.dataset.key][0]));
    each("[data-size]", e => { e.value = style.size?.[e.dataset.size] ?? normal[e.dataset.size]; e.parentNode.querySelector("output").textContent = e.dataset.size === "roundness" ? Math.round(e.value * 200) + "%" : e.value });
    each("[data-number]", e => {
        const key = e.dataset.number, v = style[key] ?? dock.s[key === "pixelSize" ? "pixel" : key];
        e.value = key === "opacity" ? 1 - v : v;   // the slider says how see-through it is
        e.parentNode.querySelector("output").textContent = e.max > 5 ? e.value : Math.round((key === "iconSaturation" ? +e.value + 1 : +e.value) * 100) + "%";
        // Only what this material has.
        if (key === "grain") e.parentNode.hidden = style.material !== "paper";
        if (key === "pixelSize") e.parentNode.hidden = style.material !== "pixel";
        if (key === "iconScale") e.parentNode.hidden = !style.iconShape || style.iconShape === "none";
    });
    each("[data-colour]", e => {
        const v = style[e.dataset.colour], one = typeof v === "object" ? (dock.dark ? v.dark : v.light) : v, line = e.closest(".colour");
        e.value = one?.startsWith("#") ? one.slice(0, 7) : "#888888";
        line.classList.toggle("unset", !one);
        line.querySelector("button").hidden = !one;
    });
    if (!whole) return;
    find("code").textContent = '"style": ' + JSON.stringify(shown(), null, 2).replace(/\{\s+"light": ("[^"]+"),\s+"dark": ("[^"]+")\s+\}/g, '{ "light": $1, "dark": $2 }');
    find("[data-light]").hidden = !style.shader;
    find("[data-undo]").disabled = !past.length;
}
function remember(key) {   // dragging one slider is one step back
    const now = Date.now();
    if (key !== lastKey || now - lastTime > 1200) { past.push(style); if (past.length > 60) past.shift() }
    lastKey = key; lastTime = now;
    style = structuredClone(style);
}
const mine = () => ({ id: "mine", name: "Your dock", style, ...(style.shader && shader && { shader }) });
function apply(from) {
    dock.putAway(false);   // you want to see what you change
    dock.setStyle(style, { shader: style.shader && dock.shaderSource });
    show();
    clearTimeout(waiting);
    waiting = setTimeout(() => wear(mine(), from), 260);   // the page's colours follow when you pause
}
const demo = { launch() { dock.launch(dock.items.find(i => i.kind === "app")?.id) }, reveal() { dock.replay() } };

box.addEventListener("input", e => {
    const { key, size, number, colour } = e.target.dataset, value = e.target.value;
    if (key) {
        remember(key);
        style[key] = value;
        if (key === "material") for (const k of ["opacity", "color", "color2", "border", "borderWidth", "ink", "grain", "pixelSize", "glow", "glowSize", "shadow", "shader", "texture"]) delete style[k];   // a material brings its own
    } else if (size) { remember(size); style.size = { ...normal, ...style.size, [size]: +value } }
    else if (number) { remember(number); style[number] = number === "opacity" ? Math.round((1 - value) * 100) / 100 : +value }
    else if (colour) { remember(colour); style[colour] = value.toUpperCase(); if (colour === "color") { delete style.color2; delete style.shader } if (colour === "border") style.borderWidth ||= 2; if (colour === "glow") style.glowSize ||= 14 }
    else return;
    apply();
    if (whole) demo[key]?.();   // you can't see these two unless something happens
});
box.addEventListener("change", e => {
    dock.putAway(false);
    const t = e.target;
    if (t.dataset.edge !== undefined) { dock.setEdge(t.value); document.body.dataset.edge = t.value }
    if (t.dataset.thing !== undefined) dock.choose([...box.querySelectorAll("[data-thing]:checked")].map(c => c.value));
    if (t.dataset.hide !== undefined) { dock.hide = t.checked; dock.wake() }
});
document.addEventListener("dockchange", e => { if (e.detail.id !== "mine") { if (JSON.stringify(e.detail.style) !== JSON.stringify(style)) past.push(style); shader = e.detail.shader ?? shader; style = structuredClone(e.detail.style); show() } });

// ---- buttons --------------------------------------------------------------------------------------------------------
const any = l => l[Math.floor(Math.random() * l.length)];
const hsl = (h, s, l) => "#" + [0, 8, 4].map(n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0") }).join("").toUpperCase();
function surprise() {
    const hue = Math.random() * 360, material = any(rules.material.filter(m => m !== "clear"));
    const made = { shape: any(rules.shape.filter(s => s !== "compact")), material, hover: any(rules.hover.filter(h => h !== "none")), launch: any(rules.launch.filter(l => l !== "none")), reveal: any(rules.reveal), indicator: any(["dots", "bar", "glow", "number"]), iconShape: any(["none", "none", "circle", "squircle", "hexagon"]),
        size: { icon: 44 + Math.floor(Math.random() * 12), magnified: 84, padding: 8, spacing: 8, edgeGap: 10, roundness: Math.round(Math.random() * 50) / 100 } };
    if (material === "solid") Object.assign(made, { color: hsl(hue, 0.75, 0.3 + Math.random() * 0.45), indicatorColor: hsl(hue + 150, 0.9, 0.62) });
    if (material === "neon") Object.assign(made, { border: hsl(hue, 0.95, 0.65), glow: hsl(hue, 0.95, 0.6), indicatorColor: hsl(hue, 0.95, 0.72) });
    return made;
}
box.addEventListener("click", e => {
    const b = e.target.closest("button"), at = { x: e.clientX, y: e.clientY };
    if (!b) return;
    const set = next => { style = next; clearTimeout(waiting); lastKey = ""; wear(mine(), at).then(show) };
    if (b.dataset.clear) { const key = b.dataset.clear; remember("clear"); delete style[key]; if (key === "border") delete style.borderWidth; if (key === "glow") delete style.glowSize; if (key === "color") delete style.color2; apply(at) }
    if (b.dataset.surprise !== undefined) { past.push(style); set(surprise()) }
    if (b.dataset.undo !== undefined && past.length) set(past.pop());
    if (b.dataset.show) demo[b.dataset.show]();
    if (b.dataset.link !== undefined) navigator.clipboard.writeText(link()).then(() => b.textContent = "Link copied", () => b.textContent = "Couldn’t copy").then(() => setTimeout(() => b.textContent = "Copy a link to it", 1800));
});
if (whole && location.hash.startsWith("#dock=")) {
    try { const sent = clean(JSON.parse(atob(location.hash.slice(6).replace(/-/g, "+").replace(/_/g, "/")))); if (sent) { style = sent; wear(mine()).then(show) } } catch {}   // a broken link opens the playground as it was
    history.replaceState(null, "", location.pathname);
}
show();
