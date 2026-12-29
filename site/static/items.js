// What stands in the dock on this website. Everything is real: the clock is your clock, notes stay in
// your browser, the weather comes from Open-Meteo once you name a town, and the tune is played here.
// Only the calendar is not: it stays on the day Affan was born.
const born = new Date(2006, 0, 26);
const up = document.documentElement.dataset.up ?? "";
const html = (box, text) => { box.insertAdjacentHTML("beforeend", text); return box.lastElementChild };
const picture = name => el => { el.innerHTML = `<img src="${up}${name}" alt="" draggable="false">` };
const svg = (inner, wide = 256) => `<svg viewBox="0 0 ${wide} 256" aria-hidden="true">${inner}</svg>`;
const face = (a = "#2E2A3A", b = "#17141F") => `<defs><linearGradient id="f${a.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="16" y="16" width="224" height="224" rx="54" fill="url(#f${a.slice(1)})"/>`;
const ring = (r, value, color, width = 20) => { const c = 2 * Math.PI * r; return `<circle cx="128" cy="128" r="${r}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="${width}"/><circle cx="128" cy="128" r="${r}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="${c * Math.max(0.001, Math.min(1, value))} ${c}" transform="rotate(-90 128 128)"/>` };
const keep = {
    get(key, otherwise) { try { return JSON.parse(localStorage.getItem("dock-ock." + key)) ?? otherwise } catch { return otherwise } },
    set(key, value) { try { localStorage.setItem("dock-ock." + key, JSON.stringify(value)) } catch {} }
};
const every = (ms, run, el) => { run(); const t = setInterval(() => el && !el.isConnected ? clearInterval(t) : document.hidden || run(), ms) };
const day = new Intl.DateTimeFormat(undefined, { weekday: "long" }), monthYear = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" });
const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

// ---- year progress --------------------------------------------------------------------------------------
function passed(now = new Date()) {
    const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
    const part = (from, to) => (now - from) / (to - from);
    return { day: part(new Date(y, m, d), new Date(y, m, d + 1)), month: part(new Date(y, m, 1), new Date(y, m + 1, 1)), year: part(new Date(y, 0, 1), new Date(y + 1, 0, 1)), left: Math.round((new Date(y, 11, 31) - new Date(y, m, d)) / 864e5) };
}

// ---- focus timer ----------------------------------------------------------------------------------------
const timer = {
    whole: 25 * 60000, end: 0, left: 25 * 60000, watch: new Set(),
    get remaining() { return this.end ? Math.max(0, this.end - Date.now()) : this.left },
    toggle() { if (this.end) { this.left = this.remaining; this.end = 0 } else { if (!this.left) this.left = this.whole; this.end = Date.now() + this.left } this.tell() },
    reset() { this.end = 0; this.left = this.whole; this.tell() },
    tell() { this.watch.forEach(f => f()) }
};
setInterval(() => { if (!timer.end) return; if (!timer.remaining) { timer.end = 0; timer.left = 0 } timer.tell() }, 250);
const minutes = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") };

// ---- the tune: eight notes for eight arms ------------------------------------------------------------------
const tune = {
    playing: false, step: 0, watch: new Set(),
    toggle() {
        this.sound ??= new AudioContext();
        this.playing = !this.playing;
        if (this.playing) { this.sound.resume(); this.next = this.sound.currentTime + 0.05; this.clock = setInterval(() => this.schedule(), 40) } else clearInterval(this.clock);
        this.watch.forEach(f => f());
    },
    schedule() {
        const chords = [[45, 52, 57, 60], [41, 48, 53, 57], [48, 55, 60, 64], [43, 50, 55, 59]], order = [0, 2, 1, 3, 2, 3, 1, 2];
        while (this.next < this.sound.currentTime + 0.15) {
            const chord = chords[Math.floor(this.step / 8) % 4], beat = this.step % 8;
            this.note(chord[order[beat]] + 12, 0.24, 0.07, "triangle");
            if (beat === 0) this.note(chord[0] - 12, 1.5, 0.12, "sine");
            if (beat === 3 || beat === 6) this.note(chord[3] + 24, 0.4, 0.025, "sine");
            this.next += 0.21; this.step++;
        }
    },
    note(key, length, loud, wave) {
        const o = this.sound.createOscillator(), g = this.sound.createGain(), t = this.next;
        o.type = wave; o.frequency.value = 440 * 2 ** ((key - 69) / 12);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
        o.connect(g).connect(this.sound.destination); o.start(t); o.stop(t + length);
    }
};

