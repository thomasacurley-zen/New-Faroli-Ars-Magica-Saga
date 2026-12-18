// Faroli: click an image that is shown smaller than its real size to open it
// full screen; click again to see it at full resolution and scroll around it.
import { QuartzComponent, QuartzComponentConstructor } from "./types"

const ImageZoom: QuartzComponent = () => null

ImageZoom.afterDOMLoaded = `
function setupImageZoom() {
  const imgs = document.querySelectorAll("article img")
  imgs.forEach((img) => {
    if (img.closest("a")) return
    const mark = () => {
      if (img.naturalWidth > img.clientWidth * 1.15) img.classList.add("zoomable")
    }
    if (img.complete) mark(); else img.addEventListener("load", mark, { once: true })
    if (img.dataset.zoomBound) return
    img.dataset.zoomBound = "1"
    img.addEventListener("click", () => {
      if (!img.classList.contains("zoomable")) return
      const overlay = document.createElement("div")
      overlay.className = "image-zoom-overlay"
      const big = document.createElement("img")
      big.src = img.currentSrc || img.src
      big.alt = img.alt
      overlay.appendChild(big)
      const close = () => { overlay.remove(); document.removeEventListener("keydown", onKey) }
      const onKey = (e) => { if (e.key === "Escape") close() }
      overlay.addEventListener("click", (e) => {
        if (e.target === big) {
          const r = big.getBoundingClientRect()
          const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height
          overlay.classList.toggle("full")
          if (overlay.classList.contains("full")) {
            overlay.scrollLeft = fx * big.naturalWidth - overlay.clientWidth / 2
            overlay.scrollTop = fy * big.naturalHeight - overlay.clientHeight / 2
          }
        } else close()
      })
      document.addEventListener("keydown", onKey)
      document.body.appendChild(overlay)
    })
  })
}
document.addEventListener("nav", setupImageZoom)
`

ImageZoom.css = `
article img.zoomable { cursor: zoom-in; }
.image-zoom-overlay {
  position: fixed; inset: 0; z-index: 1000; overflow: auto;
  background: rgba(0, 0, 0, 0.88);
  display: flex; align-items: center; justify-content: center;
}
.image-zoom-overlay img {
  max-width: 96vw; max-height: 96vh; margin: auto; cursor: zoom-in; border-radius: 0;
}
.image-zoom-overlay.full { display: block; }
.image-zoom-overlay.full img { max-width: none; max-height: none; cursor: zoom-out; }
`

export default (() => ImageZoom) satisfies QuartzComponentConstructor
