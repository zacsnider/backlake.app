// Shows the spot that is written in the link, after the "#". That part stays in the browser: it is
// never sent to the website. The app reads the same link in SharedSpot.swift.

const parts = new URLSearchParams(location.hash.slice(1));
const [latitude, longitude, ...rest] = (parts.get("at") ?? "").split(",").map((text) => (text.trim() ? Number(text) : NaN));
const isPlace = rest.length === 0 && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;

const name = parts.get("name")?.trim().slice(0, 100) || "Shared Spot";
const kinds = parts.getAll("kind").slice(0, 10).map((kind) => kind.slice(0, 100));

// `textContent` puts text on the page as plain words, so nothing in a link can act as code.
document.getElementById("name").textContent = name;
document.getElementById("kind").textContent = kinds.join(", ");
document.title = name;

if (isPlace) {
  const maps = document.getElementById("maps");
  maps.href = `https://maps.apple.com/place?coordinate=${latitude},${longitude}&name=${encodeURIComponent(name)}`;
  maps.hidden = false;
} else {
  document.getElementById("missing").hidden = false;
}

// A second link opened in the same tab only changes the part after the "#".
addEventListener("hashchange", () => location.reload());
