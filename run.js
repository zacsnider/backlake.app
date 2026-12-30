// Shows the run that is written in the link, after the "#". That part stays in the browser: it is
// never sent to the website. The app reads the same link in SharedRun.swift.

const parts = new URLSearchParams(location.hash.slice(1));

// `Array.from` counts whole characters. Half an emoji would stop the page at the map link below.
const shorten = (text) => Array.from(text.trim()).slice(0, 100).join("");

// Each stop is its name, what kind of water it is, and its place. The place ends the stop.
const stops = [];
let stop = { name: "", kinds: [] };
for (const [key, value] of parts) {
  if (key === "stop") stop.name = shorten(value);
  if (key === "kind") stop.kinds.push(shorten(value));
  if (key === "at") {
    stop.place = value.split(",").map((text) => (text.trim() ? Number(text) : NaN));
    stops.push(stop);
    stop = { name: "", kinds: [] };
  }
}

const isPlace = ([latitude, longitude, ...rest]) => rest.length === 0 && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
// A link ends with its last stop's place. Anything after that means it was cut short.
const isWhole = location.hash.slice(1).split("&").at(-1).startsWith("at=");
// A run with a stop missing would look whole, and send someone the wrong way.
const isRun = isWhole && stops.length <= 50 && stops.every((stop) => isPlace(stop.place));

const name = shorten(parts.get("name") ?? "") || "Shared Run";
document.getElementById("name").textContent = name;
document.title = name;

// The time has no time zone in the link, so it reads the same everywhere: the clock where the run is.
const start = new Date(parts.get("start") ?? "");
// Once the day has gone by it says nothing about the next one. A time that cannot be read is never later.
if (start >= new Date().setHours(0, 0, 0, 0)) {
  const day = start.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
  const minute = start.getMinutes() ? "2-digit" : undefined;
  document.getElementById("start").textContent = `${day} at ${start.toLocaleTimeString("en-US", { hour: "numeric", minute })}`;
}

// `textContent` puts text on the page as plain words, so nothing in a link can act as code.
const line = (tag, text, className = "") => {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
};

if (isRun) {
  const list = document.getElementById("stops");
  for (const { name, kinds, place } of stops) {
    const title = name || "Unnamed spot";
    const link = document.createElement("a");
    link.href = `https://maps.apple.com/place?coordinate=${place.join(",")}&name=${encodeURIComponent(title)}`;
    link.append(line("strong", title), line("span", "Map", "action"));
    if (kinds.length > 0) link.append(line("span", kinds.slice(0, 10).join(", "), "quiet"));
    const item = document.createElement("li");
    item.append(link);
    list.append(item);
  }
  list.hidden = false;
} else {
  document.getElementById("missing").hidden = false;
}

// A second link opened in the same tab only changes the part after the "#".
addEventListener("hashchange", () => location.reload());
