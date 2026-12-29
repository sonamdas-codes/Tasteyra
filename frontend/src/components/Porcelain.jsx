import { useRef, useEffect } from 'react'

function drawPlate(canvas) {
  const ctx = canvas.getContext('2d')
  const turn = Math.PI * 2
  ctx.translate(800, 800)
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 360; i++) {
    ctx.rotate(turn / 360)
    ctx.fillStyle = i % 30 ? '#bacaff55' : '#fff'
    ctx.fillRect(709, 0, i % 30 ? 5 : 22, 2)
  }
  for (const radius of [672, 681, 750]) {
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, turn)
    ctx.strokeStyle = '#c4dcff55'
    ctx.lineWidth = 1.4
    ctx.stroke()
  }
  // Fluted rim and overlapping folds, sampled in polar coordinates.
  for (let j = 0; j < 190; j++) {
    const t = j / 190
    const fold = Math.sin(Math.PI*t)
    ctx.strokeStyle = t < .48 ? '#8ef3dc62' : '#a69bff65'
    ctx.lineWidth = 1.6
    ctx.beginPath()
    for (let i = 0; i <= 1000; i++) {
      const a = i * turn / 1000
      const r = 108 + 535*t + fold*(141*Math.cos(8*a + 9*t) + 45*Math.sin(4*a - 12*t))
      ctx.lineTo(r*Math.cos(a), r*Math.sin(a))
    }
    ctx.closePath()
    ctx.stroke()
  }
  for (let i = 0; i < 36000; i++) {
    const a = Math.random()*turn
    const r = 640 - Math.random()**3 * 440 + Math.random()*22
    ctx.fillStyle = i%3 ? '#adaaff88' : '#dbffffab'
    const size = Math.random()*3
    ctx.fillRect(r*Math.cos(a), r*Math.sin(a), size, size)
  }
}

export default function Porcelain() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    canvas.width = 1600
    drawPlate(canvas)
  }, [])
  function tilt(event) {
    const el = event.currentTarget
    const box = el.getBoundingClientRect()
    const x = (event.clientX - box.left)/box.width - .5
    const y = (event.clientY - box.top)/box.height - .5
    el.style.transform = `perspective(950px) rotateX(${-18*y}deg) rotateY(${18*x}deg)`
  }
  return <div className="porcelain" aria-hidden="true" onPointerMove={tilt}
    onPointerLeave={event => event.currentTarget.style.transform = ''}>
    <canvas ref={ref} width="1600" height="1600" />
    <span>TT</span>
  </div>
}
