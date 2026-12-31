// Faroli: click an image that is shown smaller than its real size to open it
// full screen; click again to see it at full resolution and scroll around it.
// Also used by QuickLinks, through links with a data-image-zoom attribute.
import { QuartzComponent, QuartzComponentConstructor } from "./types"

const ImageZoom: QuartzComponent = () => null

ImageZoom.afterDOMLoaded = `
function openImageZoom(src, alt) {
  const overlay = document.createElement("div")
  overlay.className = "image-zoom-overlay"
  const big = document.createElement("img")
  big.src = src
  big.alt = alt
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
}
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
      openImageZoom(img.currentSrc || img.src, img.alt)
    })
  })
}
// links marked data-image-zoom open their picture in the same viewer
// (Ctrl/Cmd/Shift-click still opens the file itself)
document.addEventListener("click", (e) => {
  const link = e.target.closest?.("a[data-image-zoom]")
  if (!link || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  e.stopPropagation()
  openImageZoom(link.href, link.dataset.imageZoom)
})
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
