import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function ParticleHero() {
  const containerRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    const scene = new THREE.Scene()

    const camera = new THREE.PerspectiveCamera(
      42, 1, 0.1, 100
    )

    camera.position.z = 8

    let renderer

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
      })
    } catch {
      return
    }

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.75)
    )

    container.appendChild(renderer.domElement)

    const count = 18000
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)

    const dark = new THREE.Color('#334c66')
    const light = new THREE.Color('#d5e5f4')

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = 0.15 + Math.sqrt(Math.random()) * 2.4

      const wave =
        Math.sin(radius * 5 + angle * 3) * 0.18

      positions[i * 3] = Math.cos(angle) * radius

      positions[i * 3 + 1] =
        Math.sin(angle) * radius

      positions[i * 3 + 2] =
        wave + Math.pow(radius / 2.55, 4) * 0.6

      const color = dark.clone().lerp(
        light,
        Math.random()
      )

      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }

    const geometry = new THREE.BufferGeometry()

    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3)
    )

    geometry.setAttribute(
      'color',
      new THREE.BufferAttribute(colors, 3)
    )

    const material = new THREE.PointsMaterial({
      size: 0.019,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const particles = new THREE.Points(
      geometry,
      material
    )

    particles.rotation.x = 0.65
    particles.rotation.y = -0.25

    scene.add(particles)

    const resize = () => {
      const width = container.clientWidth
      const height = container.clientHeight

      if (!width || !height) return

      camera.aspect = width / height
      camera.updateProjectionMatrix()

      renderer.setSize(width, height)
      renderer.render(scene, camera)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(container)

    resize()

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    let frame
    let pointerX = 0
    let pointerY = 0

    const onPointerMove = (event) => {
      pointerX =
        (event.clientX / window.innerWidth - 0.5) * 0.4

      pointerY =
        (event.clientY / window.innerHeight - 0.5) * 0.4
    }

    const animate = (time) => {
      particles.rotation.z = time * 0.00009

      particles.rotation.y +=
        (-0.25 + pointerX - particles.rotation.y) * 0.025

      particles.rotation.x +=
        (0.65 + pointerY - particles.rotation.x) * 0.025

      renderer.render(scene, camera)

      frame = requestAnimationFrame(animate)
    }

    let isVisible = false

const syncAnimation = () => {
  if (!reducedMotion && isVisible && !document.hidden) {
    if (frame == null) {
      frame = requestAnimationFrame(animate)
    }
  } else {
    cancelAnimationFrame(frame)
    frame = undefined
  }
}

const visibilityObserver = new IntersectionObserver(
  ([entry]) => {
    isVisible = entry.isIntersecting
    syncAnimation()
  }
)

visibilityObserver.observe(container)

document.addEventListener('visibilitychange', syncAnimation)

if (!reducedMotion) {
  window.addEventListener('pointermove', onPointerMove)
}

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      visibilityObserver.disconnect()

document.removeEventListener(
  'visibilitychange',
  syncAnimation
)

      window.removeEventListener(
        'pointermove',
        onPointerMove
      )

      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="particle-canvas"
      aria-hidden="true"
    />
  )
}