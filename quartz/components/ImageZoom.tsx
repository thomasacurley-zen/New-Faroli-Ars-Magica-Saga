// Faroli: click an image that is shown smaller than its real size to open it
// full screen; click again to see it at full resolution and scroll around it.
// Ctrl+wheel zooms the open picture in and out; drag it to move around.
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

  // fit = the width that fits the screen; zoomed = an explicit width is set
  let fit = 0, zoomed = false
  const zoomTo = (width, x, y) => {
    if (!big.naturalWidth) return
    const r = big.getBoundingClientRect()
    if (!zoomed) fit = r.width
    const fx = (x - r.left) / r.width, fy = (y - r.top) / r.height
    const w = Math.min(width, Math.max(big.naturalWidth * 2, fit))
    zoomed = w > fit * 1.01
    overlay.classList.toggle("zoomed", zoomed)
    big.style.width = zoomed ? w + "px" : ""
    // keep the spot under the pointer where it is
    const n = big.getBoundingClientRect()
    overlay.scrollLeft += n.left + fx * n.width - x
    overlay.scrollTop += n.top + fy * n.height - y
  }

  // Ctrl+wheel (or a trackpad pinch) zooms the picture, not the browser page
  overlay.addEventListener("wheel", (e) => {
    if (!e.ctrlKey && !e.metaKey) return
    e.preventDefault()
    const d = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY
    const step = Math.max(-0.2, Math.min(0.2, -d * (Math.abs(d) < 40 ? 0.01 : 0.002)))
    zoomTo(big.getBoundingClientRect().width * Math.exp(step), e.clientX, e.clientY)
  }, { passive: false })

  // drag with the mouse to move around a zoomed picture
  let drag = null, dragged = false
  big.draggable = false
  big.addEventListener("pointerdown", (e) => {
    dragged = false
    if (!zoomed || e.pointerType !== "mouse" || e.button !== 0) return
    drag = { x: e.clientX, y: e.clientY, l: overlay.scrollLeft, t: overlay.scrollTop }
    big.setPointerCapture(e.pointerId)
  })
  big.addEventListener("pointermove", (e) => {
    if (!drag) return
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (Math.abs(dx) + Math.abs(dy) > 4) dragged = true
    if (!dragged) return
    overlay.scrollLeft = drag.l - dx
    overlay.scrollTop = drag.t - dy
  })
  const endDrag = () => { drag = null }
  big.addEventListener("pointerup", endDrag)
  big.addEventListener("pointercancel", endDrag)

  // a plain click switches between fitting the screen and full resolution
  overlay.addEventListener("click", (e) => {
    if (dragged) { dragged = false; return }
    if (e.target === big) zoomTo(zoomed ? 0 : big.naturalWidth, e.clientX, e.clientY)
    else close()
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
.image-zoom-overlay img { flex: none; }
.image-zoom-overlay.zoomed img { max-width: none; max-height: none; height: auto; cursor: grab; }
.image-zoom-overlay.zoomed img:active { cursor: grabbing; }
`

export default (() => ImageZoom) satisfies QuartzComponentConstructor
