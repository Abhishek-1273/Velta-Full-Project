import { useEffect, useRef, useCallback } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import createGlobe from 'cobe'
import { canRunHeavyWebGL } from '../../utils/webglSupport.js'

export interface GlobeMarker {
  id: string
  location: [number, number]
  label: string
}

export interface GlobeArc {
  id: string
  from: [number, number]
  to: [number, number]
  label?: string
}

interface CobeGlobeProps {
  markers?: GlobeMarker[]
  arcs?: GlobeArc[]
  className?: string
  markerColor?: [number, number, number]
  baseColor?: [number, number, number]
  arcColor?: [number, number, number]
  glowColor?: [number, number, number]
  dark?: number
  mapBrightness?: number
  markerSize?: number
  markerElevation?: number
  arcWidth?: number
  arcHeight?: number
  speed?: number
  theta?: number
  diffuse?: number
  mapSamples?: number
  initialPhi?: number
}

export function CobeGlobe({
  markers = [],
  arcs = [],
  className = '',
  markerColor = [0.15, 0.39, 0.92],
  baseColor = [1, 1, 1],
  arcColor = [0.23, 0.51, 0.96],
  glowColor = [0.92, 0.94, 0.98],
  dark = 0,
  mapBrightness = 9,
  markerSize = 0.032,
  markerElevation = 0.012,
  arcWidth = 0.55,
  arcHeight = 0.25,
  speed = 0.0028,
  theta = 0.22,
  diffuse = 1.4,
  mapSamples = 12000,
  initialPhi = 3.25,
}: CobeGlobeProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hitTargetRef = useRef<HTMLDivElement>(null)
  const pointerInteracting = useRef<{ x: number; y: number } | null>(null)
  const lastPointer = useRef<{ x: number; y: number; t: number } | null>(null)
  const dragOffset = useRef({ phi: 0, theta: 0 })
  const velocity = useRef({ phi: 0, theta: 0 })
  const phiOffsetRef = useRef(0)
  const thetaOffsetRef = useRef(0)
  const isPausedRef = useRef(false)
  const isVisibleRef = useRef(false)

  const handlePointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const el = hitTargetRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const r = Math.min(rect.width, rect.height) / 2
    const dx = e.clientX - cx
    const dy = e.clientY - cy
    if (dx * dx + dy * dy > r * r) return

    pointerInteracting.current = { x: e.clientX, y: e.clientY }
    el.style.cursor = 'grabbing'
    isPausedRef.current = true
  }, [])

  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (pointerInteracting.current !== null) {
      const deltaX = e.clientX - pointerInteracting.current.x
      const deltaY = e.clientY - pointerInteracting.current.y
      dragOffset.current = { phi: deltaX / 280, theta: deltaY / 950 }
      const now = Date.now()
      if (lastPointer.current) {
        const dt = Math.max(now - lastPointer.current.t, 1)
        const maxVelocity = 0.14
        velocity.current = {
          phi: Math.max(-maxVelocity, Math.min(maxVelocity, ((e.clientX - lastPointer.current.x) / dt) * 0.28)),
          theta: Math.max(-maxVelocity, Math.min(maxVelocity, ((e.clientY - lastPointer.current.y) / dt) * 0.08)),
        }
      }
      lastPointer.current = { x: e.clientX, y: e.clientY, t: now }
    }
  }, [])

  const handlePointerUp = useCallback(() => {
    if (pointerInteracting.current !== null) {
      phiOffsetRef.current += dragOffset.current.phi
      thetaOffsetRef.current += dragOffset.current.theta
      dragOffset.current = { phi: 0, theta: 0 }
      lastPointer.current = null
    }
    pointerInteracting.current = null
    if (hitTargetRef.current) hitTargetRef.current.style.cursor = 'grab'
    isPausedRef.current = false
  }, [])

  useEffect(() => {
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    window.addEventListener('pointerup', handlePointerUp, { passive: true })
    window.addEventListener('pointercancel', handlePointerUp, { passive: true })
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
    }
  }, [handlePointerMove, handlePointerUp])

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let globe: ReturnType<typeof createGlobe> | null = null
    let animationId = 0
    let phi = initialPhi
    let cachedWidth = canvas.offsetWidth || 420
    const mappedMarkers = markers.map((m) => ({
      location: m.location,
      size: markerSize,
      id: m.id,
    }))
    const mappedArcs = arcs.map((a) => ({
      from: a.from,
      to: a.to,
      id: a.id,
    }))

    function drawFrame(currentWidth: number) {
      if (!globe) return
      globe.update({
        width: currentWidth,
        height: currentWidth,
        phi: phi + phiOffsetRef.current + dragOffset.current.phi,
        theta: theta + thetaOffsetRef.current + dragOffset.current.theta,
        dark,
        mapBrightness,
        markerColor,
        baseColor,
        arcColor,
        glowColor,
        markerElevation,
        markers: mappedMarkers,
        arcs: mappedArcs,
      })
    }

    function animate() {
      animationId = 0
      if (!globe || !isVisibleRef.current || document.hidden) return

      if (!isPausedRef.current && !reduceMotion) {
        phi += speed
        if (Math.abs(velocity.current.phi) > 0.0001 || Math.abs(velocity.current.theta) > 0.0001) {
          phiOffsetRef.current += velocity.current.phi
          thetaOffsetRef.current += velocity.current.theta
          velocity.current.phi *= 0.95
          velocity.current.theta *= 0.95
        }
        const thetaMin = -0.4
        const thetaMax = 0.4
        if (thetaOffsetRef.current < thetaMin) {
          thetaOffsetRef.current += (thetaMin - thetaOffsetRef.current) * 0.1
        } else if (thetaOffsetRef.current > thetaMax) {
          thetaOffsetRef.current += (thetaMax - thetaOffsetRef.current) * 0.1
        }
      }

      drawFrame(cachedWidth)
      if (!reduceMotion && isVisibleRef.current && !document.hidden) {
        animationId = requestAnimationFrame(animate)
      }
    }

    function startLoop() {
      if (animationId || !globe || !isVisibleRef.current || document.hidden) return
      if (reduceMotion) {
        drawFrame(cachedWidth)
      } else {
        animationId = requestAnimationFrame(animate)
      }
    }

    function init() {
      const width = canvas?.offsetWidth || 0
      if (width === 0 || globe || !canvas) return
      cachedWidth = width
      // Software-rendered WebGL (and low-memory / data-saver devices) skip the globe instead of freezing the page
      if (!canRunHeavyWebGL()) return

      const dpr = Math.min(window.devicePixelRatio || 1, 1.75)
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr,
        width,
        height: width,
        phi,
        theta,
        dark,
        diffuse,
        mapSamples,
        mapBrightness,
        baseColor,
        markerColor,
        glowColor,
        markerElevation,
        markers: mappedMarkers,
        arcs: mappedArcs,
        arcColor,
        arcWidth,
        arcHeight,
        opacity: 0.85,
        context: { alpha: true, antialias: true },
      })

      canvas.style.opacity = '1'
      startLoop()
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting
        if (isVisibleRef.current) {
          startLoop()
        } else if (animationId) {
          cancelAnimationFrame(animationId)
          animationId = 0
        }
      },
      { rootMargin: '120px' },
    )
    io.observe(wrap)

    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0
      if (w > 0) {
        cachedWidth = w
        if (!globe) init()
        else drawFrame(w)
      }
    })
    ro.observe(wrap)

    const onVisibilityChange = () => {
      if (document.hidden && animationId) {
        cancelAnimationFrame(animationId)
        animationId = 0
      } else if (!document.hidden && isVisibleRef.current) {
        startLoop()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    if (canvas.offsetWidth > 0) {
      init()
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      io.disconnect()
      ro.disconnect()
      if (animationId) cancelAnimationFrame(animationId)
      globe?.destroy()
      globe = null
    }
  }, [
    markers,
    arcs,
    markerColor,
    baseColor,
    arcColor,
    glowColor,
    dark,
    mapBrightness,
    markerSize,
    markerElevation,
    arcWidth,
    arcHeight,
    speed,
    theta,
    diffuse,
    mapSamples,
    initialPhi,
  ])

  return (
    <div
      ref={wrapRef}
      className={className}
      style={{
        position: 'relative',
        aspectRatio: '1 / 1',
        userSelect: 'none',
        background: 'transparent',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          opacity: 0,
          transition: 'opacity 0.9s ease',
          borderRadius: '50%',
          pointerEvents: 'none',
          background: 'transparent',
          display: 'block',
        }}
      />
      <div
        ref={hitTargetRef}
        aria-hidden="true"
        onPointerDown={handlePointerDown}
        style={{
          position: 'absolute',
          top: '10%',
          left: '10%',
          width: '80%',
          height: '80%',
          borderRadius: '50%',
          clipPath: 'circle(50% at 50% 50%)',
          cursor: 'grab',
          touchAction: 'none',
          background: 'transparent',
        }}
      />
      {markers.map((m) => (
        <div
          key={m.id}
          style={{
            position: 'absolute',
            positionAnchor: `--cobe-${m.id}`,
            bottom: 'anchor(top)',
            left: 'anchor(center)',
            translate: '-50% 0',
            marginBottom: 8,
            padding: '2px 7px',
            borderRadius: '5px',
            background: dark ? '#0f172a' : '#111827',
            border: '1px solid rgba(255,255,255,0.14)',
            color: '#ffffff',
            fontFamily: 'var(--font-mono, monospace)',
            fontSize: '10px',
            fontWeight: 700,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            opacity: `var(--cobe-visible-${m.id}, 0)`,
            transition: 'opacity 0.45s ease',
          }}
        >
          {m.label}
        </div>
      ))}
    </div>
  )
}
