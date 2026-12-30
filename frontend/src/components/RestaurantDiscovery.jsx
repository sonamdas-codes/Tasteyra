import { createPortal } from 'react-dom'
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  MapPin,
  Star,
  X,
} from 'lucide-react'

import { apiRequest } from '../lib/api'
import './Lab.css'

const featured = [
  ['Italian', '0% 0%'],
  ['North Indian', '100% 0%'],
  ['Japanese', '0% 100%'],
  ['Desserts', '100% 100%'],
]

export default function RestaurantDiscovery({ searchTarget, motionToggle }) {
  const [first, setFirst] = useState(0)
  const [quickCity, setQuickCity] = useState('')
  const [quickCuisine, setQuickCuisine] = useState('')
  const [options, setOptions] = useState(null)
  const [locationIndex, setLocationIndex] = useState('')
  const [cuisines, setCuisines] = useState([])
  const [budget, setBudget] = useState('1000')
  const [priceRange, setPriceRange] = useState('2')
  const [limit, setLimit] = useState('10')

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    apiRequest('/api/options', {
      signal: controller.signal,
    })
      .then((data) => {
        setOptions(data)

        const index = data.locations.findIndex(
          (item) =>
            item.city === 'New Delhi' &&
            item.country_code === 1
        )

        const initialCity = String(index >= 0 ? index : 0)
        setLocationIndex(initialCity)
        setQuickCity(initialCity)

        setCuisines(
          ['North Indian', 'Chinese'].filter(
            (item) => data.cuisines.includes(item)
          )
        )
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      })

    return () => controller.abort()
  }, [])

  const location =
    locationIndex !== ''
      ? options?.locations[Number(locationIndex)]
      : null

  const findRestaurants = async (choice) => {
    const quick = Boolean(choice)

    setResult(null)
    setError('')

    const selected = quick ? options.locations[Number(quickCity)] : location
    const preferred = quick ? [choice] : cuisines

    if (!selected || !preferred.length) {
      setError('Please select a city and at least one cuisine.')
      return
    }

    if (quick) {
      setLocationIndex(quickCity)
      setQuickCuisine(choice)
      setCuisines(preferred)
      setBudget('')
      setPriceRange('4')
      const panel = document.querySelector('.discovery-results')
      panel.focus({ preventScroll: true })
      panel.scrollIntoView({ block: 'start' })
    }
    setLoading(true)

    const payload = {
      preferred_cuisines: preferred,
      country_code: selected.country_code,
      city: selected.city,
      currency: selected.currency,
      max_price_range: quick ? 4 : Number(priceRange),
      limit: Number(limit),
    }

    if (!quick && budget.trim() !== '') {
      payload.max_cost = Number(budget)
    }

    try {
      const data = await apiRequest('/api/recommend', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section
      className="lab-section discovery-section"
      id="restaurant-discovery"
    >
      {motionToggle}
      {searchTarget && createPortal(
        <form className="quick-search" onSubmit={event => { event.preventDefault(); findRestaurants(quickCuisine) }}>
          <label>
            <MapPin size={19} aria-hidden="true" />
            <select aria-label="City" name="city" value={quickCity}
              onChange={event => setQuickCity(event.target.value)} required disabled={!options || loading}>
              <option value="">Choose city</option>
              {options?.locations.map((item, index) =>
                <option key={index} value={index}>{item.city}</option>
              )}
            </select>
          </label>
          <label>
            <select aria-label="Cuisine" name="cuisine" value={quickCuisine}
              onChange={event => setQuickCuisine(event.target.value)} required disabled={!options || loading}>
              <option value="">Choose cuisine</option>
              {options?.cuisines.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
          <button disabled={!options || loading}>
            {loading ? 'Searching…' : 'Search'} <ArrowRight size={17} />
          </button>
          {!options && error && <small role="alert">Search unavailable. Check the API connection.</small>}
        </form>, searchTarget
      )}
      <div className="lab-heading">
        <p className="eyebrow">Personalized Discovery</p>

        <h2>Find your kind of <em>dining.</em></h2>

        <p>
          Discover restaurants that match your preferences,
          using cuisine similarity and weighted ratings.
        </p>
      </div>

      <div className="cuisine-gallery" id="cuisines">
        <div className="gallery-header">
          <h2>Explore by <em>cuisine.</em></h2>
          <button aria-label="Previous cuisine" onClick={() => setFirst((first + featured.length - 1) % featured.length)}><ArrowLeft size={18} /></button>
          <button aria-label="Next cuisine" onClick={() => setFirst((first + 1) % featured.length)}><ArrowRight size={18} /></button>
        </div>
        <label className="gallery-city">Find restaurants in
         <select id="gallery-city" name="gallery-city"value={quickCity} onChange={event => setQuickCity(event.target.value)} disabled={!options || loading}>
            <option value="">Choose city</option>
            {options?.locations.map((item, index) =>
              <option key={index} value={index}>{item.city}</option>
            )}
          </select>
        </label>
        <div className="plates" aria-live="polite">
          {featured.map((_, i) => {
            const [name, position] = featured[(first + i) % featured.length]
            return (
              <button key={name} onClick={() => findRestaurants(name)}
                disabled={loading || !quickCity || !options?.cuisines.includes(name)}>
                <span key={first} style={{ backgroundPosition: position }} />
                {name} <ArrowRight size={16} />
              </button>
            )
          })}
        </div>
      </div>
      <div className="discovery-layout">
        <form
          className="lab-panel"
          onSubmit={event => { event.preventDefault(); findRestaurants() }}
          onChange={() => setResult(null)}
        >
          <h3>Your preferences</h3>

          <fieldset disabled={loading || !options}>
            <label className="field">
              <span>City</span>

             <select
  id="discovery-city"
  name="discovery-city"
                onChange={(event) => {
                  setLocationIndex(event.target.value)
                  setBudget('')
                }}
                required
              >
                <option value="">Select location</option>

                {options?.locations.map((item, index) => (
                  <option key={index} value={index}>
                    {item.city} · {item.currency}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Preferred cuisines</span>

             <select
             id="discovery-cuisines"
             name="discovery-cuisines"
             value=""
                
                disabled={cuisines.length >= 15}
                onChange={(event) => {
                  const value = event.target.value

                  if (value && !cuisines.includes(value)) {
                    setCuisines([...cuisines, value])
                  }
                }}
              >
                <option value="">Select cuisine</option>

                {options?.cuisines
                  .filter((item) => !cuisines.includes(item))
                  .map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                  
</select>
</label>


            

            <div className="cuisine-chips">
              {cuisines.map((item) => (
                <button
                  type="button"
                  className="cuisine-chip"
                  key={item}
                  onClick={() => {
                    setCuisines(
                      cuisines.filter((cuisine) => cuisine !== item)
                    )
                    setResult(null)
                  }}
                >
                  {item}
                  <X size={13} />
                </button>
              ))}
            </div>

            <label className="field">
              <span>Maximum budget for two</span>

              <input
  id="discovery-budget"
  name="discovery-budget"
                type="number"
                min="0"
                step="any"
                value={budget}
                placeholder="No budget limit"
                onChange={(event) => setBudget(event.target.value)}
              />

              <small>{location?.currency}</small>
            </label>

            <label className="field">
              <span>Maximum price range</span>

              <select
  id="discovery-price-range"
  name="discovery-price-range"
                value={priceRange}
                onChange={(event) =>
                  setPriceRange(event.target.value)
                }
              >
                <option value="1">Budget</option>
                <option value="2">Moderate</option>
                <option value="3">Premium</option>
                <option value="4">All price ranges</option>
              </select>
            </label>

            <label className="field">
              <span>Maximum recommendations</span>

              <select
  id="discovery-max-recommendations"
  name="discovery-max-recommendations"
                value={limit}
                onChange={(event) => setLimit(event.target.value)}
              >
                <option value="5">5 restaurants</option>
                <option value="10">10 restaurants</option>
                <option value="20">20 restaurants</option>
              </select>
            </label>

            <button className="lab-button" type="submit">
              {loading ? 'Finding matches...' : 'Discover Restaurants'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </fieldset>

        </form>

        <div className="lab-panel discovery-results" tabIndex={-1} aria-live="polite">
          <h3>
            {result
              ? `${result.total_matches} Matching Restaurants`
              : 'Recommended for you'}
          </h3>

          {error && <p className="lab-error">{error}</p>}
          {!result && !error && (
            <div className="empty-result">
              <Compass size={45} strokeWidth={1} />
              <h3>
                {loading ? 'Finding restaurants...' : 'Discover your next table'}
              </h3>

              <p>
                Select your preferences to receive
                personalized restaurant recommendations.
              </p>
            </div>
          )}

          {result?.recommendations.length === 0 && (
            <div className="empty-result">
              <h3>No matching restaurants</h3>
              <p>Try increasing your budget or price range.</p>
            </div>
          )}

          <div className="restaurant-list">
            {result?.recommendations.map((restaurant) => (
              <article
                className="restaurant-card"
                key={restaurant.restaurant_id}
              >
                <div className="restaurant-card-header">
                  <div>
                    <h4>{restaurant.restaurant_name}</h4>

                   
                  </div>

                  <div className="restaurant-rating">
                    <Star size={14} />

                    {restaurant.aggregate_rating == null
                      ? 'Unrated'
                      : Number(restaurant.aggregate_rating).toFixed(1)}
                  </div>
                </div>

                <a
  className="restaurant-location restaurant-map-link"
  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${restaurant.restaurant_name}, ${restaurant.locality}, ${restaurant.city}`
  )}`}
  target="_blank"
  rel="noopener noreferrer"
  title="View restaurant on Google Maps"
>
  <MapPin size={13} />
  {restaurant.locality}, {restaurant.city}
</a>
<p className="restaurant-cuisines">
  {Array.isArray(restaurant.cuisines)
    ? restaurant.cuisines.join(', ')
    : restaurant.cuisines}
</p>

                <div className="restaurant-details">
                  <span>
                    {Number(
                      restaurant.average_cost_for_two
                    ).toLocaleString()} {restaurant.currency} for two
                  </span>

                  <span>{restaurant.votes} votes</span>
                </div>

                <div className="match-score">
                  <span>Recommendation score</span>

                  <strong>
                    {Number(
                      restaurant.recommendation_score
                    ).toFixed(3)}
                  </strong>
                </div>

                <div className="contribution-track">
                  <div
                    className="match-bar"
                    style={{
                      width: `${
                        Math.max(
                          0,
                          Math.min(
                            1,
                            restaurant.recommendation_score
                          )
                        ) * 100
                      }%`,
                    }}
                  />
                </div>
              </article>
            ))}
          </div>

          {result && (
            <p className="model-caption">
              Recommendations are based on the supplied dataset.
              Scores indicate ranking relevance, not probabilities.
            </p>
          )}
        </div>
      </div>
    </section>
  )
}