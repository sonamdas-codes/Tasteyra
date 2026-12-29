import { useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
} from 'recharts'

import { apiRequest } from '../lib/api'
import './Lab.css'

const decimal = (value) =>
  value == null ? '—' : Number(value).toFixed(4)

const percentage = (value) =>
  value == null ? '—' : `${(Number(value) * 100).toFixed(2)}%`

export default function ModelInsights() {
  const reduced = useReducedMotion()
  const [metrics, setMetrics] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    apiRequest('/api/metrics', {
      signal: controller.signal,
    })
      .then(setMetrics)
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      })

    return () => controller.abort()
  }, [])

  const rating = metrics?.rating_model
  const cuisine = metrics?.cuisine_model

  const features = (metrics?.feature_importance || [])
    .map((item) => ({
      feature: item.Feature.replaceAll('_', ' '),
      importance: Number(item.Importance),
    }))
    .sort((a, b) => b.importance - a.importance)

  return (
    <section className="lab-section model-section" id="model-insights">
      <div className="lab-heading">
        <p className="eyebrow">Model Transparency</p>

        <h2>Intelligence, <em>measured.</em></h2>

        <p>
          Evaluate the performance, reliability and
          limitations of the trained machine learning models.
        </p>
      </div>

      {error && <p className="lab-error">{error}</p>}

      {!metrics && !error && (
        <p className="model-caption">Loading model evaluation reports...</p>
      )}

      {metrics && (
        <>
          <div className="lab-grid">
            <div className="lab-panel">
              <p className="eyebrow">Regression</p>

              <h3>Restaurant Rating Prediction</h3>

              <p className="model-caption">
                {rating?.model}
              </p>

              <div className="model-metric-grid">
                {[
                  [
                    'MAE',
                    decimal(rating?.mae),
                    'Mean absolute error in rating points',
                  ],
                  [
                    'RMSE',
                    decimal(rating?.rmse),
                    'Penalizes larger prediction errors',
                  ],
                  [
                    'R² Score',
                    decimal(rating?.r2),
                    'Proportion of variance explained',
                  ],
                  [
                    'Test records',
                    rating?.testing_records?.toLocaleString() || '—',
                    'Held-out evaluation dataset',
                  ],
                ].map(([label, value, description]) => (
                  <div className="model-metric" key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                    <small>{description}</small>
                  </div>
                ))}
              </div>

              <p className="model-caption">
                R² is not classification accuracy. Lower MAE and
                RMSE indicate smaller prediction errors.
              </p>
            </div>

            <div className="lab-panel">
              <p className="eyebrow">Multi-label Classification</p>

              <h3>Cuisine Classification</h3>

              <p className="model-caption">
                {cuisine?.model}
              </p>

              <div className="model-metric-grid">
                {[
                  [
                    'Micro F1',
                    percentage(cuisine?.micro_f1),
                    'Overall label-level performance',
                  ],
                  [
                    'Macro F1',
                    percentage(cuisine?.macro_f1),
                    'Equal weighting across classes',
                  ],
                  [
                    'Precision',
                    percentage(cuisine?.precision),
                    'Correctness of predicted labels',
                  ],
                  [
                    'Recall',
                    percentage(cuisine?.recall),
                    'Coverage of actual labels',
                  ],
                  [
                    'Exact Match',
                    percentage(cuisine?.exact_match_accuracy),
                    'All labels predicted correctly',
                  ],
                  [
                    'Supported cuisines',
                    cuisine?.supported_cuisines ?? '—',
                    'Trained cuisine categories',
                  ],
                ].map(([label, value, description]) => (
                  <div className="model-metric" key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                    <small>{description}</small>
                  </div>
                ))}
              </div>

              <p className="model-caption">
                Hamming loss: {decimal(cuisine?.hamming_loss)}
                {' · '}
                Classification threshold: {decimal(cuisine?.threshold)}
              </p>
            </div>
          </div>

          <div className="lab-panel feature-panel">
            <h3>What influences restaurant ratings?</h3>

            <p className="model-caption">
              Permutation feature importance: increase in prediction
              error after shuffling each input feature.
            </p>

            {features.length > 0 ? (
              <ResponsiveContainer width="100%" height={400}>
                <BarChart
                  data={features}
                  layout="vertical"
                  margin={{ top: 20, right: 25, left: 10 }}
                >
                  <CartesianGrid
                    stroke="#283647"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    stroke="#9ca9b8"
                    tickFormatter={(value) =>
                      Number(value).toFixed(2)
                    }
                  />

                  <YAxis
                    type="category"
                    dataKey="feature"
                    width={130}
                    stroke="#9ca9b8"
                    tick={{ fontSize: 11 }}
                  />

                  <Tooltip
                    formatter={(value) => [
                      Number(value).toFixed(4),
                      'Importance',
                    ]}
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
                    dataKey="importance"
                    fill="#7894b2"
                    radius={[0, 5, 5, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="model-caption">
                Feature importance data is unavailable.
              </p>
            )}
          </div>

          <p className="model-caption">
            Evaluation results come from the saved model reports.
            Performance on new restaurants may vary. Feature
            importance indicates model reliance, not causation.
          </p>
        </>
      )}
    </section>
  )
}