// ---- weather ----------------------------------------------------------------------------------------------
const sky = code => code === 0 ? "Clear" : code <= 2 ? "Partly cloudy" : code === 3 ? "Overcast" : code <= 48 ? "Fog" : code <= 57 ? "Drizzle" : code <= 67 ? "Rain" : code <= 77 ? "Snow" : code <= 82 ? "Showers" : code <= 86 ? "Snow showers" : "Thunderstorm";
const weather = {
    now: null, watch: new Set(),
    async load(town) {
        const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json() };
        const found = (await get("https://geocoding-api.open-meteo.com/v1/search?count=1&name=" + encodeURIComponent(town))).results?.[0];
        if (!found) throw new Error("missing");
        const data = await get(`https://api.open-meteo.com/v1/forecast?latitude=${found.latitude}&longitude=${found.longitude}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`);
        this.now = { town: found.name, temp: Math.round(data.current.temperature_2m), code: data.current.weather_code, days: data.daily.time.map((t, i) => ({ day: day.format(new Date(t + "T12:00")), code: data.daily.weather_code[i], low: Math.round(data.daily.temperature_2m_min[i]), high: Math.round(data.daily.temperature_2m_max[i]) })) };
        keep.set("town", town);
        this.watch.forEach(f => f());
    }
};

// ---- panels -----------------------------------------------------------------------------------------------
function follow(source, paint) { source.watch.add(paint); paint(); return () => source.watch.delete(paint) }

function calendarPanel(box) {
    const shown = new Date(born); shown.setDate(1);
    box.style.width = "264px";
    const paint = () => {
        const today = new Date().toDateString(), first = (shown.getDay() + 6) % 7, y = shown.getFullYear(), m = shown.getMonth();
        const cells = Array.from({ length: 42 }, (_, i) => new Date(y, m, i - first + 1));
        box.innerHTML = `<div class="between"><b>${monthYear.format(shown)}</b><span><button type="button" class="bare" data-go="-1" aria-label="Earlier month"><svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg></button><button type="button" class="bare" data-go="1" aria-label="Later month"><svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg></button></span></div>
            <div class="month">${cells.slice(0, 7).map(d => `<small>${day.format(d).slice(0, 2)}</small>`).join("")}${cells.map(d => `<span${d.toDateString() === born.toDateString() ? ' class="today"' : d.toDateString() === today ? ' class="now" aria-current="date"' : d.getMonth() !== m ? ' class="other"' : ""}>${d.getDate()}</span>`).join("")}</div>
            <div class="between under"><span class="soft">${y === 2006 && m === 0 ? "Affan was born on this day" : m === 0 ? "Affan’s birthday is on the 26th" : ""}</span><button type="button" data-now>${y === new Date().getFullYear() && m === new Date().getMonth() ? "Back to 2006" : "Today"}</button></div>`;
    };
    box.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (e.target.closest("[data-now]")) { const to = e.target.textContent === "Today" ? new Date() : born; shown.setFullYear(to.getFullYear(), to.getMonth(), 1); paint(); box.querySelector("[data-now]").focus() } if (b) { const go = +b.dataset.go; shown.setMonth(shown.getMonth() + go); paint(); box.querySelector(`[data-go="${go}"]`).focus() } });
    paint();
}

function clockPanel(box) {
    box.innerHTML = '<p class="big"></p><p class="soft"></p>';
    const paint = () => { const now = new Date(); box.children[0].textContent = now.toLocaleTimeString(); box.children[1].textContent = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }) };
    paint();
    const id = setInterval(paint, 500);
    return () => clearInterval(id);
}

function timerPanel(box) {
    box.innerHTML = '<div class="dial"></div><div class="row"><button type="button" class="main"></button><button type="button">Reset</button></div>';
    const [dial, row] = box.children;
    row.children[0].onclick = () => timer.toggle(); row.children[1].onclick = () => timer.reset();
    return follow(timer, () => {
        dial.innerHTML = svg(ring(112, timer.remaining / timer.whole, "#FF4D42", 14).replaceAll('stroke="#fff"', 'stroke="currentColor"')) + `<b>${minutes(timer.remaining)}</b>`;
        row.children[0].textContent = timer.end ? "Pause" : "Start";
    });
}

