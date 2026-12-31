// Faroli: "Quick links" box on the home page and the Chronicles list.
// Each link opens a map straight away in the ImageZoom full-screen viewer.
// Rendered twice: "side" in the right sidebar on wide screens, "top" above the
// page text on phones and tablets, where that sidebar falls below everything.
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { joinSegments, pathToRoot } from "../util/path"

const maps = [
  { label: "Map of the Isle of Man", file: "attachments/map-isle-of-man.jpg" },
  { label: "Map of the Calf of Man", file: "attachments/map-calf-of-man.jpg" },
]

export default ((opts: { place: "side" | "top" }) => {
  const QuickLinks: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
    if (fileData.slug !== "index" && fileData.slug !== "Chronicles/index") return null
    return (
      <nav class={`quick-links quick-links-${opts.place}`} aria-label="Quick links">
        <h3>Quick links</h3>
        <ul>
          {maps.map((m) => (
            <li>
              <a
                href={joinSegments(pathToRoot(fileData.slug!), m.file)}
                class="internal"
                data-image-zoom={m.label}
                data-router-ignore
              >
                {m.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    )
  }

  QuickLinks.css = `
.quick-links h3 { font-size: 1rem; margin: 0; }
.quick-links ul { list-style: none; padding: 0; margin: 0.5rem 0 0; }
.quick-links li { margin: 0.25rem 0; }
.quick-links a.internal { background-color: transparent; }
.page .sidebar.right .quick-links { flex: 0 0 auto; }
.quick-links-top { display: none; margin: 1rem 0; }
@media all and (max-width: 1199px) {
  .quick-links-side { display: none; }
  .quick-links-top { display: block; }
}
`
  return QuickLinks
}) satisfies QuartzComponentConstructor<{ place: "side" | "top" }>
