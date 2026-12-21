import { useSyncExternalStore } from 'react'

type Viewport = {
  innerWidth?: number
  addEventListener?: (type: 'resize', listener: () => void) => void
  removeEventListener?: (type: 'resize', listener: () => void) => void
}

const view = globalThis as Viewport

const subscribe = (onChange: () => void) => {
  view.addEventListener?.('resize', onChange)
  return () => view.removeEventListener?.('resize', onChange)
}

/** The viewport width in px; `initial` on the server and where there is no browser. */
export function useViewportWidth(initial = 1440): number {
  return useSyncExternalStore(subscribe, () => view.innerWidth ?? initial, () => initial)
}

/** A fluid size, like CSS `clamp(min, vw%, max)`: `percent` of the viewport width held between `min` and `max`. */
export function useFluidSize(min: number, percent: number, max: number): number {
  const width = useViewportWidth()
  return Math.round(Math.min(max, Math.max(min, (width * percent) / 100)))
}