function yearPanel(box) {
    box.style.width = "250px";
    const p = passed(), now = new Date();
    box.innerHTML = [[day.format(now), p.day, "#2FBF5B"], [now.toLocaleDateString(undefined, { month: "long" }), p.month, "#2F8CFF"], [now.getFullYear(), p.year, "#FF9F0A"]]
        .map(([name, value, color]) => `<div class="part"><span>${name}</span><span class="soft">${Math.floor(value * 100)}%</span><i style="--v:${value};--c:${color}"></i></div>`).join("") + `<p class="soft">${p.left === 0 ? "The last day of the year" : p.left === 1 ? "1 day left this year" : p.left + " days left this year"}</p>`;
}

function notePanel(box) {
    const area = html(box, '<textarea aria-label="Your note" placeholder="Write something. It stays in this browser."></textarea>');
    area.value = keep.get("note", "Affan is the coolest person alive.\n\nThis is a fact. Please don’t argue with a sticky note.");
    area.oninput = () => keep.set("note", area.value);
}

function musicPanel(box) {
    box.innerHTML = '<div class="cover"></div><p><b>Eight notes for eight arms</b></p><p class="soft">Played by this page</p><div class="row"><button type="button" class="main"></button></div>';
    box.querySelector(".cover").innerHTML = `<svg viewBox="0 0 764 516" aria-hidden="true"><use href="${up}ock.svg#body"/></svg>`;
    const button = box.querySelector("button");
    button.onclick = () => tune.toggle();
    return follow(tune, () => { button.textContent = tune.playing ? "Pause" : "Play"; box.classList.toggle("playing", tune.playing) });
}

function weatherPanel(box) {
    box.style.width = "264px";
    box.innerHTML = '<form><label for="town">Town or city</label><div class="row"><input id="town" autocomplete="off" placeholder="Lisbon" required><button class="main">Show</button></div></form><div class="report" aria-live="polite"></div>';
    const form = box.firstChild, input = form.querySelector("input"), report = box.lastChild;
    input.value = keep.get("town", "");
    form.onsubmit = async e => {
        e.preventDefault();
        report.innerHTML = '<p class="soft">Asking Open-Meteo…</p>';
        try { await weather.load(input.value.trim()) }
        catch (problem) { report.innerHTML = ""; const p = html(report, '<p class="soft"></p>'); p.textContent = problem.message === "missing" ? "No town by that name. Check the spelling, or try a larger one nearby." : "Open-Meteo can’t be reached. Check your connection and try again." }
    };
    return follow(weather, () => {
        const w = weather.now;
        if (!w) { report.innerHTML = '<p class="soft">Nothing is looked up until you choose a town. The request goes to Open-Meteo.</p>'; return }
        report.innerHTML = `<div class="between"><span><b></b><br><span class="soft">${sky(w.code)}</span></span><span class="big">${w.temp}°</span></div>${w.days.map(d => `<div class="between"><span>${d.day}</span><span class="soft">${sky(d.code)}</span><span>${d.low}° ${d.high}°</span></div>`).join("")}<p class="soft">Weather data by Open-Meteo.com</p>`;
        report.querySelector("b").textContent = w.town;
    });
}

const places = [["Marketplace", "marketplace/", "icons/marketplace.svg"], ["Guides", "docs/", "icons/guides.svg"], ["Playground", "playground/", "icons/playground.svg"], ["First widget", "docs/first-widget.html", "icons/guides.svg"], ["First dock", "docs/first-dock.html", "icons/guides.svg"], ["Tiles", "docs/api-widget.html", "icons/guides.svg"], ["Permissions", "docs/permissions.html", "icons/guides.svg"], ["Recipes", "docs/recipes.html", "icons/guides.svg"], ["Publishing", "docs/publish.html", "icons/guides.svg"], ["Resources", "docs/resources.html", "icons/folder.svg"]];
function appsPanel(box) {
    box.style.width = "340px";
    box.innerHTML = '<input type="search" aria-label="Find a page" placeholder="Find a page"><div class="apps"></div>';
    const [input, grid] = box.children;
    const paint = () => { const found = places.filter(p => p[0].toLowerCase().includes(input.value.trim().toLowerCase())); grid.innerHTML = found.map(p => `<a href="${up}${p[1]}"><img src="${up}${p[2]}" alt="">${p[0]}</a>`).join("") || `<p class="soft">${input.value.trim().toLowerCase() === "affan" ? "Not a page. A legend." : "No page by that name"}</p>` };
    input.oninput = paint;
    input.onkeydown = e => { if (e.key === "Enter") grid.querySelector("a")?.click() };
    paint();
}

