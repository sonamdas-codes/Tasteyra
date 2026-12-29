import { useEffect } from 'react'
import { useReducedMotion } from 'framer-motion'

const targets = [
  '.workspace-section > h2', '.stat', '.gallery-header', '.plates button',
  '.lab-heading', '.lab-panel', '.analytics-metric', '.restaurant-card',
  '.rating-display', '.prediction-tags', '.model-metric', '.technology > div',
  '.atlas', '.stack', 'footer',
].join(', ')

// Observe result cards and charts too, even when their API responses arrive later.
export default function useScrollReveals(root) {
  const reduced = useReducedMotion()
  useEffect(() => {
    const page = root.current
    if (!page || reduced || !window.IntersectionObserver) return

    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) target.classList.add('reveal-in')
        else target.classList.remove('reveal-in')
      }
    })

    function visit(node, action) {
      if (!(node instanceof Element) || node.closest('.leaflet-container, .recharts-wrapper')) return
      if (node.matches(targets)) action(node)
      node.querySelectorAll(targets).forEach(action)
    }
    const watch = el => observer.observe(el)
    const forget = el => observer.unobserve(el)
    visit(page, watch)
    const changes = new MutationObserver(records => {
      for (const record of records) {
        record.removedNodes.forEach(node => visit(node, forget))
        record.addedNodes.forEach(node => visit(node, watch))
      }
    })
    changes.observe(page, { childList: true, subtree: true })
    return () => {
      changes.disconnect()
      observer.disconnect()
      page.querySelectorAll('.reveal-in').forEach(el => el.classList.remove('reveal-in'))
    }
  }, [root, reduced])
}
