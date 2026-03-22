import { useEffect, useState } from 'react'
import axios from 'axios'

/**
 * Reads ?org=subdomain (or localStorage) and applies tenant CSS vars + document title.
 * Call once at the top of the app.
 */
export function useBranding() {
  const [branding, setBranding] = useState(null)

  useEffect(() => {
    const params  = new URLSearchParams(window.location.search)
    const subdomain = params.get('org') || localStorage.getItem('org')
    if (!subdomain) return

    axios.get(`/api/branding/${subdomain}`)
      .then(({ data }) => {
        if (!data.isActive) return

        // Persist subdomain so it survives page nav
        localStorage.setItem('org', subdomain)

        // Apply CSS vars to :root
        const root = document.documentElement
        root.style.setProperty('--primary',       data.primaryColor)
        root.style.setProperty('--primary-dark',  shadeColor(data.primaryColor, -20))
        root.style.setProperty('--primary-light', shadeColor(data.primaryColor, 20))
        root.style.setProperty('--secondary',     data.secondaryColor)

        // Set page title
        document.title = `${data.name} — LMS`

        setBranding(data)
      })
      .catch(() => { /* silently ignore — use defaults */ })
  }, [])

  return branding
}

/** Darken/lighten a hex colour by amount (-100..100) */
function shadeColor(hex, amount) {
  const num = parseInt(hex.replace('#', ''), 16)
  const r = Math.min(255, Math.max(0, (num >> 16) + amount))
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount))
  const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount))
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)
}
