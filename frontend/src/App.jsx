import useScrollReveals from './useScrollReveals'
import DiningAtlas from './components/DiningAtlas'
import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import { animate, motion, useInView, useReducedMotion } from 'framer-motion'
import RatingLab from './components/RatingLab'
import RestaurantDiscovery from './components/RestaurantDiscovery'
import CuisineLab from './components/CuisineLab'
import {
  ArrowDown,
  ArrowUpRight,
  MapPin, Menu, X, Pause, Play,
} from 'lucide-react'


import { apiRequest, API_URL } from './lib/api'
import './App.css'
const LocationAnalytics = lazy(() => import('./components/LocationAnalytics'))
const ModelInsights = lazy(() => import('./components/ModelInsights'))

const tools = [
  ['Restaurant Discovery', 'Personalized restaurant discovery based on your cuisine, city and budget.', '/supper/1414235077428-338989a2e8c0.webp', '#restaurant-discovery'],
  ['Rating Intelligence', 'Predict restaurant ratings and understand the factors behind each prediction.', '/supper/1546833999-b9f581a1996d.webp', '#rating-lab'],
  ['Cuisine Classification', 'Identify possible cuisine categories with multi-label machine learning.', '/supper/1551024506-0bccd828d307.webp', '#cuisine-lab'],
  ['Location Analytics', 'Explore geographic hotspots, restaurant density and city-level insights.', '/supper/1473093295043-cdd812d0e601.webp', '#location-analytics'],
  ['Model Insights', 'Compare prediction errors, cuisine scores and the features that influence ratings.', '/dining.webp', '#model-insights'],
  ['Technology', 'Explore the tools behind Tasteyra and open the interactive API documentation.', '/supper/hero.webp', '#technology'],
]
function DeferredSection({ children, targetId }) {
  const ref = useRef(null)
  const visible = useInView(ref, {
    once: true,
    margin: '300px',
  })

  const [requested, setRequested] = useState(
    () => window.location.hash === `#${targetId}`
  )

  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === `#${targetId}`) {
        setRequested(true)
      }
    }

    window.addEventListener('hashchange', checkHash)
    return () =>
      window.removeEventListener('hashchange', checkHash)
  }, [targetId])

  return (
    <div ref={ref}>
      {visible || requested ? children : (
        <div
          id={targetId}
          style={{ minHeight: '300px' }}
        />
      )}
    </div>
  )
}

function Collection() {
  const reduced = useReducedMotion()
  return (
    <section className="workspace-section" id="workspace">
      <p className="eyebrow">The collection</p>
      <h2>More ways to <em>explore.</em></h2>
      <div className="tool-grid">
        {tools.map(([title, description, image, href], index) => (
          <motion.a className="tool-card" href={href} key={href}
            initial={reduced ? false : {opacity: 0, y: 25}}
            whileInView={{opacity: 1, y: 0}} viewport={{once: false}}
            transition={{duration: reduced ? 0 : .6, delay: reduced ? 0 : (index % 3) * .09}}>
            <div className="dish"><img src={image} loading="lazy" alt="" /></div>
            <h3>{title}</h3>
            <p>{description}</p>
            <span className="tool-link">Explore {title} <ArrowUpRight size={16} /></span>
          </motion.a>
        ))}
      </div>
    </section>
  )
}

function StatValue({ value }) {
  const ref = useRef(null)
  const visible = useInView(ref, { once: true })
  const reduced = useReducedMotion()

  useEffect(() => {
    if (value == null || reduced || !visible) return
    const node = ref.current
    const formatter = new Intl.NumberFormat()
    const counter = animate(0, value, {
      duration: 1.25,
      ease: [0.16, 0.8, 0.25, 1],
      onUpdate: number => { node.textContent = formatter.format(Math.round(number)) },
    })
    return () => counter.stop()
  }, [visible, reduced, value])

  return (
    <strong>
      <span className="sr-only">{value?.toLocaleString() ?? '—'}</span>
      <span aria-hidden="true" ref={ref}>{value == null ? '—' : reduced ? value.toLocaleString() : 0}</span>
    </strong>
  )
}

