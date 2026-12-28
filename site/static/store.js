// The marketplace page. Everything shown comes from index.json, and is added as text, never as HTML.
const $ = s => document.querySelector(s);
const grid = $("#grid"), state = $("#state"), dialog = $("#detail"), search = $("#search");
let all = [], kind = "";

function el(tag, props = {}, ...children) {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...children.filter(c => c !== null && c !== undefined));
    return e;
}
const permissionText = {};
const kinds = e => [e.widgets?.length ? "Widget" : null, e.docks?.length ? "Dock" : null].filter(Boolean).join(" and ");

function draw() {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    const shown = all.filter(e => (!kind || e[kind]?.length) && words.every(w => `${e.name} ${e.description} ${e.author.name} ${e.category}`.toLowerCase().includes(w)));
    grid.replaceChildren(...shown.map(e => el("li", {}, el("a", { href: "#/" + e.id },
        e.screenshots[0] ? el("img", { className: "shot", src: e.screenshots[0], alt: "", loading: "lazy" }) : el("span", { className: "shot none" }),
        el("span", { className: "row" }, el("img", { src: e.icon, alt: "", width: 44, height: 44 }),
            el("span", {}, el("b", { textContent: e.name }), el("span", { textContent: e.description }), el("small", { textContent: `${kinds(e)} by ${e.author.name}` })))))));
    state.textContent = shown.length ? "" : all.length ? "Nothing matches." : "Nothing here yet.";
    state.hidden = shown.length > 0;
}

function show() {
    const e = all.find(x => "#/" + x.id === decodeURIComponent(location.hash));
    if (!e) { if (dialog.open) dialog.close(); return }
    const groups = [];
    const hosts = e.permissions.filter(p => p.startsWith("network:")).map(p => p.slice(8) === "*" ? "any site" : p.slice(8));
    if (hosts.length) groups.push(["Use the internet", "Connect to: " + hosts.join(", ")]);
    for (const p of e.permissions) if (permissionText[p]) groups.push([permissionText[p].title, permissionText[p].detail]);
    const close = el("button", { className: "close", ariaLabel: "Close", textContent: "×" });
    close.onclick = () => dialog.close();
    dialog.querySelector(".body").replaceChildren(close,
        el("div", { className: "row" }, el("img", { src: e.icon, alt: "", width: 72, height: 72 }), el("div", {}, el("h2", { id: "detail-name", textContent: e.name }), el("p", { textContent: e.description }))),
        ...e.screenshots.map((s, i) => el("img", { className: "shot", src: s, alt: `${e.name}, picture ${i + 1}` })),
        el("h3", { textContent: "Add it" }),
        el("p", { textContent: `In Dock-Ock, open Settings, then Marketplace, and search for “${e.name}”.` }),
        el("h3", { textContent: "What it can do" }),
        groups.length ? el("dl", {}, ...groups.flatMap(([t, d]) => [el("dt", { textContent: t }), el("dd", { textContent: d })])) : el("p", { textContent: "Nothing beyond drawing itself and remembering its own settings." }),
        el("p", { className: "facts", textContent: [`By ${e.author.name}`, `Version ${e.version}`, e.updated && `Updated ${new Date(e.updated + "T12:00").toLocaleDateString()}`, `${Math.max(1, Math.round(e.size / 1024))} KB`, `License: ${e.license}`].filter(Boolean).join(" · ") }));
    if (!dialog.open) dialog.showModal();
}
dialog.addEventListener("close", () => { if (location.hash.startsWith("#/")) history.pushState(null, "", location.pathname + location.search) });
dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close() });
addEventListener("hashchange", show);
addEventListener("popstate", show);
search.addEventListener("input", draw);
for (const b of document.querySelectorAll(".filters button")) b.onclick = () => {
    kind = b.dataset.kind;
    for (const o of document.querySelectorAll(".filters button")) o.setAttribute("aria-pressed", o === b);
    draw();
};

// The strip at the top steps through the docks people can get, using their own first screenshot.
function stage() {
    const docks = all.filter(e => e.docks?.length && e.screenshots[0]), figure = $("#stage");
    if (!docks.length) return;
    const img = figure.querySelector("img"), caption = figure.querySelector("figcaption");
    let i = -1;
    const next = async () => {
        i = (i + 1) % docks.length;
        const e = docks[i], ready = new Image();
        ready.src = e.screenshots[0];
        try { await ready.decode() } catch { return }
        img.src = ready.src;
        img.alt = `The dock ${e.name}`;
        caption.replaceChildren(el("a", { href: "#/" + e.id, textContent: e.name }));
        figure.hidden = false;
    };
    next();
    if (docks.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => { if (!document.hidden && !figure.matches(":hover, :focus-within") && !dialog.open) next() }, 5000);
}

try {
    const [index, rules] = await Promise.all(["index.json", "rules.json"].map(f => fetch(f, { cache: "no-cache" }).then(r => r.ok ? r.json() : Promise.reject(r.status))));
    Object.assign(permissionText, rules.permissions);
    all = index.extensions.sort((a, b) => a.name.localeCompare(b.name));
    draw();
    stage();
    show();
} catch {
    state.textContent = "The list couldn't be loaded. Reload the page to try again.";
}
