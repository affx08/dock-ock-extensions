.pragma library
// How much of a span has passed, using calendar dates so leap years and clock changes are right.
function part(from, to, now) { return Math.max(0, Math.min(1, (now - from) / (to - from))) }
function parts(d) {
    const y = d.getFullYear(), m = d.getMonth();
    return {
        day: part(new Date(y, m, d.getDate()), new Date(y, m, d.getDate() + 1), d),
        month: part(new Date(y, m, 1), new Date(y, m + 1, 1), d),
        year: part(new Date(y, 0, 1), new Date(y + 1, 0, 1), d),
        daysLeft: Math.round((Date.UTC(y + 1, 0, 1) - Date.UTC(y, m, d.getDate())) / 86400000) - 1
    };
}
function percent(v) { return Math.floor(v * 100) + "%" }
