// A dock for the web that understands the same style settings as Dock-Ock. It draws itself inside
// `root`, which plays the part of the screen, and only runs while something moves.

const materials = {
    glass: { opacity: 0.55, blur: true, shadow: 0.28, glass: true },
    clear: { opacity: 0.14, blur: true, shadow: 0.16, glass: true, color: { light: "#FFFFFF", dark: "#101014" } },
    solid: { opacity: 1, shadow: 0.28, color: { light: "#F6F6F8", dark: "#1E1E22" }, border: { light: "#00000018", dark: "#FFFFFF1C" }, borderWidth: 1 },
    outline: { opacity: 0.04, shadow: 0, color: { light: "#FFFFFF", dark: "#000000" }, border: { light: "#1D1D1FB0", dark: "#F5F5F7C0" }, borderWidth: 1.5 },
    neon: { opacity: 0.86, shadow: 0.1, color: { light: "#12121C", dark: "#0A0A12" }, border: "accent", borderWidth: 1.5, glow: "accent", glowSize: 16, ink: "#F5F5F7" },
    paper: { opacity: 1, shadow: 0.24, color: { light: "#F6EFE1", dark: "#2C2822" }, color2: { light: "#EFE4D0", dark: "#25211C" }, border: { light: "#CDBFA466", dark: "#6B604F66" }, borderWidth: 1, grain: 0.55 },
    pixel: { opacity: 1, shadow: 0, color: { light: "#E8E4FF", dark: "#1B1B3A" }, border: { light: "#3B2E8C", dark: "#8F7BFF" }, borderWidth: 4, pixelSize: 4 }
};
const baseSize = { icon: 52, magnified: 92, padding: 6, spacing: 5, edgeGap: 6, roundness: 0.32 };
const make = (tag, name, parent) => { const e = document.createElement(tag); if (name) e.className = name; parent?.append(e); return e };
const ns = "http://www.w3.org/2000/svg";
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const ease = (from, to, dt, speed) => Math.abs(to - from) < 0.002 ? to : from + (to - from) * (1 - Math.exp(-dt * speed));
const fade = (hex, a) => hex.slice(0, 7) + Math.round(a * (hex.length === 9 ? parseInt(hex.slice(7), 16) : 255)).toString(16).padStart(2, "0");
export const luminance = hex => [1, 3, 5].reduce((sum, at, i) => { const c = parseInt(hex.slice(at, at + 2), 16) / 255; return sum + [0.2126, 0.7152, 0.0722][i] * (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4) }, 0);

export function resolve(style = {}, dark, accent) {
    const m = materials[style.material] ?? materials.glass;
    const get = (key, otherwise) => style[key] ?? m[key] ?? otherwise;
    const colour = (key, otherwise) => { let c = get(key); if (c && typeof c === "object") c = dark ? c.dark : c.light; return c === "accent" ? accent : c ?? otherwise };
    const color = colour("color", dark ? "#242429" : "#F6F6F8");
    return {
        shape: style.shape ?? "floating", material: style.material ?? "glass", hover: style.hover ?? "magnify", launch: style.launch ?? "bounce", reveal: style.reveal ?? "slide",
        indicator: style.indicator ?? "dots", iconShape: style.iconShape ?? "none", color, color2: colour("color2", color), opacity: get("opacity"), blur: m.blur || get("opacity") < 0.97 && style.material !== "outline",
        glass: !!m.glass, border: colour("border", "#00000000"), borderWidth: get("borderWidth", 0), glow: colour("glow", accent), glowSize: get("glowSize", 0), shadow: get("shadow"), grain: get("grain", 0),
        pixel: style.material === "pixel" ? get("pixelSize", 4) : 0, ink: colour("ink", dark ? "#F5F5F7" : "#1D1D1F"), iconBackground: colour("iconBackground", dark ? "#34343A" : "#FFFFFF"),
        iconScale: get("iconScale", style.iconShape && style.iconShape !== "none" ? 0.7 : 1), iconTint: colour("iconTint"), iconTintAmount: get("iconTintAmount", style.iconTint ? 1 : 0),
        iconSaturation: get("iconSaturation", 0), indicatorColor: colour("indicatorColor"), shader: style.shader, size: { ...baseSize, ...style.size }
    };
}

