import { useLayoutEffect, useRef } from 'react'

// A cover photo that keeps an important area (e.g. the face) in view on every screen size.
//   keep  { left, top, right, bottom } as fractions of the photo (0 = left/top edge, 1 = right/bottom edge).
//         The photo stays centered as usual whenever that shows the whole area (typically desktop).
//         Only when a centered crop would cut into it (typically phones/tablets) does the crop move,
//         just far enough to bring it in; if the area is bigger than the screen, the crop centers on it.
// Use it like a normal <img> (pass className for size/position); it always fills like object-cover.
export default function FocusImage({ keep, className = '', ...props }) {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const img = ref.current
    if (!img || !keep) return

    function place() {
      const { clientWidth: w, clientHeight: h } = img
      // Before the photo has loaded, assume a 16:9 photo so phones don't see a jump; refined on load
      const W = img.naturalWidth || 16
      const H = img.naturalHeight || 9
      if (!w || !h) return
      const scale = Math.max(w / W, h / H) // object-cover
      // One axis: returns the object-position percentage
      const axis = (full, box, from, to) => {
        const size = full * scale
        const spare = size - box
        if (spare <= 0) return 50
        let start = spare / 2 // centered, as a plain photo would be
        const a = from * size
        const b = to * size
        if (b - a > box) start = (a + b) / 2 - box / 2 // area bigger than the screen: center on it
        else if (a < start) start = a // area cut on the left/top: move just enough
        else if (b > start + box) start = b - box // area cut on the right/bottom: move just enough
        start = Math.min(Math.max(start, 0), spare)
        return (start / spare) * 100
      }
      img.style.objectPosition = `${axis(W, w, keep.left, keep.right)}% ${axis(H, h, keep.top, keep.bottom)}%`
    }

    place()
    img.addEventListener('load', place)
    const ro = new ResizeObserver(place)
    ro.observe(img)
    return () => {
      img.removeEventListener('load', place)
      ro.disconnect()
    }
  }, [keep])

  return <img ref={ref} className={`object-cover ${className}`} {...props} />
}
