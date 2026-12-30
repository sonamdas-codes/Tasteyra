import { useEffect, useRef, useState } from 'react'
import { apiRequest } from '../lib/api'

const countryNames = {
  1: 'India',
  14: 'Australia',
  30: 'Brazil',
  37: 'Canada',
  94: 'Indonesia',
  148: 'New Zealand',
  162: 'Philippines',
  166: 'Qatar',
  184: 'Singapore',
  189: 'South Africa',
  191: 'Sri Lanka',
  208: 'Turkey',
  214: 'United Arab Emirates',
  215: 'United Kingdom',
  216: 'United States',
}

export default function DiningAtlas() {
  const canvas = useRef(null)
  const points = useRef([])

  const [options, setOptions] = useState([])
  const [country, setCountry] = useState('1')
  const [city, setCity] = useState('All')
  const [places, setPlaces] = useState(null)
  const [error, setError] = useState('')
  const [hovered, setHovered] = useState(null)
  const [selected, setSelected] = useState(null)
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    const controller = new AbortController()

    apiRequest('/api/options', {
      signal: controller.signal,
    })
      .then(data => {
        if (!controller.signal.aborted)
          setOptions(data.locations || [])
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError('Unable to load location options.')
      })

    return () => controller.abort()
  }, [])

  const countries = [...new Set(
    options.map(item => String(item.country_code))
  )].sort((a, b) =>
    (countryNames[a] || a).localeCompare(
      countryNames[b] || b
    )
  )

  const cities = [...new Set(
    options
      .filter(item => String(item.country_code) === country)
      .map(item => item.city)
  )].sort()

  useEffect(() => {
    const controller = new AbortController()

    const params = new URLSearchParams({
      country_code: country,
    })

    if (city !== 'All') {
      params.set('city', city)
    }

    apiRequest(`/api/analytics/locations?${params}`, {
      signal: controller.signal,
    })
      .then(({ locations }) => {
        if (controller.signal.aborted) return

        setPlaces((locations || []).filter(p =>
          p.latitude != null &&
          p.longitude != null &&
          Number.isFinite(Number(p.latitude)) &&
          Number.isFinite(Number(p.longitude)) &&
          Math.abs(Number(p.latitude)) <= 90 &&
          Math.abs(Number(p.longitude)) <= 180 &&
          !(Number(p.latitude) === 0 &&
            Number(p.longitude) === 0)
        ))
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setPlaces([])
          setError('Unable to load restaurant locations.')
        }
      })

    return () => controller.abort()
  }, [country, city])

  useEffect(() => {
    if (!canvas.current) return

    const ctx = canvas.current.getContext('2d')

    ctx.setTransform(2, 0, 0, 2, 0, 0)
    ctx.clearRect(0, 0, 600, 420)

    points.current = []

    if (!places?.length) return

    const latitudes = places.map(p => Number(p.latitude))
    const longitudes = places.map(p => Number(p.longitude))

    const minLat = Math.min(...latitudes)
    const maxLat = Math.max(...latitudes)
    const minLng = Math.min(...longitudes)
    const maxLng = Math.max(...longitudes)

    const centerLat = (minLat + maxLat) / 2
    const centerLng = (minLng + maxLng) / 2

    const correction = Math.max(
      0.1,
      Math.cos(centerLat * Math.PI / 180)
    )

    const scale = Math.min(
      540 / Math.max((maxLng - minLng) * correction, 0.001),
      360 / Math.max(maxLat - minLat, 0.001)
    ) * zoom

    for (const place of places) {
      const x = 300 +
        (Number(place.longitude) - centerLng) *
        correction * scale

      const y = 210 -
        (Number(place.latitude) - centerLat) * scale

      if (x < 0 || x > 600 || y < 0 || y > 420)
        continue

      points.current.push({ x, y, place })

      const active = selected === place

      ctx.fillStyle = active
        ? '#fff0c2'
        : '#e8c987bb'

      ctx.beginPath()
      ctx.arc(x, y, active ? 5 : 1.8, 0, Math.PI * 2)
      ctx.fill()

      if (active) {
        ctx.strokeStyle = '#e8c987'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(x, y, 9, 0, Math.PI * 2)
        ctx.stroke()
      }
    }
  }, [places, zoom, selected])

  function findPoint(event) {
    const rect = canvas.current.getBoundingClientRect()

    const x = (event.clientX - rect.left) * 600 / rect.width
    const y = (event.clientY - rect.top) * 420 / rect.height

    let nearest = null
    let distance = 9

    for (const point of points.current) {
      const d = Math.hypot(point.x - x, point.y - y)

      if (d < distance) {
        distance = d
        nearest = point
      }
    }

    return nearest
  }

  function handleHover(event) {
    const point = findPoint(event)

    setHovered(point?.place || null)

    canvas.current.style.cursor = point
      ? 'pointer'
      : 'default'
  }

  function handleClick(event) {
    const point = findPoint(event)

    setSelected(point?.place || null)
  }

  function resetInteraction() {
    setSelected(null)
    setHovered(null)
    setZoom(1)
  }

  const selectStyle = {
    background: '#171510',
    color: '#e8c987',
    border: '1px solid #776443',
    borderRadius: '5px',
    padding: '12px',
    flex: '1 1 140px',
    minWidth: 0,
    cursor: 'pointer',
    fontSize: '13px',
  }

  const controlStyle = {
    background: '#171510',
    color: '#e8c987',
    border: '1px solid #776443',
    borderRadius: '5px',
    padding: '8px 13px',
    cursor: 'pointer',
    fontSize: '14px',
  }

  return (
    <figure className="atlas">
      <figcaption>
        FIG. 01 / {city === 'All'
          ? countryNames[country] || country
          : city}

        <span aria-live="polite">
          {error
            ? 'Unavailable'
            : places === null
              ? 'Loading...'
              : `${places.length.toLocaleString()} locations`}
        </span>
      </figcaption>

      <div
        className={places?.length ? 'plot mapped' : 'plot'}
        style={{ position: 'relative' }}
      >
        <canvas
          ref={canvas}
          width="1200"
          height="840"
          role="img"
          aria-label="Interactive restaurant distribution"
          onMouseMove={handleHover}
          onMouseLeave={() => setHovered(null)}
          onClick={handleClick}
        />

        <div style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          display: 'flex',
          gap: '6px',
          zIndex: 5,
        }}>
          <button
            type="button"
            aria-label="Zoom in"
            style={controlStyle}
            onClick={() => {
              setHovered(null)
              setZoom(z => Math.min(z * 1.3, 8))
            }}
          >
            +
          </button>

          <button
            type="button"
            aria-label="Zoom out"
            style={controlStyle}
            onClick={() => {
              setHovered(null)
              setZoom(z => Math.max(z / 1.3, 1))
            }}
          >
            −
          </button>

          <button
            type="button"
            style={controlStyle}
            onClick={resetInteraction}
          >
            Reset
          </button>
        </div>

        {hovered && !selected && (
          <div style={{
            position: 'absolute',
            bottom: '12px',
            left: '12px',
            background: '#211d16',
            border: '1px solid #776443',
            color: '#e8c987',
            padding: '10px 14px',
            borderRadius: '5px',
            fontSize: '13px',
            pointerEvents: 'none',
            zIndex: 6,
          }}>
            {hovered.restaurant_name}
          </div>
        )}

        {selected && (
          <div style={{
            position: 'absolute',
            bottom: '14px',
            left: '14px',
            right: '14px',
            background: '#211d16',
            border: '1px solid #776443',
            borderRadius: '8px',
            padding: '18px',
            boxShadow: '0 10px 30px #0008',
            zIndex: 10,
          }}>
            <button
              type="button"
              aria-label="Close restaurant details"
              onClick={() => setSelected(null)}
              style={{
                ...controlStyle,
                position: 'absolute',
                top: '10px',
                right: '10px',
              }}
            >
              ×
            </button>

            <p style={{
              color: '#e8c987',
              fontSize: '10px',
              letterSpacing: '2px',
              marginBottom: '8px',
            }}>
              RESTAURANT SPOTLIGHT
            </p>

            <h3 style={{
              color: '#f5efe3',
              fontSize: '19px',
              margin: '0 30px 8px 0',
            }}>
              {selected.restaurant_name}
            </h3>

            <p style={{
              color: '#b5afa4',
              fontSize: '13px',
              marginBottom: '8px',
            }}>
              {selected.city}, {countryNames[country] || country}
            </p>

            <p style={{
              color: '#e8c987',
              fontSize: '14px',
              marginBottom: '8px',
            }}>
              ★ {Number(selected.aggregate_rating) > 0
                ? Number(selected.aggregate_rating).toFixed(1)
                : 'Unrated'}
            </p>

            <p style={{
              color: '#b5afa4',
              fontSize: '12px',
              marginBottom: '14px',
            }}>
              {selected.location_type || 'Restaurant location'}
            </p>

            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                `${selected.latitude},${selected.longitude}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                background: '#e8c987',
                color: '#171510',
                padding: '10px 16px',
                borderRadius: '5px',
                textDecoration: 'none',
                fontSize: '12px',
                fontWeight: '600',
              }}
            >
              View on Google Maps ↗
            </a>
          </div>
        )}
      </div>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        marginTop: '20px',
      }}>
        <select
  id="atlas-country"
  name="atlas-country"
  aria-label="Select country"
  style={selectStyle}
  value={country}
          onChange={e => {
            resetInteraction()
            setPlaces(null)
            setError('')
            setCountry(e.target.value)
            setCity('All')
          }}
        >
          {(countries.length ? countries : ['1']).map(code => (
            <option key={code} value={code}>
              {countryNames[code] || `Country ${code}`}
            </option>
          ))}
        </select>

        <select
        id="atlas-city"
name="atlas-city"
          aria-label="Select city"
          style={selectStyle}
          value={city}
          onChange={e => {
            resetInteraction()
            setPlaces(null)
            setError('')
            setCity(e.target.value)
          }}
        >
          <option value="All">All cities</option>

          {cities.map(name => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <p style={{
        color: '#a9a398',
        fontSize: '12px',
        marginTop: '14px',
      }}>
        {error || (
          places?.length === 0
            ? 'No valid restaurant coordinates found.'
            : 'Hover to discover. Click any point to explore its restaurant.'
        )}
      </p>
    </figure>
  )
}