function folderPanel(box) {
    box.innerHTML = [["widget-starter.zip", "Starter widget"], ["dock-starter.zip", "Starter dock"], ["icon-template.svg", "Icon template"]]
        .map(([file, name], i) => `<a class="leaf" style="--n:${2 - i}" href="${up}downloads/${file}" download><span>${name}</span><img src="${up}icons/${i === 2 ? "template" : "package"}.svg" alt=""></a>`).join("");
}

function trashPanel(box, dock) {
    box.style.width = "240px";
    const gone = dock.gone?.length ?? 0;
    box.innerHTML = gone ? `<p>${gone === 1 ? "One icon" : gone + " icons"} pulled off the dock.</p><div class="row"><button type="button" class="main">Put ${gone === 1 ? "it" : "them"} back</button></div>` : "<p>Drag an icon off the dock to remove it. With a finger, hold it first. You can put it back here.</p>";
    const button = box.querySelector("button");
    if (button) button.onclick = () => dock.restore();
}

// ---- the list ----------------------------------------------------------------------------------------------
const page = (id, name, icon, href) => ({ id, name, kind: "app", keep: true, draw: picture(icon), windows: document.body.dataset.page === id ? 1 : 0, click: dock => document.body.dataset.page === id ? scrollTo({ top: 0, behavior: "smooth" }) : dock.launch(id, () => { location.href = href.startsWith("http") ? href : up + href }) });
const gap = id => ({ id, kind: "separator" });

