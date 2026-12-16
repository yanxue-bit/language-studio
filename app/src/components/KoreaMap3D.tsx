import { useEffect, useRef, useState } from 'react'
import { MousePointer2, RotateCcw } from 'lucide-react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js'
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import koreaGeo from '@/data/koreaGeo.json'
import type { TravelPlace } from '@/data/explore'

type Position = [number, number]
type Polygon = Position[][]
type MapStatus = 'loading' | 'ready' | 'fallback'
type MarkerEntry = {
  city: string
  button: HTMLButtonElement
  dot: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>
  ring: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>
}

const polygons = koreaGeo.features[0].geometry.coordinates as unknown as Polygon[]
const CENTER_LON = 127.65
const CENTER_LAT = 36.1
const LON_SCALE = Math.cos((CENTER_LAT * Math.PI) / 180)
const fallbackBox = { minLon: 124.45, maxLon: 131.05, minLat: 33.05, maxLat: 38.75 }

function project(position: Position) {
  return new THREE.Vector2((position[0] - CENTER_LON) * LON_SCALE, position[1] - CENTER_LAT)
}

function terrainHeight(x: number, y: number) {
  const easternSpine = Math.max(0, 1 - Math.abs(x - 0.62 - Math.sin(y * 1.4) * 0.1) / 1.25)
  const ridge = easternSpine * (0.055 + 0.04 * (0.5 + 0.5 * Math.sin(y * 2.6 + x * 3.1)))
  const detail = Math.sin(x * 7.1 + y * 3.2) * Math.cos(y * 5.4 - x * 2.3) * 0.012
  const hallasan = Math.exp(-((x + 0.9) ** 2 + (y + 2.48) ** 2) / 0.045) * 0.1
  return 0.245 + Math.max(0, ridge + detail + hallasan)
}

function shapeFromPolygon(polygon: Polygon) {
  const [outer, ...holes] = polygon
  const shape = new THREE.Shape(outer.map(project))
  holes.forEach((ring) => shape.holes.push(new THREE.Path(ring.map(project))))
  return shape
}

function polygonArea(polygon: Polygon) {
  return Math.abs(polygon[0].reduce((area, point, index) => {
    const next = polygon[0][(index + 1) % polygon[0].length]
    return area + point[0] * next[1] - next[0] * point[1]
  }, 0) / 2)
}

function fallbackPath(polygon: Polygon) {
  return polygon.map((ring) => ring.map(([lon, lat], index) => {
    const x = 7 + ((lon - fallbackBox.minLon) / (fallbackBox.maxLon - fallbackBox.minLon)) * 86
    const y = 93 - ((lat - fallbackBox.minLat) / (fallbackBox.maxLat - fallbackBox.minLat)) * 86
    return `${index === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`
  }).join('') + 'Z').join('')
}

function MapFallback() {
  return (
    <svg className="korea-map-fallback" viewBox="0 0 100 100" role="img" aria-label="精细韩国平面地图，包含济州等岛屿">
      <defs>
        <linearGradient id="fallback-land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9fc4ad" /><stop offset=".55" stopColor="#4e8278" /><stop offset="1" stopColor="#28545a" /></linearGradient>
        <filter id="fallback-shadow" x="-30%" y="-30%" width="170%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#000" floodOpacity=".65" /></filter>
      </defs>
      <g className="fallback-chart-lines" aria-hidden="true">{[20, 40, 60, 80].map((value) => <line key={`x-${value}`} x1={value} y1="5" x2={value} y2="95" />)}{[20, 40, 60, 80].map((value) => <line key={`y-${value}`} x1="5" y1={value} x2="95" y2={value} />)}</g>
      <g filter="url(#fallback-shadow)">{polygons.map((polygon, index) => <path key={index} d={fallbackPath(polygon)} fill="url(#fallback-land)" stroke="#c3e4d5" strokeWidth=".22" />)}</g>
    </svg>
  )
}

