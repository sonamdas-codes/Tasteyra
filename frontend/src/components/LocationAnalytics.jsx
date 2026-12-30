import { useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from 'react-leaflet'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

import { MapPin } from 'lucide-react'
import { apiRequest } from '../lib/api'

import 'leaflet/dist/leaflet.css'
import './Lab.css'

function FitMap({ locations }) {
  const map = useMap()

  useEffect(() => {
    if (locations.length === 0) return

    const bounds = locations.map((item) => [
      item.latitude,
      item.longitude,
    ])

    if (bounds.length === 1) {
      map.setView(bounds[0], 14)
    } else {
      map.fitBounds(bounds, {
        padding: [30, 30],
        maxZoom: 15,
      })
    }
  }, [locations, map])

  return null
}

const formatNumber = (value, digits = 0) =>
  value == null
    ? '—'
    : Number(value).toLocaleString(undefined, {
        maximumFractionDigits: digits,
      })

export default function LocationAnalytics() {
  const reduced = useReducedMotion()
  const [analytics, setAnalytics] = useState(null)
  const [selectedIndex, setSelectedIndex] = useState('')
  const [locations, setLocations] = useState([])
  const [totalLocations, setTotalLocations] = useState(0)
  const [limit, setLimit] = useState('1500')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mapError, setMapError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    apiRequest('/api/analytics', {
      signal: controller.signal,
    })
      .then((data) => {
        setAnalytics(data)

        const index = data.cities.findIndex(
          (item) =>
            item.city === 'New Delhi' &&
            item.country_code === 1
        )

        setSelectedIndex(String(index >= 0 ? index : 0))
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      })

    return () => controller.abort()
  }, [])

  const selectedCity =
    selectedIndex !== ''
      ? analytics?.cities[Number(selectedIndex)]
      : null

  useEffect(() => {
    if (!selectedCity) return

    const controller = new AbortController()


    const params = new URLSearchParams({
      city: selectedCity.city,
      country_code: String(selectedCity.country_code),
      limit,
    })

    apiRequest(`/api/analytics/locations?${params}`, {
      signal: controller.signal,
    })
      .then((data) => {
        const validLocations = data.locations.filter(
          (item) =>
            Number.isFinite(item.latitude) &&
            Number.isFinite(item.longitude) &&
            Math.abs(item.latitude) <= 90 &&
            Math.abs(item.longitude) <= 180 &&
            !(item.latitude === 0 && item.longitude === 0)
        )

        setLocations(validLocations)
        setTotalLocations(data.total)
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setMapError(err.message)
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [selectedCity, limit])

  const topCities = [...(analytics?.cities || [])]
    .sort((a, b) => b.restaurant_count - a.restaurant_count)
    .slice(0, 10)

  return (
    <section
      className="lab-section analytics-section"
      id="location-analytics"
    >
      <div className="lab-heading">
        <p className="eyebrow">Geospatial Intelligence</p>

        <h2>Every city tells <em>a different story.</em></h2>

        <p>
          Explore restaurant density, geographical clusters
          and dining patterns across the dataset.
        </p>
      </div>

      {error && <p id="restaurant-map" className="lab-error">{error}</p>}

      {!analytics && !error && (
        <p id="restaurant-map" className="model-caption">Loading city analytics...</p>
      )}

      {analytics && (
        <>
          <div className="analytics-metrics">
            {[
              ['Restaurants', analytics.overview.restaurants],
              ['Cities', analytics.overview.cities],
              ['Countries', analytics.overview.countries],
              ['Average rating', analytics.overview.average_rating],
              ['Hotspots', analytics.overview.hotspots],
            ].map(([label, value]) => (
              <div className="analytics-metric" key={label}>
                <span>{label}</span>

                <strong>
                  {formatNumber(
                    value,
                    label === 'Average rating' ? 2 : 0
                  )}
                </strong>
              </div>
            ))}
          </div>

          <div id="restaurant-map" className="lab-panel map-panel">
            <div className="map-header">
              <div>
                <h3>Restaurant distribution map</h3>
                <p className="model-caption">
                  Historical dataset locations · DBSCAN clustering
                </p>
              </div>

              <div className="map-filters">
                <select
  id="analytics-city"
  name="analytics-city"
  aria-label="Select city"
  value={selectedIndex}
                  onChange={(event) => {
  setLocations([])
  setTotalLocations(0)
  setMapError('')
  setLoading(true)
  setSelectedIndex(event.target.value)
}}
                >
                  {analytics.cities.map((item, index) => (
                    <option value={index} key={index}>
                      {item.city} · Country {item.country_code}
                    </option>
                  ))}
                </select>

                <select
  id="analytics-map-limit"
  name="analytics-map-limit"
  aria-label="Maximum map points"
  value={limit}
                  onChange={(event) => {
  setLocations([])
  setTotalLocations(0)
  setMapError('')
  setLoading(true)
  setLimit(event.target.value)
}}
                >
                  <option value="1500">Up to 1,500 points</option>
                  <option value="5000">Up to 5,000 points</option>
                  <option value="10000">Up to 10,000 points</option>
                </select>
              </div>
            </div>

            <div className="restaurant-map">
              <MapContainer
                center={[20.59, 78.96]}
                zoom={4}
                preferCanvas
                scrollWheelZoom={false}
                style={{
                  height: '100%',
                  width: '100%',
                }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />

                <FitMap locations={locations} />

                {locations.map((item, index) => {
                  const isClustered =
                    item.cluster_id != null &&
                    Number(item.cluster_id) >= 0

                  return (
                    <CircleMarker
                      key={`${index}-${item.restaurant_name}`}
                      center={[
                        item.latitude,
                        item.longitude,
                      ]}
                      radius={5}
                      pathOptions={{
                        color: isClustered ? '#334c66' : '#777777',
                        fillColor: isClustered
                          ? '#7894b2'
                          : '#a4a4a4',
                        weight: 1,
                        fillOpacity: 0.8,
                      }}
                    >
                      <Popup>
                        <strong>{item.restaurant_name}</strong>

                        <p>{item.city}</p>

                        <p>
                          Rating:{' '}
                          {item.aggregate_rating == null
                            ? 'Unrated'
                            : formatNumber(item.aggregate_rating, 1)}
                        </p>

                        <p>
                          Cluster:{' '}
                          {isClustered
                            ? item.cluster_id
                            : 'Outside identified clusters'}
                        </p>
                      </Popup>
                    </CircleMarker>
                  )
                })}
              </MapContainer>
            </div>

            <div className="map-legend">
              <span>
                <i className="legend-dot clustered" />
                Clustered restaurants
              </span>

              <span>
                <i className="legend-dot unclustered" />
                Other restaurants
              </span>

              <span>
                {loading
                  ? 'Loading locations...'
                  : `${formatNumber(locations.length)} points displayed`}
              </span>

              {!loading && totalLocations > locations.length && (
                <span>
                  {formatNumber(totalLocations)} matching locations
                </span>
              )}
            </div>

            {mapError && <p className="lab-error">{mapError}</p>}

            {!loading && !mapError && locations.length === 0 && (
              <p className="model-caption">
                No valid coordinates found for this city.
              </p>
            )}
          </div>

          {selectedCity && (
            <div className="lab-panel city-profile">
              <h3>
                <MapPin size={20} />
                {selectedCity.city} — City Profile
              </h3>

              <div className="city-profile-grid">
                {[
                  [
                    'Restaurants',
                    formatNumber(selectedCity.restaurant_count),
                  ],
                  [
                    'Average rating',
                    formatNumber(selectedCity.average_rating, 2),
                  ],
                  [
                    'Online delivery',
                    selectedCity.online_delivery_rate == null
                      ? '—'
                      : `${formatNumber(
                          selectedCity.online_delivery_rate, 1
                        )}%`,
                  ],
                  [
                    'Popular cuisine',
                    selectedCity.most_common_cuisine || '—',
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="lab-grid analytics-charts">
            <div className="lab-panel">
              <h3>Top cities by restaurant count</h3>

              <ResponsiveContainer width="100%" height={350}>
                <BarChart
                  data={topCities}
                  layout="vertical"
                  margin={{
                    left: 12,
                    right: 14,
                  }}
                >
                  <CartesianGrid
                    stroke="#283647"
                    horizontal={false}
                  />

                  <XAxis type="number" stroke="#9ca9b8" />

                  <YAxis
                    type="category"
                    dataKey="city"
                    width={100}
                    stroke="#9ca9b8"
                    tick={{ fontSize: 11 }}
                  />

                  <Tooltip
                    contentStyle={{
                      background: '#151e29',
                      border: '1px solid #344558',
                      borderRadius: 8,
                    }}
                    labelStyle={{ color: '#e3edf5' }}
                    itemStyle={{ color: '#b8cfe5' }}
                  />

                  <Bar
                    isAnimationActive={!reduced}
                    dataKey="restaurant_count"
                    name="Restaurants"
                    fill="#7894b2"
                    radius={[0, 5, 5, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="lab-panel">
              <h3>Average ratings in those cities</h3>

              <ResponsiveContainer width="100%" height={350}>
                <BarChart
                  data={topCities}
                  layout="vertical"
                  margin={{
                    left: 12,
                    right: 14,
                  }}
                >
                  <CartesianGrid
                    stroke="#283647"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    domain={[0, 5]}
                    stroke="#9ca9b8"
                  />

                  <YAxis
                    dataKey="city"
                    type="category"
                    width={100}
                    stroke="#9ca9b8"
                    tick={{ fontSize: 11 }}
                  />

                  <Tooltip
                    contentStyle={{
                      background: '#151e29',
                      border: '1px solid #344558',
                      borderRadius: 8,
                    }}
                    labelStyle={{ color: '#e3edf5' }}
                    itemStyle={{ color: '#b8cfe5' }}
                  />

                  <Bar
                    isAnimationActive={!reduced}
                    dataKey="average_rating"
                    name="Average rating"
                    fill="#a8c7e2"
                    radius={[0, 5, 5, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <p className="model-caption">
            These analytics reflect the supplied dataset, not
            real-time restaurant activity. Geographic clusters
            represent restaurant concentration, not customer demand.
          </p>
        </>
      )}
    </section>
  )
}