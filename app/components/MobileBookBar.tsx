'use client'
import { useEffect, useState } from 'react'

/**
 * Phone-only bar that keeps a route to the booking form on screen.
 * Hidden while the form (#booking) is visible, and on wider screens via CSS.
 */
export default function MobileBookBar({ pricePerNight }: { pricePerNight: number }) {
  const [formVisible, setFormVisible] = useState(false)

  useEffect(() => {
    const form = document.getElementById('booking')
    if (!form) return
    const observer = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting))
    observer.observe(form)
    return () => observer.disconnect()
  }, [])

  if (formVisible) return null

  return (
    <div className="mobile-book-bar">
      <span style={{ fontSize: 13, color: 'var(--cream)' }}>
        from <strong style={{ fontSize: 18, color: 'var(--orange-warm)' }}>${pricePerNight.toLocaleString()}</strong> / night
      </span>
      <a href="#booking" style={{ background: 'var(--orange)', color: 'var(--purple)', padding: '14px 22px', borderRadius: 3, fontSize: 13, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', textDecoration: 'none', whiteSpace: 'nowrap' }}>
        Check dates
      </a>
    </div>
  )
}
