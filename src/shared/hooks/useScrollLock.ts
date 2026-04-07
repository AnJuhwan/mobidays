import { useEffect } from 'react'

/**
 * iOS Safari-compatible scroll lock.
 * Uses position:fixed trick instead of overflow:hidden which doesn't work on iOS.
 */
export function useScrollLock(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return

    const scrollY = window.scrollY
    const body = document.body

    body.style.position = 'fixed'
    body.style.top = `-${scrollY}px`
    body.style.left = '0'
    body.style.right = '0'
    body.style.overflowY = 'scroll'

    return () => {
      body.style.position = ''
      body.style.top = ''
      body.style.left = ''
      body.style.right = ''
      body.style.overflowY = ''
      window.scrollTo(0, scrollY)
    }
  }, [enabled])
}
