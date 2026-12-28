// The ten docks that come with Dock-Ock, written the way an extension.json describes a dock, and the
// colours this website wears with each of them. The first is how the website looks at first: the
// colours of the logo and the app. `block` is for the one large area that stands out.
export const docks = [
    { id: "glass", name: "Glass", about: "Frosted glass with light that follows the pointer", skin: { ground: "#081310", ink: "#EEF9F5", pop: "#BFFB05", block: "#BFFB05", "on-block": "#081310" },
      style: { size: { icon: 52, magnified: 92, padding: 6, spacing: 5, edgeGap: 6, roundness: 0.32 } } },
    { id: "islands", name: "Islands", about: "Each group of icons floats on its own piece of glass", skin: { ground: "#7FD0FF", ink: "#062440", pop: "#FFE45C" },
      style: { shape: "islands", hover: "lift", indicator: "bar", launch: "pulse", size: { icon: 48, padding: 7, spacing: 6, edgeGap: 10, roundness: 0.42 } } },
    { id: "taskline", name: "Taskline", about: "A quiet bar along the whole edge", skin: { ground: "#DCE2EA", ink: "#18222F", pop: "#2F6BFF" },
      style: { shape: "bar", material: "solid", opacity: 0.94, hover: "glow", launch: "pulse", indicator: "bar", reveal: "slide", size: { icon: 38, padding: 5, spacing: 8, edgeGap: 0, roundness: 0 } } },
    { id: "notch", name: "Notch", about: "Black, and part of the screen’s edge", skin: { ground: "#FFD21F", ink: "#1A1400", pop: "#1A1400" },
      style: { shape: "notch", material: "solid", color: "#000000", borderWidth: 0, shadow: 0.2, ink: "#F5F5F7", hover: "pop", launch: "bounce", indicator: "dots", size: { icon: 44, padding: 9, spacing: 8, roundness: 0.36 } } },
    { id: "horizon", name: "Horizon", about: "An arc of light, with icons that ripple as you pass", skin: { ground: "#231561", ink: "#EFEAFF", pop: "#58EDAF" },
      style: { shape: "arc", material: "neon", hover: "wave", launch: "spin", indicator: "glow", reveal: "fade", size: { icon: 46, padding: 9, spacing: 9, edgeGap: 10, roundness: 0.5 } } },
    { id: "paper", name: "Paper", about: "Warm card stock with icons cut to one shape", skin: { ground: "#A9C48B", ink: "#1E2C12", pop: "#F6EFE1" },
      style: { material: "paper", hover: "tilt", launch: "pulse", indicator: "number", iconShape: "squircle", iconBackground: { light: "#FFFDF8", dark: "#3A352D" }, iconScale: 0.72, size: { icon: 52, padding: 9, spacing: 8, edgeGap: 10, roundness: 0.16 } } },
    { id: "arcade", name: "Arcade", about: "Chunky pixels and square icons", skin: { ground: "#4632C8", ink: "#FFFFFF", pop: "#FF8AE2" },
      style: { material: "pixel", hover: "lift", launch: "bounce", indicator: "bar", iconShape: "square", iconBackground: { light: "#FFFFFF", dark: "#2A2A55" }, iconScale: 0.74, size: { icon: 48, padding: 10, spacing: 8, edgeGap: 8, roundness: 0.14 } } },
    { id: "mono", name: "Mono", about: "One colour, thin lines, nothing extra", skin: { ground: "#FFFFFF", ink: "#000000", pop: "#000000" },
      style: { material: "outline", hover: "magnify", launch: "pulse", indicator: "dots", iconSaturation: -1, size: { icon: 44, magnified: 68, padding: 7, spacing: 8, edgeGap: 8, roundness: 0.5 } } },
    { id: "pebble", name: "Pebble", about: "Stays small until you reach for it", skin: { ground: "#FFAE9A", ink: "#40120C", pop: "#FFF3EF" },
      style: { shape: "compact", hover: "pop", launch: "pulse", indicator: "dots", reveal: "grow", size: { icon: 54, padding: 7, spacing: 6, edgeGap: 6, roundness: 0.5 } } },
    { id: "named", name: "Named", about: "Every app with its name underneath", skin: { ground: "#0C5B50", ink: "#E9FFF8", pop: "#BFFB05" },
      style: { material: "solid", opacity: 0.82, hover: "glow", launch: "bounce", indicator: "label", size: { icon: 44, padding: 8, spacing: 18, edgeGap: 8, roundness: 0.22 } } }
];