export default function KoreaMap3D({ places, selectedCity, onSelect }: { places: TravelPlace[]; selectedCity: string; onSelect: (city: string) => void }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const markersRef = useRef<MarkerEntry[]>([])
  const selectedRef = useRef(selectedCity)
  const onSelectRef = useRef(onSelect)
  const [status, setStatus] = useState<MapStatus>('loading')

  useEffect(() => { selectedRef.current = selectedCity }, [selectedCity])
  useEffect(() => { onSelectRef.current = onSelect }, [onSelect])
  useEffect(() => {
    markersRef.current.forEach((marker) => {
      const selected = marker.city === selectedCity
      marker.button.classList.toggle('selected', selected)
      marker.button.setAttribute('aria-pressed', String(selected))
      marker.dot.material.color.set(selected ? '#ffe2a0' : '#c7eee1')
      marker.ring.material.color.set(selected ? '#f3ca78' : '#77b9ae')
      marker.ring.material.opacity = selected ? 0.9 : 0.38
    })
  }, [selectedCity, status])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let renderer: THREE.WebGLRenderer | undefined
    let labelRenderer: CSS2DRenderer | undefined
    let frame = 0
    let resizeObserver: ResizeObserver | undefined
    let controls: OrbitControls | undefined
    const scene = new THREE.Scene()
    const disposables: { dispose: () => void }[] = []
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 0.98
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      renderer.domElement.className = 'korea-map-canvas'
      renderer.domElement.setAttribute('aria-hidden', 'true')
      host.appendChild(renderer.domElement)

      labelRenderer = new CSS2DRenderer()
      labelRenderer.domElement.className = 'korea-map-label-layer'
      host.appendChild(labelRenderer.domElement)
      scene.background = new THREE.Color('#07141b')
      scene.fog = new THREE.Fog('#07141b', 12, 25)

      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60)
      const setInitialCamera = (aspect: number) => {
        const scale = aspect < 1 ? 1 + (1 - aspect) * 0.48 : 1
        camera.position.set(0, 5.6 * scale, 7.4 * scale)
        camera.lookAt(0, 0.05, 0.15)
      }
      setInitialCamera(1)

      controls = new OrbitControls(camera, renderer.domElement)
      controlsRef.current = controls
      controls.target.set(0, 0.05, 0.15)
      controls.enableDamping = !reduceMotion
      controls.dampingFactor = 0.075
      controls.enablePan = false
      controls.rotateSpeed = 0.55
      controls.zoomSpeed = 0.7
      controls.minDistance = 6.2
      controls.maxDistance = 15
      controls.minPolarAngle = 0.35
      controls.maxPolarAngle = 1.28
      controls.update()

      const mapGroup = new THREE.Group()
      mapGroup.rotation.x = -Math.PI / 2
      scene.add(mapGroup)

      const topMaterial = new THREE.MeshStandardMaterial({ name: '韩国地图 · 风格化地形', vertexColors: true, roughness: 0.86, metalness: 0.02 })
      const sideMaterial = new THREE.MeshStandardMaterial({ name: '韩国地图 · 海岸岩层', color: '#214a4d', roughness: 0.72, metalness: 0.05 })
      const baseMaterial = new THREE.MeshStandardMaterial({ name: '韩国地图 · 深蓝底座', color: '#0b2932', roughness: 0.68, metalness: 0.12 })
      const outlineMaterial = new THREE.LineBasicMaterial({ name: '韩国地图 · 海岸线', color: '#c6e9d8', transparent: true, opacity: 0.78 })
      disposables.push(topMaterial, sideMaterial, baseMaterial, outlineMaterial)

      const topGeometries: THREE.BufferGeometry[] = []
      const sideGeometries: THREE.BufferGeometry[] = []
      const baseGeometries: THREE.BufferGeometry[] = []
      const outlineGeometries: THREE.BufferGeometry[] = []
      const tessellate = new TessellateModifier(0.17, 5)
      const lowColor = new THREE.Color('#315f59')
      const highColor = new THREE.Color('#829c80')

      polygons.forEach((polygon) => {
        const shape = shapeFromPolygon(polygon)
        const sideGeometry = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false, curveSegments: 2 })
        const baseGeometry = new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.018, bevelSegments: 2, curveSegments: 2 })
        baseGeometry.translate(0, 0, -0.075)
        sideGeometries.push(sideGeometry)
        baseGeometries.push(baseGeometry)

        let topGeometry: THREE.BufferGeometry = new THREE.ShapeGeometry(shape)
        if (polygonArea(polygon) > 0.006) {
          const original = topGeometry
          topGeometry = tessellate.modify(topGeometry)
          original.dispose()
        }
        if (topGeometry.index) {
          const original = topGeometry
          topGeometry = topGeometry.toNonIndexed()
          original.dispose()
        }
        const positions = topGeometry.getAttribute('position')
        const colors = new Float32Array(positions.count * 3)
        const color = new THREE.Color()
        for (let index = 0; index < positions.count; index += 1) {
          const x = positions.getX(index)
          const y = positions.getY(index)
          const height = terrainHeight(x, y)
          positions.setZ(index, height)
          const mix = THREE.MathUtils.clamp((height - 0.245) / 0.15, 0, 1)
          color.copy(lowColor).lerp(highColor, mix)
          colors[index * 3] = color.r
          colors[index * 3 + 1] = color.g
          colors[index * 3 + 2] = color.b
        }
        topGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
        const faceted = topGeometry
        topGeometry = mergeVertices(topGeometry, 0.00001)
        faceted.dispose()
        topGeometry.computeVertexNormals()
        topGeometries.push(topGeometry)

        const outlinePositions: number[] = []
        const ring = polygon[0]
        ring.forEach((point, index) => {
          const next = ring[(index + 1) % ring.length]
          const a = project(point)
          const b = project(next)
          outlinePositions.push(a.x, a.y, terrainHeight(a.x, a.y) + 0.008, b.x, b.y, terrainHeight(b.x, b.y) + 0.008)
        })
        outlineGeometries.push(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(outlinePositions, 3)))
      })

      const mergedTop = mergeGeometries(topGeometries)
      const mergedSides = mergeGeometries(sideGeometries)
      const mergedBase = mergeGeometries(baseGeometries)
      const mergedOutlines = mergeGeometries(outlineGeometries)
      ;[...topGeometries, ...sideGeometries, ...baseGeometries, ...outlineGeometries].forEach((geometry) => geometry.dispose())
      if (!mergedTop || !mergedSides || !mergedBase || !mergedOutlines) throw new Error('Map geometry merge failed')
      const terrain = new THREE.Mesh(mergedTop, topMaterial)
      const sides = new THREE.Mesh(mergedSides, sideMaterial)
      const base = new THREE.Mesh(mergedBase, baseMaterial)
      terrain.castShadow = true
      terrain.receiveShadow = true
      sides.castShadow = true
      sides.receiveShadow = true
      base.castShadow = true
      mapGroup.add(base, sides, terrain, new THREE.LineSegments(mergedOutlines, outlineMaterial))

      const seaMaterial = new THREE.MeshStandardMaterial({ name: '海图 · 深蓝水面', color: '#071d29', roughness: 0.42, metalness: 0.18 })
      const seaGeometry = new THREE.PlaneGeometry(40, 40)
      const sea = new THREE.Mesh(seaGeometry, seaMaterial)
      sea.rotation.x = -Math.PI / 2
      sea.position.y = -0.115
      sea.receiveShadow = true
      scene.add(sea)
      disposables.push(seaMaterial, seaGeometry)

      const grid = new THREE.GridHelper(24, 32, '#244854', '#163440')
      grid.position.y = -0.105
      const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material]
      gridMaterials.forEach((material) => { material.transparent = true; material.opacity = 0.34 })
      scene.add(grid)

      const chartMaterial = new THREE.LineBasicMaterial({ name: '海图 · 距离环', color: '#3e6d75', transparent: true, opacity: 0.22 })
      disposables.push(chartMaterial)
      ;[3.8, 4.8, 5.9].forEach((radius) => {
        const points = Array.from({ length: 97 }, (_, index) => {
          const angle = (index / 96) * Math.PI * 2
          return new THREE.Vector3(Math.cos(angle) * radius, -0.095, Math.sin(angle) * radius)
        })
        const geometry = new THREE.BufferGeometry().setFromPoints(points)
        scene.add(new THREE.Line(geometry, chartMaterial))
      })

      const hemisphere = new THREE.HemisphereLight('#c7eee3', '#071019', 1.25)
      hemisphere.name = '海图环境光'
      const key = new THREE.DirectionalLight('#ffe0b0', 2.25)
      key.name = '暖色主光'
      key.position.set(-4.5, 8, 5.5)
      key.castShadow = true
      key.shadow.mapSize.set(1024, 1024)
      key.shadow.camera.left = -6
      key.shadow.camera.right = 6
      key.shadow.camera.top = 6
      key.shadow.camera.bottom = -6
      key.shadow.camera.near = 0.5
      key.shadow.camera.far = 22
      key.shadow.normalBias = 0.025
      const fill = new THREE.DirectionalLight('#75a9cf', 0.85)
      fill.name = '冷色补光'
      fill.position.set(5, 3, -4)
      scene.add(hemisphere, key, fill)

      const dotGeometry = new THREE.SphereGeometry(0.047, 14, 10)
      const stemGeometry = new THREE.CylinderGeometry(0.009, 0.015, 0.24, 8)
      const ringGeometry = new THREE.RingGeometry(0.075, 0.092, 32)
      const stemMaterial = new THREE.MeshBasicMaterial({ name: '城市标记 · 立柱', color: '#d5d9b5', transparent: true, opacity: 0.7 })
      disposables.push(dotGeometry, stemGeometry, ringGeometry, stemMaterial)
      const markers: MarkerEntry[] = []
      places.forEach((place) => {
        const point = project([place.lon, place.lat])
        const height = terrainHeight(point.x, point.y)
        const group = new THREE.Group()
        group.position.set(point.x, point.y, height + 0.012)
        const dotMaterial = new THREE.MeshBasicMaterial({ name: `${place.city} · 城市光点`, color: '#c7eee1' })
        const ringMaterial = new THREE.MeshBasicMaterial({ name: `${place.city} · 选择环`, color: '#77b9ae', transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false })
        const dot = new THREE.Mesh(dotGeometry, dotMaterial)
        dot.position.z = 0.27
        const stem = new THREE.Mesh(stemGeometry, stemMaterial)
        stem.rotation.x = Math.PI / 2
        stem.position.z = 0.14
        const ring = new THREE.Mesh(ringGeometry, ringMaterial)
        ring.position.z = 0.018
        group.add(stem, dot, ring)

        const button = document.createElement('button')
        button.type = 'button'
        button.className = `map-3d-city-label map-label-${place.city}`
        button.setAttribute('aria-label', `查看${place.city}旅行提示`)
        button.setAttribute('aria-pressed', 'false')
        const korean = document.createElement('strong')
        korean.lang = 'ko'
        korean.textContent = place.ko
        const chinese = document.createElement('span')
        chinese.textContent = place.city
        button.append(korean, chinese)
        button.addEventListener('click', () => onSelectRef.current(place.city))
        const label = new CSS2DObject(button)
        label.position.set(0, 0, 0.48)
        group.add(label)
        mapGroup.add(group)
        markers.push({ city: place.city, button, dot, ring })
      })
      markersRef.current = markers

      const resize = () => {
        if (!renderer || !labelRenderer) return
        const width = Math.max(1, host.clientWidth)
        const height = Math.max(1, host.clientHeight)
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        renderer.setSize(width, height, false)
        labelRenderer.setSize(width, height)
      }
      resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(host)
      resize()
      controls.saveState()

      const clock = new THREE.Clock()
      const animate = () => {
        frame = requestAnimationFrame(animate)
        if (document.hidden) return
        const elapsed = clock.getElapsedTime()
        controls?.update()
        markers.forEach((marker) => {
          const selected = marker.city === selectedRef.current
          marker.dot.material.color.set(selected ? '#ffe2a0' : '#c7eee1')
          marker.ring.material.color.set(selected ? '#f3ca78' : '#77b9ae')
          marker.ring.material.opacity = selected ? 0.9 : 0.38
          if (selected && !reduceMotion) {
            const pulse = 1 + Math.sin(elapsed * 2.4) * 0.12
            marker.ring.scale.setScalar(pulse)
          } else {
            marker.ring.scale.setScalar(1)
          }
        })
        renderer?.render(scene, camera)
        labelRenderer?.render(scene, camera)
      }
      animate()
      if (renderer) {
        host.dataset.triangles = String(renderer.info.render.triangles)
        host.dataset.drawCalls = String(renderer.info.render.calls)
      }
      setStatus('ready')

      return () => {
        cancelAnimationFrame(frame)
        resizeObserver?.disconnect()
        controls?.dispose()
        controlsRef.current = null
        markersRef.current = []
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.LineSegments) {
            object.geometry.dispose()
            const materials = Array.isArray(object.material) ? object.material : [object.material]
            materials.forEach((material) => material.dispose())
          }
        })
        disposables.forEach((item) => item.dispose())
        renderer?.dispose()
        host.replaceChildren()
      }
    } catch {
      renderer?.dispose()
      labelRenderer?.domElement.remove()
      resizeObserver?.disconnect()
      controls?.dispose()
      controlsRef.current = null
      host.replaceChildren()
      setStatus('fallback')
    }
  }, [places])

  return (
    <div className={`korea-map-3d is-${status}`} data-map-status={status}>
      <MapFallback />
      <div className="korea-map-webgl" ref={hostRef} />
      {status === 'loading' && <span className="map-loading-label">正在准备 3D 海图…</span>}
      <div className="map-3d-toolbar">
        <span><MousePointer2 size={14} />{status === 'fallback' ? '精细平面图 · 城市按钮可点选' : '拖动旋转 · 缩放查看'}</span>
        <button type="button" onClick={() => controlsRef.current?.reset()} disabled={status !== 'ready'}><RotateCcw size={14} />重置视角</button>
      </div>
      <span className="map-terrain-note">真实边界 · 风格化地形</span>
    </div>
  )
}