export class Dock {
    // items: { id, name, kind: "app" | "widget" | "separator", span, draw(el), click(dock), panel(el, dock), windows }
    constructor(root, { items, style, dark = false, accent = "#007455", edge = "bottom", window: whole = false }) {
        Object.assign(this, { root, whole, dark, accent, edge, hide: false, inside: false, at: 0, t: 0, shown: 1, spread: 1, hot: -1, last: 0, frameId: 0, opened: null, drag: null });
        this.el = make("div", "dk", root);
        this.plates = make("div", "dk-plates", this.el);
        this.row = make("div", "dk-row", this.el);
        this.row.setAttribute("role", "toolbar");
        this.row.setAttribute("aria-label", "Dock");
        this.tip = make("div", "dk-tip", this.el);
        this.tip.setAttribute("aria-hidden", "true");
        this.setItems(items);
        this.setStyle(style);
        const surface = whole ? window : root;
        surface.addEventListener("pointermove", e => this.moved(e), { passive: true });
        (whole ? document.documentElement : root).addEventListener("pointerleave", e => e.pointerType === "touch" || this.leave());
        if (whole) window.addEventListener("pointerdown", e => this.reached(e));
        this.row.addEventListener("contextmenu", e => { if (this.touch || this.drag) e.preventDefault() });   // holding an icon picks it up
        this.el.addEventListener("pointerdown", e => this.pressed(e));
        this.row.addEventListener("dragstart", e => e.preventDefault());   // selected text would start a drag of its own
        window.addEventListener("pointerup", e => this.released(e));
        window.addEventListener("pointercancel", () => { clearTimeout(this.hold); this.drag?.item.el.classList.remove("held"); this.drag = null; this.touch = false; this.leave() });
        this.row.addEventListener("keydown", e => this.keyed(e));
        this.row.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) this.point(this.items.findIndex(i => i.el === e.target)) });
        this.row.addEventListener("focusout", () => { if (this.byKey) { this.byKey = false; this.leave() } });
        document.addEventListener("pointerdown", e => { if (this.opened && !this.el.contains(e.target) && !e.target.closest("[data-panel]")) this.close() });
        document.addEventListener("keydown", e => { if (e.key === "Escape" && this.opened) { const back = this.opened.item.el; this.close(); back.focus() } });
        new ResizeObserver(() => this.wake()).observe(root);
        document.addEventListener("visibilitychange", () => this.wake());
    }

    get vertical() { return this.edge !== "bottom" }

    setItems(items) {
        this.close?.();
        this.row.replaceChildren();
        this.items = items.map(spec => {
            const item = { ...spec, span: spec.span ?? 1, w: 0, slide: 0 };
            if (item.kind === "separator") { item.el = make("span", "dk-sep", this.row); return item }
            const el = item.el = make("button", "dk-item", this.row);
            el.type = "button";
            el.setAttribute("aria-label", item.name);
            el.tabIndex = -1;
            item.glow = make("span", "dk-glow", el);
            item.back = make("span", "dk-back", el);
            item.face = make("span", "dk-face", el);
            item.mark = make("span", "dk-mark", el);
            item.draw(item.face, this);
            el.addEventListener("click", e => { if (this.dragged) return; if (e.detail === 0 || e.pointerType !== "touch") this.use(item) });
            return item;
        });
        const first = this.items.find(i => i.el.tabIndex === -1 && i.kind !== "separator");
        if (first) first.el.tabIndex = 0;
        if (this.s) this.dress();
        this.wake();
    }

    setStyle(style, { dark = this.dark, accent = this.accent, shader } = {}) {
        this.s = resolve(style, dark, accent);
        this.dark = dark; this.accent = accent;
        this.shaderSource = shader;
        this.gl = null;
        this.plates.replaceChildren();
        this.el.classList.toggle("dark", dark);
        this.dress();
        this.spread = this.s.shape === "compact" ? 0 : 1;
        this.wake();
    }

    setEdge(edge) { this.close(); this.edge = edge; this.dress(); this.wake() }

    // Everything about the icons that doesn't change while the pointer moves.
    dress() {
        const s = this.s;
        this.el.dataset.edge = this.edge;
        this.el.style.setProperty("--dk-ink", s.ink);
        this.el.style.setProperty("--dk-mark", s.indicatorColor ?? (s.indicator === "dots" ? s.ink : s.indicator === "number" ? "#E5484D" : this.accent));
        this.el.style.setProperty("--dk-glow", fade(s.glowSize ? s.glow : this.accent, 0.75));
        for (const item of this.items) {
            if (item.kind === "separator") continue;
            item.back.className = "dk-back " + s.iconShape;
            item.back.style.background = s.iconBackground;
            const inShape = s.iconShape !== "none" && item.kind === "app";
            item.face.style.transform = inShape ? `scale(${s.iconScale})` : "";
            item.back.hidden = !inShape;
            item.face.style.filter = s.iconSaturation ? `saturate(${1 + s.iconSaturation})` : "";
            const kind = this.vertical && s.indicator === "label" ? "bar" : s.indicator;
            item.mark.className = "dk-mark " + kind;
            item.mark.replaceChildren();
            const n = item.windows ?? 0;
            if (kind === "label") item.mark.textContent = item.short ?? item.name;
            else if (n && kind === "number") item.mark.textContent = n;
            else if (n && kind === "dots") for (let i = 0; i < Math.min(3, n); i++) make("i", "", item.mark);
            item.mark.hidden = kind === "none" || (kind !== "label" && !n);
        }
    }

    // ---- geometry: `along` runs beside the screen's edge, `across` away from it ------------------------
    measure() {
        const s = this.s, long = this.vertical ? this.root.clientHeight : this.root.clientWidth;
        const label = s.indicator === "label" && !this.vertical ? 13 : 0;
        const length = i => i.kind === "separator" ? (s.shape === "islands" ? 0.34 : 0.2) * s.size.icon : s.size.icon * (this.vertical ? 1 : i.span);
        const total = this.items.reduce((sum, i, n) => sum + length(i) + (n ? s.size.spacing : 0), 0);
        const flush = s.shape === "bar" || s.shape === "notch";
        const across = this.vertical ? this.root.clientWidth : this.root.clientHeight;
        // The corner stays free for the button that puts the dock away. On a phone the dock is smaller, and moves aside for it.
        const phone = this.whole && !this.vertical && long <= 700, corner = phone ? 62 + s.size.padding : 0;
        const free = !this.whole ? 24 : phone ? 72 : this.vertical || long <= 1120 ? 128 : 272;
        const fit = Math.min(phone || this.whole && across < 480 && !this.vertical ? 0.72 : 1, (long - free) / (total + 2 * s.size.padding + (s.shape === "notch" ? 36 : 0)));
        const icon = s.size.icon * fit, gap = s.size.spacing * fit, pad = s.size.padding * fit;
        const start = Math.min((long - total * fit) / 2, long - corner - total * fit);
        let at = start;
        for (const i of this.items) { i.rest = at; i.len = length(i) * fit; at += i.len + gap }
        return { long, icon, gap, pad, total: total * fit, start, edge: flush ? 0 : s.size.edgeGap, thick: icon + 2 * pad + label * fit, label: label * fit,
                 grown: s.hover === "magnify" ? Math.min(Math.max(s.size.magnified, s.size.icon) * fit, icon * 2.2) : icon, bend: s.shape === "arc" ? Math.min(30, total * fit * 0.045) : 0 };
    }

    closeness(item, m) {   // 1 under the pointer, falling smoothly to 0 a few icons away
        const d = Math.abs(this.at - item.rest - item.len / 2) / (m.icon * 2.7);
        return d >= 1 ? 0 : (1 - d * d) ** 2;
    }

    frame(now) {
        this.frameId = 0;
        const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016), s = this.s, m = this.m = this.measure();
        this.last = now;
        const active = this.inside || this.drag?.moving, quick = calm.matches ? 60 : 1;
        const before = this.items.map(i => [i.w, i.slide]).flat().concat(this.t, this.shown, this.spread);
        this.t = ease(this.t, active ? 1 : 0, dt, 13 * quick);
        this.shown = ease(this.shown, this.hide && !active && !this.opened ? 0 : 1, dt, 10 * quick);
        this.spread = ease(this.spread, s.shape === "compact" && !active && !this.opened ? 0 : 1, dt, 11 * quick);

        // Sizes, and offsets that keep whatever is under the pointer under it.
        let grown = 0, before0 = 0;
        const at = Math.max(m.start, Math.min(m.start + m.total, this.at));
        for (const i of this.items) {
            const more = s.hover === "magnify" && i.kind !== "separator" ? (m.grown / m.icon - 1) * this.closeness(i, m) * this.t * i.len : 0;
            i.size = i.len + more;
            grown += more;
            before0 += more * Math.max(0, Math.min(1, (at - i.rest) / i.len));
        }
        let along = m.start - before0;
        const room = m.pad + 6;
        along = Math.max(Math.min(room, m.start), Math.min(m.long - room - m.total - grown, along));
        const first = along;
        for (const i of this.items) { i.along = along; along += i.size + m.gap }
        const end = along - m.gap;

        // Which one is under the pointer.
        this.hot = -1;
        if (active) this.items.forEach((i, n) => { if (i.kind !== "separator" && this.at >= i.along - m.gap / 2 && this.at < i.along + i.size + m.gap / 2) this.hot = n });
        const off = s.reveal === "slide" ? (1 - this.shown) * -(m.thick + m.edge + 20) : 0;
        const big = Math.max(m.grown, m.icon);
        this.items.forEach((i, n) => {
            i.w = ease(i.w, n === this.hot && !this.drag?.moving ? 1 : 0, dt, 16 * quick);
            i.slide = ease(i.slide, 0, dt, 14 * quick);
            let rise = 0, turn = 0, scale = 1;
            const near = this.closeness(i, m) * this.t;
            if (s.hover === "lift") rise = i.w * m.icon * 0.2;
            if (s.hover === "wave") rise = near * m.icon * 0.36;
            if (s.hover === "tilt") { turn = i.w * -9; rise = i.w * 4 }
            if (s.hover === "pop") scale = 1 + i.w * 0.24;
            const u = m.bend ? 2 * (i.along + i.size / 2 - first) / Math.max(1, end - first) - 1 : 0;
            const bend = m.bend * (1 - u * u);
            if (m.bend) turn += u * 5;
            const visible = s.shape === "compact" ? this.spread : 1;
            this.place(i, i.along + i.slide, m.edge + m.pad + m.label + bend + rise + off, i.size, i.kind === "separator" || this.vertical ? i.size : i.size / i.span, turn, scale * (0.4 + 0.6 * visible), visible, m, big);
        });
        this.base = { first, end };
        this.drawPlates(first, end, off, m);
        this.el.style.opacity = s.reveal === "slide" ? 1 : this.shown;
        this.plates.style.transform = this.row.style.transform = s.reveal === "grow" && this.shown < 1 ? `scale(${0.7 + 0.3 * this.shown})` : "";
        this.showTip(m);
        if (this.opened) this.placePanel(m);

        const after = this.items.map(i => [i.w, i.slide]).flat().concat(this.t, this.shown, this.spread);
        if (after.some((v, n) => v !== before[n]) || this.drag?.moving || (this.gl?.moves && !document.hidden && !calm.matches)) this.wake();
    }
    wake() { if (!this.frameId && !document.hidden && !this.asleep) this.frameId = requestAnimationFrame(t => this.frame(t)) }

    place(i, along, across, length, deep, turn, scale, visible, m, big) {
        const W = this.root.clientWidth, H = this.root.clientHeight, v = this.vertical;
        if (i.kind === "separator") {
            const line = m.icon * 0.62, a = along + length / 2, c = across + (m.icon - line) / 2;
            i.el.style.cssText = `opacity:${this.s.shape === "islands" ? 0 : 0.28 * visible};` + (v ? `width:${line}px;height:1px;transform:translate(${this.edge === "left" ? c : W - c - line}px,${a}px)` : `width:1px;height:${line}px;transform:translate(${a}px,${H - c - line}px)`);
            return;
        }
        if (this.drag?.moving && this.drag.item === i) {
            i.el.style.transform = `translate(${this.drag.x - i.el.offsetWidth / 2}px,${this.drag.y - i.el.offsetHeight / 2}px) scale(${m.icon / big * (this.drag.away ? 0.8 : 1.1)})`;
            i.el.style.opacity = this.drag.away ? 0.55 : 1;
            return;
        }
        // Drawn at its largest size and scaled down, so it stays sharp while it grows.
        const w = big * (v ? 1 : i.span), k = deep / big;
        const x = v ? (this.edge === "left" ? across : W - across - big) : along + length / 2 - w / 2;
        const y = v ? along + length / 2 - big / 2 : H - across - big;
        i.el.style.width = w + "px"; i.el.style.height = big + "px";
        i.el.style.transformOrigin = v ? `${this.edge} center` : "center bottom";
        i.el.style.transform = `translate(${x}px,${y}px) rotate(${turn}deg) scale(${k * scale})`;
        i.el.style.opacity = visible;
        i.el.style.setProperty("--w", this.s.hover === "glow" ? i.w : 0);
        i.el.style.setProperty("--k", 1 / k);
        i.el.style.pointerEvents = visible < 0.5 ? "none" : "";
        i.center = along + length / 2;
        i.top = across + deep * scale;
    }

    // ---- the surface --------------------------------------------------------------------------------------
    drawPlates(first, end, off, m) {
        const s = this.s, a0 = first - m.pad, a1 = end + m.pad;
        if (s.shape === "arc" || s.shape === "notch") return this.drawOutline(a0, a1, off, m);
        let parts = [[a0, a1]];
        if (s.shape === "bar") parts = [[0, m.long]];
        if (s.shape === "islands") {
            parts = [];
            let run = null;
            for (const i of [...this.items, { kind: "separator" }]) {
                if (i.kind === "separator") { if (run) parts.push([run[0] - m.pad, run[1] + m.pad]); run = null }
                else run = [run ? run[0] : i.along, i.along + i.size];
            }
        }
        if (s.shape === "compact") { const c = (a0 + a1) / 2, half = 46 + ((a1 - a0) / 2 - 46) * this.spread; parts = [[c - half, c + half]] }
        while (this.plates.children.length > parts.length) this.plates.lastChild.remove();
        while (this.plates.children.length < parts.length) this.addPlate();
        const thick = s.shape === "compact" ? 14 + (m.thick - 14) * this.spread : m.thick;
        parts.forEach(([p0, p1], n) => {
            const el = this.plates.children[n], across = m.edge + off, long = p1 - p0, v = this.vertical;
            const w = v ? thick : long, h = v ? long : thick;
            const x = v ? (this.edge === "left" ? across : this.root.clientWidth - across - thick) : p0, y = v ? p0 : this.root.clientHeight - across - thick;
            el.style.width = w + "px"; el.style.height = h + "px";
            el.style.transform = `translate(${x}px,${y}px)`;
            const r = s.shape === "bar" ? 0 : Math.min(thick * s.size.roundness, thick / 2);
            if (s.pixel) {
                const p = s.pixel, steps = Math.max(1, Math.round(r / p)), shape = pixelCorners(steps, p);
                el.style.clipPath = shape; el.firstChild.style.clipPath = shape;
            } else el.style.borderRadius = r + "px";
            el.style.setProperty("--x", (v ? this.cross - x : this.at - x) + "px");
            el.style.setProperty("--y", (v ? this.at - y : this.cross - y) + "px");
            el.style.setProperty("--light", this.t);
            if (n === 0 && this.gl) this.gl.draw(w, h, this.at - p0, this.t, performance.now() / 1000);
        });
    }

    addPlate() {
        const s = this.s, el = make("div", "dk-plate", this.plates);
        const fill = `linear-gradient(${fade(s.color, s.opacity)}, ${fade(s.color2, s.opacity)})`;
        if (s.pixel) { el.style.background = s.border; make("i", "", el).style.cssText = `position:absolute;inset:${s.borderWidth}px;background:${fill}`; return }
        el.style.background = fill;
        const shadows = [`0 10px 30px rgb(10 5 30 / ${s.shadow})`, `0 2px 5px rgb(10 5 30 / ${s.shadow * 0.6})`];
        if (s.borderWidth) shadows.push(`inset 0 0 0 ${s.borderWidth}px ${s.border}`);
        if (s.glowSize) shadows.push(`0 0 ${s.glowSize}px ${fade(s.glow, 0.7)}`);
        if (s.glass) shadows.push(`inset 0 1px 0 rgb(255 255 255 / ${this.dark ? 0.35 : 0.95})`, `inset 0 -1px 0 rgb(255 255 255 / ${this.dark ? 0.08 : 0.4})`, `0 0 0 .5px rgb(0 0 0 / ${this.dark ? 0.5 : 0.13})`);
        el.style.boxShadow = shadows.join(",");
        if (s.blur) el.style.backdropFilter = el.style.webkitBackdropFilter = "blur(22px) saturate(1.7)";
        if (this.shaderSource && !this.gl) { const canvas = make("canvas", "dk-shader", el); this.gl = shader(canvas, this.shaderSource, s, this.dark, this.accent); if (!this.gl) canvas.remove() }
        if (s.glass) make("i", "dk-light", el);
        if (s.grain) make("i", "dk-grain", el).style.opacity = s.grain;
        // The border is drawn again on top, or a shader would cover it.
        if (this.gl && s.borderWidth) make("i", "dk-rim", el).style.boxShadow = `inset 0 0 0 ${s.borderWidth}px ${s.border}`;
    }

    // Arcs and notches aren't rectangles, so they are drawn as one path.
    drawOutline(a0, a1, off, m) {
        const s = this.s, W = this.root.clientWidth, H = this.root.clientHeight;
        let svg = this.plates.firstChild;
        if (svg?.tagName !== "svg") {
            this.plates.replaceChildren();
            const id = "m" + Math.random().toString(36).slice(2);
            svg = document.createElementNS(ns, "svg");
            svg.setAttribute("class", "dk-outline");
            svg.innerHTML = s.shape === "arc"
                ? `<mask id="${id}" maskUnits="userSpaceOnUse" x="-100" y="-100" width="9999" height="9999"><path stroke="#fff"/><path stroke="#000"/></mask><path stroke="${s.border}" mask="url(#${id})"/><path stroke="${s.color}" stroke-opacity="${s.opacity}"/>`
                : `<path fill="${s.color}" fill-opacity="${s.opacity}" stroke="${s.border}" stroke-width="${s.borderWidth}"/>`;
            svg.style.filter = [s.glowSize && `drop-shadow(0 0 ${s.glowSize * 0.45}px ${fade(s.glow, 0.85)})`, s.shadow && `drop-shadow(0 8px 14px rgb(10 5 30 / ${s.shadow}))`].filter(Boolean).join(" ");
            this.plates.append(svg);
        }
        const p = (a, c) => { const d = c + off + m.edge; return this.vertical ? `${this.edge === "left" ? d : W - d} ${a}` : `${a} ${H - d}` };
        let d;
        if (s.shape === "arc") {
            const mid = m.thick / 2, r = m.thick / 2 - 2;
            d = `M${p(a0 + r - m.pad, mid)} Q${p((a0 + a1) / 2, mid + 2 * m.bend)} ${p(a1 - r + m.pad, mid)}`;
            const paths = svg.querySelectorAll("path"), widths = [m.thick + 2 * s.borderWidth, m.thick, m.thick + 2 * s.borderWidth, m.thick];
            paths.forEach((e, n) => { e.setAttribute("d", d); e.setAttribute("stroke-width", widths[n]); e.setAttribute("stroke-linecap", "round"); e.setAttribute("fill", "none") });
        } else {
            const c = 18, r = Math.min(m.thick * s.size.roundness, m.thick / 2), t = m.thick, b = -2 - s.borderWidth;
            d = `M${p(a0 - c, b)} L${p(a0 - c, 0)} Q${p(a0, 0)} ${p(a0, c)} L${p(a0, t - r)} Q${p(a0, t)} ${p(a0 + r, t)} L${p(a1 - r, t)} Q${p(a1, t)} ${p(a1, t - r)} L${p(a1, c)} Q${p(a1, 0)} ${p(a1 + c, 0)} L${p(a1 + c, b)} Z`;
            svg.firstChild.setAttribute("d", d);
        }
    }

    showTip(m) {
        const item = this.items[this.hot], show = item && this.inside && !this.opened && !this.drag?.moving && this.s.indicator !== "label";
        this.tip.classList.toggle("on", !!show);
        if (!show) return;
        const text = typeof item.tip === "function" ? item.tip() : item.name;
        if (this.tip.textContent !== text) this.tip.textContent = text;
        this.stand(this.tip, item, 10);
    }

    // Puts a box beside an item, inside the screen.
    stand(box, item, distance) {
        const W = this.root.clientWidth, H = this.root.clientHeight, w = box.offsetWidth, h = box.offsetHeight, v = this.vertical;
        const along = Math.max(10, Math.min((v ? H - h : W - w) - 10, item.center - (v ? h : w) / 2)), across = item.top + distance;
        const x = v ? (this.edge === "left" ? across : W - across - w) : along, y = v ? along : H - across - h;
        box.style.left = x + "px"; box.style.top = y + "px";
        box.style.transformOrigin = v ? `${this.edge === "left" ? "left" : "right"} ${item.center - along}px` : `${item.center - along}px bottom`;
    }

    // ---- panels --------------------------------------------------------------------------------------------
    open(id, { focus = false } = {}) {
        const item = this.items.find(i => i.id === id);
        if (!item?.panel) return;
        this.close();
        const box = make("div", "dk-panel" + (item.bare ? " bare" : ""), this.el);
        box.setAttribute("role", "dialog");
        box.setAttribute("aria-label", item.name);
        this.opened = { item, box, done: item.panel(box, this) };
        item.el.setAttribute("aria-expanded", "true");
        this.frame(performance.now());
        if (focus) box.querySelector("input, textarea, button, a")?.focus({ preventScroll: true });
        this.onopen?.(id);
    }
    placePanel(m) { this.stand(this.opened.box, { center: this.opened.item.center, top: m.edge + m.thick + m.bend }, 12) }
    close() {
        if (!this.opened) return;
        const { box, item, done } = this.opened;
        this.opened = null;
        done?.();
        item.el.removeAttribute("aria-expanded");
        box.classList.add("leaving");
        box.inert = true;
        setTimeout(() => box.remove(), calm.matches ? 0 : 160);
        this.onclose?.(item.id);
        this.wake();
    }

    use(item, keyboard) {
        if (item.panel) return this.opened?.item === item ? this.close() : this.open(item.id, { focus: keyboard });
        this.close();
        item.click?.(this);
    }
    replay() {   // shows how the dock appears
        this.close();
        this.shown = 0;
        this.wake();
    }
    launch(id, then) {
        const item = this.items.find(i => i.id === id), kind = this.s.launch;
        if (!item || kind === "none" || calm.matches) return then?.();
        item.face.classList.remove("bounce", "pulse", "spin");
        void item.face.offsetWidth;
        item.face.classList.add(kind);
        setTimeout(() => { item.face.classList.remove(kind); then?.() }, 720);
    }

    // ---- input ---------------------------------------------------------------------------------------------
    where(e) {
        const r = this.root.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        return { x, y, along: this.vertical ? y : x, across: this.edge === "bottom" ? r.height - y : this.edge === "left" ? x : r.width - x };
    }
    moved(e) {
        if (!this.m) return;
        const p = this.where(e), m = this.m;
        this.at = p.along; this.byKey = false;
        this.cross = this.vertical ? p.x : p.y;
        if (this.drag) return this.dragging(p);
        if (this.touch && Math.hypot(p.x - this.touch.x, p.y - this.touch.y) > 9) clearTimeout(this.hold);
        const reach = this.hide && this.shown < 0.3 ? 14 : m.edge + m.thick + (this.inside ? Math.max(m.grown - m.icon, 6) + m.bend : m.bend);
        const small = this.s.shape === "compact" && this.spread < 0.3, mid = m.start + m.total / 2;
        const from = small ? mid - 60 : this.s.shape === "bar" ? 0 : (this.base?.first ?? m.start) - m.pad - 6, to = small ? mid + 60 : this.s.shape === "bar" ? m.long : (this.base?.end ?? m.start + m.total) + m.pad + 6;
        const inPanel = this.opened?.box.contains(e.target);
        const inside = !inPanel && p.across >= -2 && p.across <= reach && p.along >= from && p.along <= to;
        if (inside || this.inside) this.wake();
        this.inside = inside;
    }
    reached(e) {   // a finger has no pointer to rest on the edge: touching it brings a hidden dock back, touching the page sends it away
        if (!this.hide || !this.m || e.pointerType !== "touch" || this.el.contains(e.target)) return;
        const p = this.where(e);
        this.inside = this.shown < 0.3 && p.across <= 36;
        if (this.inside) this.at = p.along;
        this.wake();
    }
    leave() { if (this.inside && !this.drag?.moving) { this.inside = false; this.wake() } }
    point(n) {   // from the keyboard
        const item = this.items[n];
        if (!item) return;
        this.m ??= this.measure();
        this.at = item.rest + item.len / 2; this.inside = true; this.byKey = true;
        this.wake();
    }
    keyed(e) {
        const n = this.items.findIndex(i => i.el === e.target);
        if (n < 0) return;
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (step || e.key === "Home" || e.key === "End") {
            e.preventDefault();
            const list = this.items.filter(i => i.kind !== "separator"), now = list.indexOf(this.items[n]);
            const next = e.key === "Home" ? list[0] : e.key === "End" ? list.at(-1) : list[(now + step + list.length) % list.length];
            e.target.tabIndex = -1; next.el.tabIndex = 0; next.el.focus();
        } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this.use(this.items[n], true) }
    }

    pressed(e) {
        if (e.button || !this.m) return;
        const el = e.target.closest(".dk-item"), item = el && this.items.find(i => i.el === el), p = this.where(e);
        this.dragged = false;
        if (e.pointerType === "touch") {   // slide a finger along the dock, and let go on the one you want
            if (e.target.closest(".dk-panel")) return;
            this.touch = { x: p.x, y: p.y };
            clearTimeout(this.hold);
            this.hold = setTimeout(() => {
                const held = this.touch && this.items[this.hot];
                if (!held) return;
                this.drag = { item: held, x0: p.x, y0: p.y, moving: false };
                this.touch = false; this.inside = false;
                held.el.classList.add("held");
                navigator.vibrate?.(10);
                this.wake();
            }, 420);
            this.at = p.along; this.cross = this.vertical ? p.x : p.y; this.inside = true;
            if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
            return this.frame(performance.now());   // a quick tap can end before the next frame
        }
        if (item) this.drag = { item, x0: p.x, y0: p.y, moving: false };
    }
    dragging(p) {
        const d = this.drag;
        if (!d.moving && Math.hypot(p.x - d.x0, p.y - d.y0) < 7) return;
        if (!d.moving) { this.close(); d.item.el.classList.add("held") }
        d.moving = true;
        Object.assign(d, { x: p.x, y: p.y, away: p.across > this.m.edge + this.m.thick + 90 });
        const from = this.items.indexOf(d.item);
        let to = this.items.findIndex(i => i !== d.item && p.along < i.rest + i.len / 2);
        if (to < 0) to = this.items.length;
        if (to > from) to--;
        if (to !== from && !d.away) {
            const was = new Map(this.items.map(i => [i, i.rest + i.slide]));
            this.items.splice(to, 0, this.items.splice(from, 1)[0]);
            this.measure();
            for (const i of this.items) i.slide = was.get(i) - i.rest;
            this.row.append(...this.items.map(i => i.el));
        }
        this.wake();
    }
    released(e) {
        clearTimeout(this.hold);
        if (this.touch) {
            this.touch = false;
            const item = this.items[this.hot];
            this.inside = false;
            if (item && this.where(e).across < this.m.thick + 60) this.use(item);
            return this.wake();
        }
        const d = this.drag;
        this.drag = null;
        d?.item.el.classList.remove("held");
        if (!d?.moving) return;
        this.dragged = true;
        setTimeout(() => this.dragged = false);
        d.item.slide = (this.vertical ? d.y : d.x) - d.item.rest - d.item.len / 2;
        if (d.away && !d.item.keep) {
            const rest = new Map(this.items.map(i => [i, i.rest]));
            this.items.splice(this.items.indexOf(d.item), 1);
            d.item.el.remove();
            this.measure();
            for (const i of this.items) i.slide = rest.get(i) - i.rest;
            this.onremove?.(d.item.id);
        } else this.onmove?.(this.items.map(i => i.id));
        this.wake();
    }
}