export function items({ small = false, repo }) {
    const all = [
        { id: "applications", name: "Applications", short: "Apps", kind: "app", draw: picture("icons/applications.svg"), panel: appsPanel },
        page("marketplace", "Marketplace", "icons/marketplace.svg", "marketplace/"),
        page("guides", "Guides", "icons/guides.svg", "docs/"),
        page("playground", "Playground", "icons/playground.svg", "playground/"),
        { ...page("code", "Extensions on GitHub", "icons/code.svg", repo), short: "GitHub" },
        gap("a"),
        { id: "clock", name: "Clock", kind: "widget", tip: () => { const n = new Date(); return time.format(n) + (n.getHours() % 12 === 1 && n.getMinutes() === 26 ? ", also known as Affan o’clock" : "") }, panel: clockPanel, draw(el) {
            const hand = (angle, length, width, color) => `<path d="M128 ${128 + width}V${128 - length}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" transform="rotate(${angle} 128 128)"/>`;
            every(1000, () => { const n = new Date(), h = n.getHours(), m = n.getMinutes(), s = n.getSeconds();
                el.innerHTML = svg(face() + `<circle cx="128" cy="128" r="92" fill="#FBFBFD"/>${Array.from({ length: 12 }, (_, i) => `<path d="M128 46v${i % 3 ? 7 : 14}" stroke="#1D1D1F" stroke-width="${i % 3 ? 4 : 6}" transform="rotate(${i * 30} 128 128)"/>`).join("")}` + hand(h * 30 + m / 2, 44, 10, "#1D1D1F") + hand(m * 6 + s / 10, 66, 8, "#1D1D1F") + hand(s * 6, 74, 4, "#FF7A0A") + '<circle cx="128" cy="128" r="8" fill="#FF7A0A"/>') }, el);
        } },
        { id: "calendar", name: "Calendar", kind: "widget", panel: calendarPanel, tip: () => born.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }), draw(el) {
            const n = born; el.innerHTML = svg(`<rect x="16" y="16" width="224" height="224" rx="54" fill="#fff"/><path d="M16 88V70a54 54 0 0 1 54-54h116a54 54 0 0 1 54 54v18z" fill="#F0443A"/><text x="128" y="70" text-anchor="middle" font-size="40" font-weight="700" fill="#fff">${n.toLocaleDateString(undefined, { weekday: "short" })}</text><text x="128" y="198" text-anchor="middle" font-size="116" font-weight="600" fill="#1D1D1F">${n.getDate()}</text>`);
        } },
        { id: "timer", name: "Focus timer", short: "Timer", kind: "widget", panel: timerPanel, tip: () => `Focus: ${Math.ceil(timer.remaining / 60000)} min left`, draw(el) { follow(timer, () => { el.innerHTML = svg(face() + ring(72, timer.remaining / timer.whole, "#FF4D42") + `<text x="128" y="153" text-anchor="middle" font-size="70" font-weight="700" fill="#fff" fill-opacity="${timer.end ? 1 : 0.7}">${Math.ceil(timer.remaining / 60000)}</text>`) }) } },
        { id: "year", name: "Year progress", short: "Year", kind: "widget", panel: yearPanel, tip: () => Math.floor(passed().year * 100) + "% of " + new Date().getFullYear(), draw(el) { every(60000, () => { const p = passed(); el.innerHTML = svg(face() + ring(86, p.year, "#FF9F0A", 17) + ring(61, p.month, "#2F8CFF", 17) + ring(36, p.day, "#30D158", 17)) }, el) } },
        { id: "weather", name: "Weather", kind: "widget", panel: weatherPanel, tip: () => weather.now ? `${weather.now.town}: ${sky(weather.now.code)}, ${weather.now.temp}°` : "Weather: choose a town", draw(el) { follow(weather, () => { el.innerHTML = svg(face("#4FA3E8", "#2C6FC0") + (weather.now ? `<text x="134" y="160" text-anchor="middle" font-size="92" font-weight="600" fill="#fff">${weather.now.temp}°</text>` : '<circle cx="104" cy="104" r="36" fill="#FFD60A"/><path d="M92 184a34 34 0 0 1 4-68 46 46 0 0 1 88 12 28 28 0 0 1-4 56z" fill="#fff"/>')) }) } },
        { id: "note", name: "Sticky note", short: "Note", kind: "widget", panel: notePanel, bare: true, draw: picture("icons/note.svg") },
        { id: "music", name: "Now playing", kind: "widget", span: 2.6, panel: musicPanel, tip: () => tune.playing ? "Playing: Eight notes for eight arms" : "Nothing playing. Click to start a tune", draw(el, dock) {
            follow(tune, () => {
                const wide = dock.vertical ? 256 : 256 * 2.6;
                el.innerHTML = svg(`<defs><linearGradient id="mu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E2A3A"/><stop offset="1" stop-color="#17141F"/></linearGradient></defs><rect x="16" y="16" width="${wide - 32}" height="224" rx="54" fill="url(#mu)"/><rect x="38" y="38" width="180" height="180" rx="36" fill="#BFFB05"/>${tune.playing ? '<path d="M104 92v72M152 92v72" stroke="#22123F" stroke-width="22" stroke-linecap="round"/>' : '<path d="M106 88l58 40-58 40z" fill="#22123F" stroke="#22123F" stroke-width="12" stroke-linejoin="round"/>'}
                    ${wide > 256 ? `<g class="bars${tune.playing ? " on" : ""}">${[60, 110, 80, 140, 70, 120, 90, 50].map((h, i) => `<rect x="${262 + i * 44}" y="${128 - h / 2}" width="20" height="${h}" rx="10" fill="#fff" style="--i:${i}"/>`).join("")}</g>` : ""}`, wide);
            });
        } },
        gap("b"),
        { id: "folder", name: "Starter files", short: "Files", kind: "app", draw: picture("icons/folder.svg"), panel: folderPanel, bare: true },
        { id: "trash", name: "Trash", kind: "app", keep: true, draw: picture("icons/trash.svg"), panel: trashPanel }
    ];
    return small ? all.filter(i => i.kind === "separator" || ["playground", "calendar", "timer", "note", "trash"].includes(i.id)) : all;   // the other pages are at the top
}

// A few still icons, for the small docks shown on pictures and cards.
export const samples = () => [page("marketplace", "Marketplace", "icons/marketplace.svg", "marketplace/"), page("guides", "Guides", "icons/guides.svg", "docs/"), page("playground", "Playground", "icons/playground.svg", "playground/"), gap("a"), { id: "note", name: "Sticky note", kind: "widget", draw: picture("icons/note.svg") }, { id: "folder", name: "Files", kind: "app", draw: picture("icons/folder.svg") }, { id: "trash", name: "Trash", kind: "app", draw: picture("icons/trash.svg") }].map((i, n) => ({ ...i, click() {}, windows: n < 2 ? n + 1 : 0 }));
