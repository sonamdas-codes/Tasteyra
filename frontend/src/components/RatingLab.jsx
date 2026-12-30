import { useEffect, useState } from 'react'
import { ArrowRight, Star, X } from 'lucide-react'
import { apiRequest } from '../lib/api'
import './Lab.css'

export default function RatingLab() {
  const [options, setOptions] = useState(null)
  const [locationIndex, setLocationIndex] = useState('')
  const [cuisines, setCuisines] = useState([])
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
          (location) =>
            location.city === 'New Delhi' &&
            location.country_code === 1
        )

        setLocationIndex(String(index >= 0 ? index : 0))

        setCuisines(
          ['North Indian', 'Chinese'].filter(
            (cuisine) => data.cuisines.includes(cuisine)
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

  const addCuisine = (value) => {
    if (
      value &&
      !cuisines.includes(value) &&
      cuisines.length < 15
    ) {
      setCuisines((previous) => [...previous, value])
      setResult(null)
    }
  }

  const predictRating = async (event) => {
    event.preventDefault()

    setError('')
    setResult(null)

    if (!location || cuisines.length === 0) {
      setError('Please select a location and at least one cuisine.')
      return
    }

    setLoading(true)

    const payload = {
      country_code: location.country_code,
      city: location.city,
      currency: location.currency,
      average_cost_for_two: Number(cost),
      price_range: Number(priceRange),
      has_table_booking: booking,
      has_online_delivery: delivery,
      cuisines,
    }

    try {
      const [prediction, explanation] = await Promise.all([
        apiRequest('/api/predict-rating', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),
        apiRequest('/api/explain-rating', {
          method: 'POST',
          body: JSON.stringify(payload),
        }),
      ])

      setResult({
        ...prediction,
        ...explanation,
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const contributions = result?.explanation || []

  const maxContribution = Math.max(
    ...contributions.map((item) => Math.abs(item.contribution)),
    0.001
  )

  return (
    <section className="lab-section" id="rating-lab">
      <div className="lab-heading">
        <p className="eyebrow">Predictive Intelligence</p>
        <h2>What makes a restaurant <em>exceptional?</em></h2>
        <p>
          Estimate restaurant ratings and explore the
          reasoning behind the model.
        </p>
      </div>

      <div className="lab-grid">
        <form
          className="lab-panel"
          onSubmit={predictRating}
          onChange={() => setResult(null)}
        >
          <h3>Restaurant profile</h3>

          <fieldset disabled={loading || !options}>
            <label className="field">
              <span>Restaurant location</span>

             <select
  id="rating-location"
  name="rating-location"
  value={locationIndex}
                onChange={(event) => {
                  setLocationIndex(event.target.value)
                  setCost('')
                }}
                required
              >
                <option value="">Select city</option>

                {options?.locations.map((item, index) => (
                  <option key={index} value={index}>
                    {item.city} · {item.currency}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Cuisines</span>

             <select
  id="rating-cuisines"
  name="rating-cuisines"
  value=""
                onChange={(event) =>
                  addCuisine(event.target.value)
                }
                disabled={cuisines.length >= 15}
              >
                <option value="">Add a cuisine</option>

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
                      cuisines.filter(
                        (cuisine) => cuisine !== item
                      )
                    )
                    setResult(null)
                  }}
                >
                  {item}
                  <X size={13} />
                </button>
              ))}
            </div>

            <div className="field-grid">
              <label className="field">
                <span>Average cost for two</span>

                <input
  id="rating-average-cost"
  name="rating-average-cost"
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

                \
                <select
  id="rating-price-range"
  name="rating-price-range"
                  value={priceRange}
                  onChange={(event) =>
                    setPriceRange(event.target.value)
                  }
                >
                  <option value="1">1 — Budget</option>
                  <option value="2">2 — Moderate</option>
                  <option value="3">3 — Premium</option>
                  <option value="4">4 — Luxury</option>
                </select>
              </label>
            </div>

            <div className="field-grid">
              <label className="field">
                <span>Table booking</span>

                <select
  id="rating-booking"
  name="rating-booking"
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
                id="rating-online-delivery"
name="rating-online-delivery"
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

            <button
              type="submit"
              className="lab-button"
              disabled={loading || !options}
            >
              {loading ? 'Analyzing restaurant...' : 'Predict Rating'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </fieldset>

          {error && <p className="lab-error">{error}</p>}
        </form>

        <div className="lab-panel result-panel" aria-live="polite">
          <h3>Prediction analysis</h3>

          {!result && (
            <div className="empty-result">
              <Star size={42} strokeWidth={1} />

              <h3>
                {loading
                  ? 'Analyzing restaurant'
                  : 'Your prediction awaits'}
              </h3>

              <p>
                {loading
                  ? 'Running the trained machine learning models.'
                  : 'Complete the restaurant profile to generate a predicted rating and feature explanation.'}
              </p>
            </div>
          )}

          {result && (
            <>
              <div className="rating-display">
                <Star size={25} />

                <strong>
                  {Number(result.predicted_rating).toFixed(2)}
                </strong>

                <span>/ 5</span>
              </div>

              <div className="rating-track">
                <div
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(
                        0,
                        result.predicted_rating * 20
                      )
                    )}%`,
                  }}
                />
              </div>

              <p className="model-caption">
                {result.model}
              </p>

              <div className="explanation">
                <h4>AI feature contributions</h4>

                {result.base_rating != null && (
                  <p className="model-caption">
                    Baseline rating:{' '}
                    {Number(result.base_rating).toFixed(2)}
                  </p>
                )}

                {contributions.map((item) => (
                  <div
                    className="contribution"
                    key={item.feature}
                  >
                    <div className="contribution-label">
                      <span>
                        {item.feature.replaceAll('_', ' ')}
                      </span>

                      <span
                        className={
                          item.contribution >= 0
                            ? 'positive'
                            : 'negative'
                        }
                      >
                        {item.contribution > 0 ? '+' : ''}
                        {Number(item.contribution).toFixed(3)}
                      </span>
                    </div>

                    <div className="contribution-track">
                      <div
                        className={
                          item.contribution >= 0
                            ? 'positive-bar'
                            : 'negative-bar'
                        }
                        style={{
                          width: `${
                            Math.abs(item.contribution) /
                            maxContribution *
                            100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}

                <p className="model-caption">
                  Contributions explain the model prediction,
                  not causal effects. Ratings are estimates.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}