export default function App() {
  const page = useRef(null)
  useScrollReveals(page)
  const [searchTarget, setSearchTarget] = useState(null)
  const top = useRef(null)
  const atTop = useInView(top, { initial: true })
  const [paused, setPaused] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [health, setHealth] = useState(null)


  useEffect(() => {

    const controller = new AbortController()

    apiRequest('/api/health', {
      signal: controller.signal,
    })
      .then(setHealth)
      .catch(error => {
        if (error.name !== 'AbortError') setHealth(null)
      })

    return () => controller.abort()
  }, [])

  const motionToggle = (
    <button className="motion-toggle" type="button"
      aria-label={paused ? 'Play background animation' : 'Pause background animation'}
      onClick={() => setPaused(value => !value)}>
      {paused ? <Play size={15} /> : <Pause size={15} />}
    </button>
  )

  return (
    <main ref={page} data-paused={paused}>
      <div ref={top} className="page-start" />
      <header className={atTop && !menuOpen ? "navbar overlay" : "navbar"}>
        <a className="brand" href="#">
          <img src="/tasteyra-pin.svg" width="30" height="39" alt="" />
          Tasteyra
        </a>

        <button className="menu-toggle" aria-expanded={menuOpen} aria-controls="navigation"
          aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav id="navigation" className={menuOpen ? 'open' : ''} onClick={() => setMenuOpen(false)}>
          <a href="#workspace">Explore</a>
          <a href="#restaurant-discovery">Discover</a>
          <a href="#rating-lab">Predict Rating</a>
          <a href="#cuisine-lab">Cuisine AI</a>
          <a href="#location-analytics">Analytics</a>
          <a href="#model-insights">Model Insights</a>
          <a href="#technology">Technology</a>
        </nav>
        <a className="map-link" href="#restaurant-map" onClick={() => setMenuOpen(false)}>
          <MapPin size={15} aria-hidden="true" /> Explore Maps
        </a>
      </header>
      <section className="hero" id="overview">
        {motionToggle}
        <div className="hero-content">
          <p className="kicker">Restaurant discovery</p>
          <h1 aria-label="Tasteyra">
            {Array.from('Tasteyra', (letter, index) => (
              <span key={index} aria-hidden="true" style={{ '--order': index }}>{letter}</span>
            ))}
          </h1>
          <p className="signature">A new era of taste.</p>
        </div>
        <div className="hero-bottom">
          <span>Find your table</span>
          <div ref={setSearchTarget} />
          <a href="#workspace">Explore tools <ArrowDown size={16} /></a>
        </div>
      </section>
      <Collection />
      <section className="stats-strip">
        {[
          ['Restaurants', health?.total_restaurants],
          ['Cities', health?.total_cities],
          ['Hotspots', health?.total_hotspots],
        ].map(([label, value]) => (
          <div className="stat" key={label}>
            <StatValue value={value} />
            <span>{label}</span>
          </div>
        ))}
      </section>

      <RestaurantDiscovery searchTarget={searchTarget} motionToggle={motionToggle} />
      <RatingLab />
      <CuisineLab motionToggle={motionToggle} />
      <section className="technology">
        <div>
          <p className="eyebrow">Location spotlight</p>
          <h2>Dining across the world.</h2>
<p>Each dot marks a restaurant in the dataset. Choose a country and city to explore its restaurant locations.</p>
          <a href="#location-analytics" className="outline-button">Explore all cities <ArrowDown size={16} /></a>
        </div>
        <DiningAtlas />
      </section>
      <DeferredSection targetId="location-analytics">
  <Suspense fallback={<div>Loading location analytics...</div>}>
    <LocationAnalytics />
  </Suspense>
</DeferredSection>

<DeferredSection targetId="model-insights">
  <Suspense fallback={<div>Loading model insights...</div>}>
    <ModelInsights />
  </Suspense>
</DeferredSection>

      <section className="technology" id="technology">
        <div>
         <p className="eyebrow">Technology & Architecture</p>

<h2>Intelligence behind Tasteyra.</h2>

<p>
  A machine learning-powered platform combining
  predictive analytics, personalized restaurant
  recommendations, cuisine classification and
  geospatial intelligence.
</p>
          <a
            className="outline-button"
            href={`${API_URL}/docs`}
            target="_blank"
            rel="noreferrer"
          >
            Explore the API
            <ArrowUpRight size={17} />
          </a>
        </div>

        <dl className="stack">
          <dt>Interface</dt><dd>React · Leaflet · Recharts</dd>
          <dt>API</dt><dd>FastAPI · Python</dd>
          <dt>Rating prediction</dt><dd>Random forest</dd>
          <dt>Cuisine labels</dt><dd>Logistic regression</dd>
        </dl>
      </section>

      <footer>
        <a href="#" className="brand">
          <img src="/tasteyra-pin.svg" width="30" height="39" alt="" />
          Tasteyra
        </a>

        <span>
          Designed & developed by Sonam Das
        </span>

        <a href="#">Back to top ↑</a>
      </footer>
    </main>
  )
}