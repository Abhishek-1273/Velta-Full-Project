// Glassbound — Hardware-Rasterized Three.js MSAA Edition for VeltaZ

"use client"

import type { CSSProperties } from "react"
import { useEffect, useRef } from "react"
import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"

/**
 * Hardware-rasterized 3D crystal-and-cobalt sphere rolling over an infinite
 * field of bevelled architectural tiles with MSAA, real soft shadows,
 * PMREM glass refraction, and cursor-reactive tile highlighting.
 */

const ADVANCED_DEFAULTS = {
    tilt: 50,
    perspective: 80,
    ballOffset: 9,
    gridAngle: 20,
    travelAngle: 10,
    ballRadius: 87,
    moundInner: 35,
    heightJitter: 20,
    missingTiles: 25,
    tileGap: 8,
    floorGap: 3,
    cornerRound: 12,
    studSize: 4,
    floorLift: 16,
    peachColor: "#dbeafe",
    innerColor: "#1d4ed8",
    studColor: "#cbd5e1",
    lightAngle: 135,
    lightHeight: 50,
    ambient: 65,
    shadowEdge: 10,
    shadowStrength: 80,
    band: 10,
    glassRim: 74,
    specular: 90,
    refraction: 46,
    quality: 100,
    grain: 0,
    vignette: 0,
    hover: 65,
    ballScreenX: 0,
}

const TILES_PER_SECOND = 43.4 / 15.6
const FT = 0.02
const HALF_GRID = 14
const GRID_DIM = HALF_GRID * 2 + 1
const TOTAL_TILES = GRID_DIM * GRID_DIM

export interface SceneBallHalfProps {
    background?: string
    accent?: string
    speed?: number
    size?: number
    radius?: number
    lift?: number
    className?: string
    advanced?: {
        tilt?: number
        perspective?: number
        ballOffset?: number
        gridAngle?: number
        travelAngle?: number
        ballRadius?: number
        moundInner?: number
        heightJitter?: number
        missingTiles?: number
        tileGap?: number
        floorGap?: number
        cornerRound?: number
        studSize?: number
        floorLift?: number
        peachColor?: string
        innerColor?: string
        studColor?: string
        lightAngle?: number
        lightHeight?: number
        ambient?: number
        shadowEdge?: number
        shadowStrength?: number
        band?: number
        glassRim?: number
        specular?: number
        refraction?: number
        quality?: number
        grain?: number
        vignette?: number
        hover?: number
        ballScreenX?: number
    }
    style?: CSSProperties
}

function hash21(ix: number, iz: number): number {
    const px = ((ix % 256) + 256) % 256
    const pz = ((iz % 256) + 256) % 256
    let p3x = (px * 0.1031) % 1
    let p3y = (pz * 0.1031) % 1
    let p3z = (px * 0.1031) % 1
    const d = p3x * (p3y + 33.33) + p3y * (p3z + 33.33) + p3z * (p3x + 33.33)
    p3x += d
    p3y += d
    p3z += d
    const res = ((p3x + p3y) * p3z) % 1
    return res < 0 ? res + 1 : res
}

function smoothstep(edge0: number, edge1: number, x: number): number {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1e-6)))
    return t * t * (3 - 2 * t)
}

function createBevelledTileGeometry(halfWidth: number, cornerRadius: number): THREE.BufferGeometry {
    const r = Math.min(cornerRadius, halfWidth * 0.45)
    const hs = halfWidth - 0.02
    const shape = new THREE.Shape()
    shape.moveTo(-hs + r, -hs)
    shape.lineTo(hs - r, -hs)
    shape.quadraticCurveTo(hs, -hs, hs, -hs + r)
    shape.lineTo(hs, hs - r)
    shape.quadraticCurveTo(hs, hs, hs - r, hs)
    shape.lineTo(-hs + r, hs)
    shape.quadraticCurveTo(-hs, hs, -hs, hs - r)
    shape.lineTo(-hs, -hs + r)
    shape.quadraticCurveTo(-hs, -hs, -hs + r, -hs)

    const geom = new THREE.ExtrudeGeometry(shape, {
        depth: 1.0,
        bevelEnabled: true,
        bevelThickness: 0.024,
        bevelSize: 0.02,
        bevelSegments: 1,
        curveSegments: 2,
    })
    geom.rotateX(-Math.PI / 2)
    geom.translate(0, 0.024, 0)
    geom.scale(1, 1 / 1.048, 1)
    geom.computeVertexNormals()
    return geom
}