function pixelCorners(steps, p) {
    const corner = [];
    for (let i = 0; i < steps; i++) corner.push([i * p, (steps - i) * p], [(i + 1) * p, (steps - i) * p]);
    corner.push([steps * p, 0]);
    const x = v => v + "px", X = v => `calc(100% - ${v}px)`, tl = corner.map(([a, b]) => `${x(a)} ${x(b)}`), tr = corner.map(([a, b]) => `${X(a)} ${x(b)}`).reverse();
    const br = corner.map(([a, b]) => `${X(a)} ${X(b)}`), bl = corner.map(([a, b]) => `${x(a)} ${X(b)}`).reverse();
    return `polygon(${[...tl, ...tr, ...br, ...bl].join(",")})`;
}

// Runs a dock shader from the marketplace. They're written for Vulkan-style GLSL; WebGL wants loose uniforms.
function shader(canvas, source, s, dark, accent) {
    const gl = canvas.getContext("webgl2", { premultipliedAlpha: true });
    if (!gl) return null;
    const names = {};
    const code = "#version 300 es\nprecision highp float;\n" + source.replace(/#version.*\n/, "").replace(/layout\s*\(\s*location[^)]*\)\s*/g, "")
        .replace(/layout\s*\(std140[^)]*\)\s*uniform\s+\w+\s*\{([^}]*)\}\s*;/, (_, body) => body.replace(/\/\/.*$/gm, "").replace(/(\w+)\s+(\w+)\s*;/g, (all, type, name) => { names[name] = type; return `uniform ${type} ${name};` }));
    const build = (type, text) => { const o = gl.createShader(type); gl.shaderSource(o, text); gl.compileShader(o); return o };
    const program = gl.createProgram(), part = build(gl.FRAGMENT_SHADER, code);
    gl.attachShader(program, build(gl.VERTEX_SHADER, "#version 300 es\nout vec2 qt_TexCoord0; void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1); qt_TexCoord0 = vec2(p.x, 1.0 - p.y); gl_Position = vec4(p * 2.0 - 1.0, 0, 1); }"));
    gl.attachShader(program, part);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn(gl.getShaderInfoLog(part)); return null }
    gl.useProgram(program);
    const rgba = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).concat(1);
    const set = (name, ...v) => { if (names[name]) gl["uniform" + v.length + "f"](gl.getUniformLocation(program, name), ...v) };
    set("qt_Opacity", 1); set("dark", dark ? 1 : 0); set("color", ...rgba(s.color)); set("color2", ...rgba(s.color2)); set("accent", ...rgba(accent));
    let W = 0, H = 0;
    return { moves: !!names.time, draw(w, h, x, hover, time) {
        const d = Math.min(2, devicePixelRatio);
        if (W !== Math.ceil(w * d) || H !== Math.ceil(h * d)) { canvas.width = W = Math.ceil(w * d); canvas.height = H = Math.ceil(h * d); gl.viewport(0, 0, W, H) }
        set("size", w, h); set("pointer", x, h / 2); set("hover", hover); set("time", time);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } };
}
