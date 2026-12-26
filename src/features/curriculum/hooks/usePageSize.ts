import { useEffect, useRef, useState } from 'react'
import { PHONE, WIDE } from '../../languages/html/pageFrame'

/** Where a page preview shows its frame: as wide as a phone or a computer, made smaller where there is no room. */
export function usePageSize() {
  const [wide, setWide] = useState(false)
  const [space, setSpace] = useState(0)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = box.current
    if (!element) return
    const observer = new ResizeObserver(() => setSpace(element.clientWidth))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const width = wide ? WIDE : Math.min(PHONE, space || PHONE)
  const scale = space > 0 ? Math.min(1, space / width) : 1
  return { box, wide, setWide, space, width, scale }
}
