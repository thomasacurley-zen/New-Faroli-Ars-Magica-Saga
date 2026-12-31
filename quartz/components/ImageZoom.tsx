// Faroli: click an image that is shown smaller than its real size to open it
// full screen; click again to see it at full resolution and scroll around it.
// Ctrl+wheel zooms the open picture in and out; drag it to move around.
// Also used by QuickLinks, through links with a data-image-zoom attribute.
import { QuartzComponent, QuartzComponentConstructor } from "./types"

const ImageZoom: QuartzComponent = () => null

ImageZoom.afterDOMLoaded = `
// The open viewer: { url, remove }. Opening it adds a step to the browser's history,
// so the Back button closes it and leaves you on the page it was opened from.
let viewer = null, steppingBack = false
window.addEventListener("popstate", (e) => {
  const again = e.state?.imageZoom
  if (steppingBack) {
    // closed with Esc or a click: the step has now been taken back
    steppingBack = false
    e.stopImmediatePropagation()
  } else if (viewer) {
    const here = viewer.url === location.href
    viewer.remove()
    if (here) e.stopImmediatePropagation()
  } else if (again && again.slug === document.body.dataset.slug) {
    // the Forward button, after Back
    e.stopImmediatePropagation()
    openImageZoom(again.src, again.alt, again.full, true)
  }
}, true)
document.addEventListener("prenav", () => viewer?.remove())

// full: start at full resolution instead of fitted to the screen
function openImageZoom(src, alt, full = false, fromHistory = false) {
  const overlay = document.createElement("div")
  overlay.className = "image-zoom-overlay"
  const big = document.createElement("img")
  big.src = src
  big.alt = alt
  overlay.appendChild(big)
  const remove = () => {
    overlay.remove()
    document.removeEventListener("keydown", onKey)
    viewer = null
  }
  const close = () => {
    remove()
    if (history.state?.imageZoom) { steppingBack = true; history.back() }
  }
  const onKey = (e) => { if (e.key === "Escape") close() }

  // At rest the picture is centered by CSS. Zoomed, it is placed by hand: left edge x,
  // top edge y, width w. It is not scrolled, so every edge can be reached and the spot
  // under the pointer can stay exactly where it is.
  let fit = 0, zoomed = false, x = 0, y = 0, w = 0
  const ratio = () => big.naturalHeight / big.naturalWidth
  const place = () => {
    // any edge can be brought as far as the middle of the screen, no farther
    const mx = overlay.clientWidth / 2, my = overlay.clientHeight / 2
    x = Math.min(mx, Math.max(mx - w, x))
    y = Math.min(my, Math.max(my - w * ratio(), y))
    big.style.width = w + "px"
    big.style.transform = "translate(" + x + "px," + y + "px)"
  }
  const reset = () => {
    zoomed = false
    overlay.classList.remove("zoomed")
    big.style.width = big.style.transform = ""
  }
  const zoomTo = (width, px, py) => {
    if (!big.naturalWidth) return
    if (!zoomed) {
      const r = big.getBoundingClientRect()
      fit = w = r.width; x = r.left; y = r.top
    }
    const next = Math.min(width, Math.max(big.naturalWidth * 2, fit))
    if (next <= fit * 1.01) return reset()
    x = px - (px - x) * next / w
    y = py - (py - y) * next / w
    w = next
    zoomed = true
    overlay.classList.add("zoomed")
    place()
  }
  const width = () => zoomed ? w : big.getBoundingClientRect().width

  // Ctrl+wheel (or a trackpad pinch) zooms the picture, not the browser page;
  // the wheel alone moves a zoomed picture up and down (Shift: sideways)
  overlay.addEventListener("wheel", (e) => {
    e.preventDefault()
    const unit = e.deltaMode === 1 ? 33 : 1, d = e.deltaY * unit
    if (e.ctrlKey || e.metaKey) {
      const step = Math.max(-0.2, Math.min(0.2, -d * (Math.abs(d) < 40 ? 0.01 : 0.002)))
      zoomTo(width() * Math.exp(step), e.clientX, e.clientY)
    } else if (zoomed) {
      const side = e.shiftKey && !e.deltaX
      x -= side ? d : e.deltaX * unit
      y -= side ? 0 : d
      place()
    }
  }, { passive: false })

  // drag (mouse or finger, on the picture or beside it) to move a zoomed picture; two fingers pinch to zoom
  const down = new Map()
  let dragged = false, onPicture = false
  big.draggable = false
  overlay.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return
    if (!down.size) { dragged = false; onPicture = e.target === big }
    down.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY })
    overlay.setPointerCapture(e.pointerId)
  })
  overlay.addEventListener("pointermove", (e) => {
    const p = down.get(e.pointerId)
    if (!p) return
    if (Math.abs(e.clientX - p.sx) + Math.abs(e.clientY - p.sy) > 4) dragged = true
    if (!dragged) return
    const other = [...down].find(([id]) => id !== e.pointerId)?.[1]
    if (other) {
      const was = Math.hypot(p.x - other.x, p.y - other.y)
      const now = Math.hypot(e.clientX - other.x, e.clientY - other.y)
      if (was > 0) zoomTo(width() * now / was, (e.clientX + other.x) / 2, (e.clientY + other.y) / 2)
    } else if (zoomed) {
      x += e.clientX - p.x
      y += e.clientY - p.y
      place()
    }
    p.x = e.clientX
    p.y = e.clientY
  })
  const lift = (e) => { down.delete(e.pointerId) }
  overlay.addEventListener("pointerup", lift)
  overlay.addEventListener("pointercancel", lift)

  // a plain click switches between fitting the screen and full resolution
  overlay.addEventListener("click", (e) => {
    if (dragged) { dragged = false; return }
    if (!onPicture) close()
    else if (zoomed) reset()
    else zoomTo(big.naturalWidth, e.clientX, e.clientY)
  })
  document.addEventListener("keydown", onKey)
  document.body.appendChild(overlay)
  if (!fromHistory) {
    const slug = document.body.dataset.slug
    history.pushState({ imageZoom: { src, alt, full, slug } }, "", location.href)
  }
  viewer = { url: location.href, remove }
  if (full) {
    // as soon as the picture's size is known
    const start = () => {
      if (!overlay.isConnected || zoomed) return
      if (big.naturalWidth) zoomTo(big.naturalWidth, overlay.clientWidth / 2, overlay.clientHeight / 2)
      else requestAnimationFrame(start)
    }
    start()
  }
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
// links marked data-image-zoom open their picture in the same viewer, zoomed in
// (Ctrl/Cmd/Shift-click still opens the file itself)
document.addEventListener("click", (e) => {
  const link = e.target.closest?.("a[data-image-zoom]")
  if (!link || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  e.stopPropagation()
  openImageZoom(link.href, link.dataset.imageZoom, true)
})
document.addEventListener("nav", setupImageZoom)
`

ImageZoom.css = `
article img.zoomable { cursor: zoom-in; }
.image-zoom-overlay {
  position: fixed; inset: 0; z-index: 1000; overflow: hidden;
  background: rgba(0, 0, 0, 0.88);
  display: flex; align-items: center; justify-content: center;
  touch-action: none; user-select: none;
}
.image-zoom-overlay img {
  flex: none; max-width: 96vw; max-height: 96vh; margin: 0; cursor: zoom-in; border-radius: 0;
}
.image-zoom-overlay.zoomed img {
  position: absolute; left: 0; top: 0; transform-origin: 0 0;
  max-width: none; max-height: none; height: auto; cursor: grab;
}
.image-zoom-overlay.zoomed img:active { cursor: grabbing; }
`

export default (() => ImageZoom) satisfies QuartzComponentConstructor