interface EngineHandle {
    attach: (
        rootEl: HTMLDivElement,
        pRef: { current: SceneBallHalfProps },
        ptRef: { current: { x: number; y: number; over: number } }
    ) => symbol
    detach: (token: symbol) => void
    destroy: () => void
}

let sharedEngine: EngineHandle | null = null

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

function getOrCreateEngine(
    initialPropsRef: { current: SceneBallHalfProps },
    initialPtrRef: { current: { x: number; y: number; over: number } }
): EngineHandle | null {
    if (sharedEngine) return sharedEngine

    const canvas = document.createElement("canvas")
    canvas.style.display = "block"
    canvas.style.width = "100%"
    canvas.style.height = "100%"

    let renderer: THREE.WebGLRenderer
    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: false,
            powerPreference: "high-performance",
        })
    } catch {
        return null
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.NoToneMapping
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.transmissionResolutionScale = 0.35

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    let envRT: THREE.WebGLRenderTarget | null = null

    const camera = new THREE.PerspectiveCamera(38, 1, 0.2, 120)

    let currentRoot: HTMLDivElement | null = null
    let propsRef = initialPropsRef
    let ptrRef = initialPtrRef
    let activeToken: symbol | null = null

        // Studio Lighting (High-Contrast Originkit Shadow & Side-Wall Sculpting)
        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x3b475a, 0.38)
        scene.add(hemiLight)

        const dirLight = new THREE.DirectionalLight(0xffffff, 1.62)
        dirLight.castShadow = true
        dirLight.shadow.mapSize.set(512, 512)
        dirLight.shadow.camera.near = 1
        dirLight.shadow.camera.far = 34
        const dShadow = 6.5
        dirLight.shadow.camera.left = -dShadow
        dirLight.shadow.camera.right = dShadow
        dirLight.shadow.camera.top = dShadow
        dirLight.shadow.camera.bottom = -dShadow
        dirLight.shadow.bias = -0.0004
        scene.add(dirLight)

        const rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.05)
        rimLight.position.set(-6, 5, -6)
        scene.add(rimLight)

        // Base Floor Plane for Crisp Architectural Tile Gaps
        const floorGeom = new THREE.PlaneGeometry(160, 160)
        floorGeom.rotateX(-Math.PI / 2)
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x8f99a8,
            roughness: 0.96,
            metalness: 0.0,
            envMapIntensity: 0.1,
        })
        const floorMesh = new THREE.Mesh(floorGeom, floorMat)
        floorMesh.position.y = 0
        floorMesh.receiveShadow = true
        scene.add(floorMesh)

        // Architectural Rotated Tile Grid Group
        const gridGroup = new THREE.Group()
        scene.add(gridGroup)

        const tileGeom = createBevelledTileGeometry(0.46, 0.12)
        const tileMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.48,
            metalness: 0.02,
            envMapIntensity: 0.12,
        })
        const tilesMesh = new THREE.InstancedMesh(tileGeom, tileMat, TOTAL_TILES)
        tilesMesh.castShadow = true
        tilesMesh.receiveShadow = true
        tilesMesh.frustumCulled = false
        tilesMesh.setColorAt(0, new THREE.Color(0xffffff))
        gridGroup.add(tilesMesh)

        const studGeom = new THREE.CylinderGeometry(0.036, 0.044, 0.028, 4)
        studGeom.rotateY(Math.PI / 4)
        const studMat = new THREE.MeshStandardMaterial({
            color: 0x737d8c,
            roughness: 0.52,
            metalness: 0.1,
            envMapIntensity: 0.12,
        })
        const studsMesh = new THREE.InstancedMesh(studGeom, studMat, TOTAL_TILES)
        studsMesh.receiveShadow = true
        studsMesh.frustumCulled = false
        gridGroup.add(studsMesh)

        // Rolling Half-Solid / Half-Clear Glass Sphere
        const ballRollGroup = new THREE.Group()
        scene.add(ballRollGroup)
        const ballBaseGroup = new THREE.Group()
        ballRollGroup.add(ballBaseGroup)

        // Procedural Radial Inner Cut-Plane Texture (Replicates Shader Smooth Radial Core)
        const discCanvas = document.createElement("canvas")
        discCanvas.width = 256
        discCanvas.height = 256
        const discCtx = discCanvas.getContext("2d")
        const discTex = new THREE.CanvasTexture(discCanvas)
        discTex.colorSpace = THREE.SRGBColorSpace
        let lastDiscKey = ""
        const updateDiscTex = (innerCol: THREE.Color, accentCol: THREE.Color) => {
            const key = `${innerCol.getHexString()}-${accentCol.getHexString()}`
            if (key === lastDiscKey || !discCtx) return
            lastDiscKey = key
            const cBright = innerCol.clone().multiplyScalar(1.18)
            const cEdge = innerCol.clone().multiplyScalar(0.68)
            const grad = discCtx.createRadialGradient(128, 128, 12, 128, 128, 126)
            grad.addColorStop(0, `#${cBright.getHexString()}`)
            grad.addColorStop(0.84, `#${cEdge.getHexString()}`)
            grad.addColorStop(0.95, `#${accentCol.getHexString()}`)
            grad.addColorStop(1, `#${accentCol.getHexString()}`)
            discCtx.fillStyle = grad
            discCtx.fillRect(0, 0, 256, 256)
            discTex.needsUpdate = true
        }

        const solidGeo = new THREE.SphereGeometry(0.866, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2)
        const solidMat = new THREE.MeshPhysicalMaterial({
            color: 0x2563eb,
            roughness: 0.36,
            metalness: 0.03,
            clearcoat: 0.24,
            clearcoatRoughness: 0.18,
            envMapIntensity: 0.2,
        })
        const solidCap = new THREE.Mesh(solidGeo, solidMat)
        solidCap.castShadow = true
        ballBaseGroup.add(solidCap)

        const discGeo = new THREE.CircleGeometry(0.866, 40)
        discGeo.rotateX(Math.PI / 2)
        const discMat = new THREE.MeshBasicMaterial({
            map: discTex,
            side: THREE.DoubleSide,
        })
        const innerDisc = new THREE.Mesh(discGeo, discMat)
        ballBaseGroup.add(innerDisc)

        const glassGeo = new THREE.SphereGeometry(0.87, 40, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)
        const glassMat = new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            transmission: 0.99,
            ior: 1.44,
            thickness: 0.65,
            roughness: 0.0,
            metalness: 0.0,
            clearcoat: 1.0,
            clearcoatRoughness: 0.015,
            envMapIntensity: 0.95,
            specularIntensity: 1.0,
            attenuationColor: new THREE.Color(0xffffff),
            attenuationDistance: 24,
        })
        const glassCap = new THREE.Mesh(glassGeo, glassMat)
        glassCap.castShadow = true
        ballBaseGroup.add(glassCap)

        let cssW = 1
        let cssH = 1
        const resize = () => {
            if (!currentRoot) return
            const rect = currentRoot.getBoundingClientRect()
            cssW = Math.max(1, rect.width)
            cssH = Math.max(1, rect.height)
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
            renderer.setPixelRatio(dpr)
            renderer.setSize(cssW, cssH, false)
        }

        const reduce =
            typeof window !== "undefined" &&
            window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches

        const updatePointer = (clientX: number, clientY: number) => {
            if (!currentRoot) return
            const rect = currentRoot.getBoundingClientRect()
            if (
                rect.width > 0 &&
                rect.height > 0 &&
                clientX >= rect.left &&
                clientX <= rect.right &&
                clientY >= rect.top &&
                clientY <= rect.bottom
            ) {
                ptrRef.current.over = 1
                ptrRef.current.x = clientX - rect.left
                ptrRef.current.y = clientY - rect.top
            } else {
                ptrRef.current.over = 0
            }
        }
        const onWinMove = (e: PointerEvent) => updatePointer(e.clientX, e.clientY)
        const onMouseMove = (e: MouseEvent) => updatePointer(e.clientX, e.clientY)
        const onDocLeave = () => {
            ptrRef.current.over = 0
        }

        // Reusable Scratch Objects (Zero Per-Frame GC)
        const dummy = new THREE.Object3D()
        const studDummy = new THREE.Object3D()
        const tileColor = new THREE.Color()
        const cBg = new THREE.Color()
        const cAccent = new THREE.Color()
        const cPeach = new THREE.Color()
        const cInner = new THREE.Color()
        const cStud = new THREE.Color()
        const cBaseTile = new THREE.Color()
        const cGap = new THREE.Color()
        const cDarkBase = new THREE.Color(0x05070c)
        const cDarkLift = new THREE.Color(0x0e1320)
        const upVec = new THREE.Vector3(0, 1, 0)
        const n0Vec = new THREE.Vector3()
        const rollAxis = new THREE.Vector3()
        const baseQuat = new THREE.Quaternion()
        const rollQuat = new THREE.Quaternion()
        const raycaster = new THREE.Raycaster()
        const ptrNdc = new THREE.Vector2()
        const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -FT)
        const hitWorld = new THREE.Vector3()
        const gridInvQuat = new THREE.Quaternion()

        let dist = 0
        let last = -1
        let raf = 0
        let easedOver = 0
        let ptrSmoothLx = 0
        let ptrSmoothLz = 0
        let hasPtrPos = false
        let inView = true
        let lastIsLight: boolean | null = null
        let pageVisible = typeof document !== "undefined" ? !document.hidden : true
        let lost = false
        let disposed = false
        let shadersReady = false
        let warmingPromise: Promise<void> | null = null
        let ro: ResizeObserver | null = null
        let io: IntersectionObserver | null = null
        let preloaderReady =
            typeof window === "undefined" ||
            Boolean((window as Window & { __VELTAZ_PRELOADER_DONE__?: boolean }).__VELTAZ_PRELOADER_DONE__)

        const frame = (now: number, skipRender = false) => {
            raf = 0
            if (!currentRoot || !inView || !pageVisible || lost || disposed) return
            if (preloaderReady && shadersReady && !skipRender) {
                raf = requestAnimationFrame((t) => frame(t))
            }
            const dt = last < 0 ? 0 : Math.min((now - last) / 1000, 1 / 20)
            last = now

            const p = propsRef.current
            const adv = p.advanced ? { ...ADVANCED_DEFAULTS, ...p.advanced } : ADVANCED_DEFAULTS

            const hk = adv.hover / 100
            const easeK = 1 - Math.exp(-dt * 10)
            easedOver += (ptrRef.current.over - easedOver) * easeK

            if (!reduce) {
                const sp = p.speed ?? 46
                dist += dt * TILES_PER_SECOND * (sp / 50)
            }

            // Colors
            cBg.set(p.background || "#ffffff")
            cAccent.set(p.accent || "#2563eb")
            cPeach.set(adv.peachColor)
            cInner.set(adv.innerColor)
            cStud.set(adv.studColor)

            const fl = adv.floorLift / 100
            const isLight = cBg.r + cBg.g + cBg.b > 1.5
            if (lastIsLight !== isLight) {
                lastIsLight = isLight
                // Suppress bright RoomEnvironment specular wash on flat tiles in dark mode while keeping glass orb luminous
                tileMat.roughness = isLight ? 0.48 : 0.84
                tileMat.envMapIntensity = isLight ? 0.12 : 0.012
                floorMat.envMapIntensity = isLight ? 0.1 : 0.01
            }
            if (isLight) {
                cBaseTile.setRGB(0.94, 0.955, 0.98)
                cGap.set(0x909aa9)
                scene.background = cBg
            } else {
                const darkMix = Math.min(1, fl * 3.2)
                cBaseTile.copy(cDarkBase).lerp(cDarkLift, darkMix)
                cGap.set(0x020306)
                scene.background = cBg
            }
            floorMat.color.copy(cGap)
            studMat.color.copy(cStud)

            // Sphere Geometry Scale & Roll Physics
            const R = Math.max(0.25, adv.ballRadius / 100)
            const maxH = (Math.max(0, Math.min(100, p.lift ?? 92)) / 100) * 0.5
            const jitter = adv.heightJitter / 100
            const ballY = FT + maxH * (1 + jitter) + R

            const scaleR = R / 0.87
            ballRollGroup.scale.setScalar(scaleR)
            ballRollGroup.position.set(0, ballY, 0)

            solidMat.color.copy(cAccent)
            updateDiscTex(cInner, cAccent)
            glassMat.attenuationColor.set(0xffffff)

            const ta = (adv.travelAngle * Math.PI) / 180
            const ga = (adv.gridAngle * Math.PI) / 180
            const cg = Math.cos(ga)
            const sg = Math.sin(ga)

            const bx = Math.cos(ta) * dist
            const bz = Math.sin(ta) * dist
            const bqx = bx * cg + bz * sg
            const bqz = -bx * sg + bz * cg

            const elBase = (adv.tilt * Math.PI) / 180
            n0Vec.set(0, -Math.sin(elBase), Math.cos(elBase)).normalize()
            baseQuat.setFromUnitVectors(upVec, n0Vec)
            ballBaseGroup.quaternion.copy(baseQuat)

            // No-slip rolling: floor slides down-right (-cos(ta), -sin(ta)), ball rolls up-left (+cos(ta), +sin(ta))
            rollAxis.set(Math.sin(ta), 0, -Math.cos(ta)).normalize()
            const theta = (dist / R) % (Math.PI * 2)
            rollQuat.setFromAxisAngle(rollAxis, theta)
            ballRollGroup.quaternion.copy(rollQuat)

            // Steady Camera + Optical Screen Offset (Zero Hover Movement)
            const focal = Math.max(0.5, adv.perspective / 100)
            const fovRad = 2 * Math.atan(0.5 / focal)
            camera.fov = (fovRad * 180) / Math.PI
            camera.aspect = cssW / Math.max(1, cssH)

            const D = (R * focal * Math.max(1, cssH)) / Math.max(10, (p.size ?? 112) / 2)
            const backX = 0
            const backY = Math.sin(elBase) * D
            const backZ = -Math.cos(elBase) * D
            camera.position.set(backX, ballY + backY, backZ)
            camera.lookAt(0, ballY, 0)

            const ballX = adv.ballScreenX ?? 0
            const off = adv.ballOffset / 100
            if (Math.abs(ballX) > 1e-4 || Math.abs(off) > 1e-4) {
                camera.setViewOffset(cssW, cssH, -ballX * cssH, off * cssH, cssW, cssH)
            } else {
                camera.clearViewOffset()
            }
            camera.updateProjectionMatrix()
            camera.updateMatrixWorld()

            // Lighting Angle (Screen-Left Key Light matching Originkit +X basis)
            const la = (adv.lightAngle * Math.PI) / 180
            const lh = (adv.lightHeight * Math.PI) / 180
            dirLight.position.set(
                -Math.cos(lh) * Math.cos(la) * 14,
                Math.sin(lh) * 14,
                Math.cos(lh) * Math.sin(la) * 14
            )
            hemiLight.intensity = isLight ? 0.38 : 0.12
            dirLight.intensity = isLight ? 1.62 : 1.08

            // Pointer Hover Raycast onto Tile Ground Plane (Colors & Lifts Tiles Only; Ball Unchanged)
            let ptrQx = 9999
            let ptrQz = 9999
            const ptrS = easedOver * hk
            if (ptrS > 0.004) {
                ptrNdc.set((ptrRef.current.x / cssW) * 2 - 1, -(ptrRef.current.y / cssH) * 2 + 1)
                raycaster.setFromCamera(ptrNdc, camera)
                if (raycaster.ray.intersectPlane(floorPlane, hitWorld)) {
                    gridInvQuat.setFromAxisAngle(upVec, ga)
                    hitWorld.applyQuaternion(gridInvQuat)
                    const followK = 1 - Math.exp(-dt * 18)
                    if (!hasPtrPos) {
                        ptrSmoothLx = hitWorld.x
                        ptrSmoothLz = hitWorld.z
                        hasPtrPos = true
                    } else {
                        ptrSmoothLx += (hitWorld.x - ptrSmoothLx) * followK
                        ptrSmoothLz += (hitWorld.z - ptrSmoothLz) * followK
                    }
                    ptrQx = ptrSmoothLx + bqx
                    ptrQz = ptrSmoothLz + bqz
                }
            } else {
                hasPtrPos = false
            }

            // Update Architectural Tile & Stud Instances
            gridGroup.rotation.y = -ga
            const radOuter = Math.max(1, p.radius ?? 3)
            const radInner = radOuter * Math.max(0.05, Math.min(0.95, adv.moundInner / 100))
            const missThreshold = adv.missingTiles / 100
            const baseX = Math.floor(bqx)
            const baseZ = Math.floor(bqz)

            let idx = 0
            for (let dx = -HALF_GRID; dx <= HALF_GRID; dx++) {
                const ix = baseX + dx
                const cx = ix + 0.5
                const lx = cx - bqx
                for (let dz = -HALF_GRID; dz <= HALF_GRID; dz++) {
                    const iz = baseZ + dz
                    const cz = iz + 0.5
                    const lz = cz - bqz

                    const hv = hash21(ix, iz)
                    const dBall = Math.hypot(cx - bqx, cz - bqz)
                    let m = 1.0 - smoothstep(radInner, radOuter, dBall)
                    const keep = hash21(ix + 92, iz) >= missThreshold ? 1.0 : 0.0
                    m *= keep + (1.0 - keep) * (m >= 0.6 ? 1.0 : 0.0)
                    const j = 1.0 + jitter * (hv * 2.0 - 1.0)
                    let glow = 0
                    let pm = 0
                    if (ptrS > 0.004) {
                        const dPtr = Math.hypot(cx - ptrQx, cz - ptrQz)
                        glow = ptrS * (1.0 - smoothstep(0.32, 1.88, dPtr))
                        if (glow > 0.002) {
                            const ballSafe = smoothstep(0.6, 1.15, dBall)
                            pm = glow * 0.72 * (0.85 + 0.25 * hv) * ballSafe
                        }
                    }
                    const h = maxH * Math.max(m * j, pm)
                    const topH = FT + h
                    const tn = Math.max(0, Math.min(1, h / Math.max(maxH, 1e-3)))
                    const gapFactor =
                        1.0 -
                        (adv.floorGap / 100 +
                            ((adv.tileGap - adv.floorGap) / 100) * smoothstep(0.0, 0.12, tn))
                    const xzScale = gapFactor / 0.92

                    dummy.position.set(lx, 0, lz)
                    dummy.scale.set(xzScale, Math.max(0.015, topH), xzScale)
                    dummy.updateMatrix()
                    tilesMesh.setMatrixAt(idx, dummy.matrix)

                    // Base Color along Elevation + Vivid Cursor Royal-Blue Glow
                    tileColor.copy(cBaseTile)
                    tileColor.lerp(cPeach, smoothstep(0.03, 0.2, tn))
                    tileColor.lerp(cAccent, smoothstep(0.22, 0.44, tn))
                    if (glow > 0.002) {
                        tileColor.lerp(cAccent, Math.min(1, glow * 0.88))
                    }
                    tilesMesh.setColorAt(idx, tileColor)

                    // Grid Corner Stud (pure translation, avoids full TRS matrix rebuild per tile)
                    studDummy.matrix.makeTranslation(lx - 0.5, 0.012, lz - 0.5)
                    studsMesh.setMatrixAt(idx, studDummy.matrix)

                    idx++
                }
            }

            tilesMesh.instanceMatrix.needsUpdate = true
            if (tilesMesh.instanceColor) tilesMesh.instanceColor.needsUpdate = true
            studsMesh.instanceMatrix.needsUpdate = true

            if (!skipRender) {
                renderer.render(scene, camera)
            }
        }

        const startLoop = () => {
            if (!raf && currentRoot && inView && pageVisible && !lost && preloaderReady && shadersReady && !disposed) {
                last = -1
                raf = requestAnimationFrame((t) => frame(t))
            }
        }

        const onPreloaderDone = () => {
            preloaderReady = true
            startLoop()
        }

        const warmAndStart = () => {
            if (shadersReady) {
                // Already warmed: draw immediately on return visit (< 1ms, zero recompile)
                frame(performance.now(), false)
                startLoop()
                return
            }
            if (warmingPromise) return
            warmingPromise = (async () => {
                // Yield macrotasks between heavy steps so route/navbar clicks never freeze
                await delay(40)
                if (!currentRoot || disposed || lost) return

                if (!envRT) {
                    envRT = pmrem.fromScene(roomEnv, 0.04)
                    scene.environment = envRT.texture
                    await delay(16)
                    if (!currentRoot || disposed || lost) return
                }

                // Initialize instanced matrices & camera before async GPU shader compilation
                frame(performance.now(), true)
                if (typeof renderer.compileAsync === "function") {
                    try {
                        await renderer.compileAsync(scene, camera)
                    } catch {
                        /* fallback to synchronous compile on first render */
                    }
                }
                if (!currentRoot || disposed || lost) return

                shadersReady = true
                if (preloaderReady) {
                    frame(performance.now(), false)
                    startLoop()
                } else {
                    await delay(16)
                    if (!currentRoot || disposed || lost) return
                    frame(performance.now(), false)
                }
            })().finally(() => {
                warmingPromise = null
            })
        }

        const onVis = () => {
            pageVisible = !document.hidden
            if (pageVisible) startLoop()
        }

        const onLost = (e: Event) => {
            e.preventDefault()
            lost = true
            if (sharedEngine === handle) sharedEngine = null
        }
        canvas.addEventListener("webglcontextlost", onLost)

        const detachListeners = () => {
            cancelAnimationFrame(raf)
            raf = 0
            ro?.disconnect()
            ro = null
            io?.disconnect()
            io = null
            document.removeEventListener("visibilitychange", onVis)
            window.removeEventListener("pointermove", onWinMove)
            window.removeEventListener("mousemove", onMouseMove)
            window.removeEventListener("veltaz:preloader-done", onPreloaderDone)
            document.removeEventListener("mouseleave", onDocLeave)
        }

        const handle: EngineHandle = {
            attach(rootEl, pRef, ptRef) {
                detachListeners()
                const token = Symbol("glassbound")
                activeToken = token
                currentRoot = rootEl
                propsRef = pRef
                ptrRef = ptRef
                inView = true
                pageVisible = typeof document !== "undefined" ? !document.hidden : true
                preloaderReady =
                    typeof window === "undefined" ||
                    Boolean((window as Window & { __VELTAZ_PRELOADER_DONE__?: boolean }).__VELTAZ_PRELOADER_DONE__)

                if (canvas.parentElement !== rootEl) {
                    rootEl.appendChild(canvas)
                }
                resize()

                ro = new ResizeObserver(resize)
                ro.observe(rootEl)

                io = new IntersectionObserver(
                    (entries) => {
                        inView = entries[0]?.isIntersecting ?? true
                        if (inView) startLoop()
                    },
                    { threshold: 0.02 }
                )
                io.observe(rootEl)

                document.addEventListener("visibilitychange", onVis)
                window.addEventListener("pointermove", onWinMove, { passive: true })
                window.addEventListener("mousemove", onMouseMove, { passive: true })
                document.addEventListener("mouseleave", onDocLeave)
                if (!preloaderReady) {
                    window.addEventListener("veltaz:preloader-done", onPreloaderDone, { once: true })
                }

                warmAndStart()
                return token
            },
            detach(token) {
                if (activeToken !== token) return
                activeToken = null
                currentRoot = null
                ptrRef.current.over = 0
                detachListeners()
                if (canvas.parentElement) {
                    canvas.parentElement.removeChild(canvas)
                }
            },
            destroy() {
                disposed = true
                activeToken = null
                currentRoot = null
                detachListeners()
                canvas.removeEventListener("webglcontextlost", onLost)
                tileGeom.dispose()
                tileMat.dispose()
                studGeom.dispose()
                studMat.dispose()
                floorGeom.dispose()
                floorMat.dispose()
                solidGeo.dispose()
                solidMat.dispose()
                discGeo.dispose()
                discMat.dispose()
                discTex.dispose()
                glassGeo.dispose()
                glassMat.dispose()
                envRT?.dispose()
                pmrem.dispose()
                roomEnv.dispose()
                renderer.dispose()
                try {
                    const gl = renderer.getContext()
                    gl?.getExtension("WEBGL_lose_context")?.loseContext()
                } catch {
                    /* context already released */
                }
                canvas.remove()
                if (sharedEngine === handle) sharedEngine = null
            },
        }

        sharedEngine = handle
        return handle
}

