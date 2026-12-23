import { useEffect, useState } from 'react'

// The native build has no DOM types, so the browser API is described here.
type ResizeObserverLike = new (callback: (entries: readonly { contentRect: { width: number } }[]) => void) => {
  observe: (target: unknown) => void
  disconnect: () => void
}

/** The width of an element, for pieces whose shape follows their container. Null until measured, and where it cannot be. */
export function useElementWidth(): [(element: unknown) => void, number | null] {
  const [element, setElement] = useState<unknown>(null)
  const [width, setWidth] = useState<number | null>(null)
  useEffect(() => {
    const Observer = (globalThis as { ResizeObserver?: ResizeObserverLike }).ResizeObserver
    if (!element || !Observer) return
    const observer = new Observer((entries) => {
      const next = entries[0]?.contentRect.width
      if (next) setWidth(next)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])
  return [setElement, width]
}
