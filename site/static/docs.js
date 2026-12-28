// Marks where you are in the list beside the page.
const links = new Map([...document.querySelectorAll(".here a")].map(a => [a.hash.slice(1), a])), heads = [...links.keys()].map(id => document.getElementById(id));
const mark = () => {
    const at = heads.findLast(h => h.getBoundingClientRect().top < 140) ?? heads[0];
    for (const [id, a] of links) a.classList.toggle("on", id === at?.id);
};
if (heads.length) { addEventListener("scroll", mark, { passive: true }); mark() }
const side = document.querySelector(".side"), now = side?.querySelector("[aria-current]");
if (now && side.scrollHeight > side.clientHeight) side.scrollTop = now.offsetTop - side.clientHeight / 2;
