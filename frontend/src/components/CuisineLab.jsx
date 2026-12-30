import { useEffect, useState } from 'react'
import { ArrowRight, Utensils } from 'lucide-react'
import { apiRequest } from '../lib/api'
import './Lab.css'

export default function CuisineLab({ motionToggle }) {
  const [options, setOptions] = useState(null)
  const [locationIndex, setLocationIndex] = useState('')

  const [name, setName] = useState('Royal Punjabi Kitchen')
  const [cost, setCost] = useState('1000')
  const [priceRange, setPriceRange] = useState('2')
  const [booking, setBooking] = useState('Yes')
  const [delivery, setDelivery] = useState('Yes')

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

        setLocationIndex(String(index >= 0 ? index : 0))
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

  const classifyCuisine = async (event) => {
    event.preventDefault()

    setError('')
    setResult(null)

    if (!name.trim() || !location) {
      setError('Please enter a restaurant name and location.')
      return
    }

    setLoading(true)

    const payload = {
      restaurant_name: name.trim(),
      country_code: location.country_code,
      city: location.city,
      currency: location.currency,
      average_cost_for_two: Number(cost),
      price_range: Number(priceRange),
      has_table_booking: booking,
      has_online_delivery: delivery,
    }

    try {
      const data = await apiRequest('/api/classify-cuisine', {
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
    <section className="lab-section cuisine-section" id="cuisine-lab">
      {motionToggle}
      <div className="lab-heading">
        <p className="eyebrow">Classification Intelligence</p>

        <h2>Discover the flavour behind <em>the name.</em></h2>

        <p>
          Identify possible restaurant cuisine categories
          using multi-label machine learning.
        </p>
      </div>

      <div className="lab-grid">
        <form
          className="lab-panel"
          onSubmit={classifyCuisine}
          onChange={() => setResult(null)}
        >
          <h3>Restaurant details</h3>

          <fieldset disabled={loading || !options}>
            <label className="field">
              <span>Restaurant name</span>

              <input
              id="cuisine-restaurant-name"
name="restaurant_name"
                type="text"
                value={name}
                placeholder="Enter restaurant name"
                onChange={(event) => setName(event.target.value)}
                required
              />
            </label>

            <label className="field">
              <span>Restaurant location</span>

              <select
              id="cuisine-restaurant-location"
name="restaurant_location"
                value={locationIndex}
                onChange={(event) => {
                  setLocationIndex(event.target.value)
                  setCost('')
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

            <div className="field-grid">
              <label className="field">
                <span>Average cost for two</span>

                <input
                id="cuisine-average-cost"
name="average_cost"
                  type="number"
                  min="0"
                  step="any"
                  value={cost}
                  onChange={(event) =>
                    setCost(event.target.value)
                  }
                  required
                />

                <small>{location?.currency}</small>
              </label>

              <label className="field">
                <span>Price range</span>

                <select
                id="cuisine-price-range"
name="price_range"
                  value={priceRange}
                  onChange={(event) =>
                    setPriceRange(event.target.value)
                  }
                >
                  <option value="1">Budget</option>
                  <option value="2">Moderate</option>
                  <option value="3">Premium</option>
                  <option value="4">Luxury</option>
                </select>
              </label>
            </div>

            <div className="field-grid">
              <label className="field">
                <span>Table booking</span>

                <select
                id="cuisine-table-booking"
name="table_booking"
                  value={booking}
                  onChange={(event) =>
                    setBooking(event.target.value)
                  }
                >
                  <option>Yes</option>
                  <option>No</option>
                </select>
              </label>

              <label className="field">
                <span>Online delivery</span>

                <select
                id="cuisine-online-delivery"
name="online_delivery"
                  value={delivery}
                  onChange={(event) =>
                    setDelivery(event.target.value)
                  }
                >
                  <option>Yes</option>
                  <option>No</option>
                </select>
              </label>
            </div>

            <button className="lab-button" type="submit">
              {loading ? 'Classifying cuisines...' : 'Classify Cuisine'}

              {!loading && <ArrowRight size={18} />}
            </button>
          </fieldset>

          {error && <p className="lab-error">{error}</p>}
        </form>

        <div className="lab-panel" aria-live="polite">
          <h3>Classification results</h3>

          {!result && (
            <div className="empty-result">
              <Utensils size={45} strokeWidth={1} />

              <h3>
                {loading
                  ? 'Analyzing restaurant...'
                  : 'Ready to classify'}
              </h3>

              <p>
                Enter restaurant details to uncover
                potential cuisine categories.
              </p>
            </div>
          )}

          {result && (
            <>
              <p className="model-caption">Predicted cuisines</p>

              <div className="prediction-tags">
                {result.predicted_cuisines.map((cuisine) => (
                  <span className="prediction-tag" key={cuisine}>
                    <Utensils size={16} />
                    {cuisine}
                  </span>
                ))}

                {result.predicted_cuisines.length === 0 && (
                  <p className="model-caption">
                    No cuisine score met the classification threshold.
                  </p>
                )}
              </div>

              <div className="explanation">
                <h4>Cuisine model scores</h4>

                {result.top_scores.map((item) => (
                  <div className="contribution" key={item.cuisine}>
                    <div className="contribution-label">
                      <span>{item.cuisine}</span>

                      <span>
                        {Number(item.model_score).toFixed(3)}
                      </span>
                    </div>

                    <div className="contribution-track">
                      <div
                        className="match-bar"
                        style={{
                          width: `${
                            Math.max(
                              0,
                              Math.min(1, item.model_score)
                            ) * 100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p className="model-caption">
                Model: {result.model}
              </p>

              <p className="model-caption">
                Classification threshold:{' '}
                {Number(result.threshold).toFixed(2)}
              </p>

              <p className="model-caption">
                Model scores are not calibrated probabilities.
                Predicted cuisines may differ from actual menus.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}