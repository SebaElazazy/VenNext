import { useEffect, useState } from 'react'

/** Fixed 3D globe behind Home. Loads three.js + universe.js on demand, so they stay out of the main chunk. */
export default function Globe({ track = '#narrative' }: { track?: string }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    import('../vendor/universe.js').then(() => alive && setReady(true))
    return () => { alive = false }
  }, [])

  if (!ready) return null
  return <vn-universe aria-hidden variant="globe" calm="true" track={track} style={{ position: 'fixed', inset: 0, zIndex: 0 }} />
}