if (typeof import.meta !== "undefined" && import.meta.hot) {
    import.meta.hot.dispose(() => {
        sharedEngine?.destroy()
        sharedEngine = null
    })
}

export default function SceneBallHalf(props: SceneBallHalfProps) {
    const {
        speed = 46,
        size = 112,
        accent = "#2563eb",
        background = "#ffffff",
        radius = 3,
        lift = 92,
        className = "",
        style,
    } = props

    const rootRef = useRef<HTMLDivElement>(null)
    const propsRef = useRef(props)
    propsRef.current = { ...props, speed, size, accent, background, radius, lift }
    const ptrRef = useRef({ x: 0, y: 0, over: 0 })

    useEffect(() => {
        const root = rootRef.current
        if (!root) return
        const engine = getOrCreateEngine(propsRef, ptrRef)
        if (!engine) return
        const token = engine.attach(root, propsRef, ptrRef)
        return () => {
            engine.detach(token)
        }
    }, [])

    return (
        <div
            ref={rootRef}
            className={className}
            role="img"
            aria-label="Interactive 3D glass sphere rolling across dynamic geometric tiles"
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                minWidth: 0,
                minHeight: 0,
                overflow: "hidden",
                background: "transparent",
                touchAction: "pan-y",
                ...style,
            }}
        />
    )
}
