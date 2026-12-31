// Faroli: "See it on the 3D map" under the title of every Isle of Man place page (the pages tagged
// isle-of-man) and Faroli's. It opens the Faroli Saga Manager's 3D map at that place, in a new tab.
// The map finds the place by the page's name, so nothing has to be listed here; a name it doesn't
// know just opens the map as usual.
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"

const MAP = "https://faroli-character-sheets.thomas-a-curley.workers.dev/map/#"

const MapLink: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const [folder, name] = (fileData.slug ?? "").split("/")
  if (folder !== "Places" || !name || name === "index") return null
  if (name !== "Faroli" && !fileData.frontmatter?.tags?.includes("isle-of-man")) return null
  return (
    <p class="map-link">
      <a href={MAP + encodeURIComponent(name)} target="_blank" rel="noopener">
        See it on the 3D map
      </a>{" "}
      <span>(best on a computer)</span>
    </p>
  )
}

MapLink.css = `
.map-link { margin: 0.75rem 0 0; }
.map-link span { color: var(--gray); font-size: 0.9em; }
`

export default (() => MapLink) satisfies QuartzComponentConstructor
