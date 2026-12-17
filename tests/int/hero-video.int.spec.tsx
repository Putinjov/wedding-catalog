import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'

import { HeroSection } from '@/components/boutique/hero-section'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function setup(reduce = false) {
  const motion = Object.assign(new EventTarget(), { matches: reduce })
  vi.stubGlobal('matchMedia', () => motion)
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  return motion
}

it('renders navigation and poster without video requests before hydration', () => {
  const html = renderToStaticMarkup(<HeroSection />)
  expect(html).toContain('href="/buy"')
  expect(html).toContain('href="/rent"')
  expect(html).toContain('gown.webp')
  expect(html).not.toContain('<video')
})

it('waits for load, offers playback controls and stops on reduced motion', () => {
  const motion = setup()
  const ready = vi.spyOn(document, 'readyState', 'get').mockReturnValue('loading')
  const { container } = render(<HeroSection />)
  expect(container.querySelector('video')).toBeNull()
  ready.mockReturnValue('complete')
  fireEvent.load(window)
  const video = container.querySelector('video')!
  expect(video.muted && video.playsInline && video.loop).toBe(true)
  expect(video.querySelectorAll('source')).toHaveLength(2)
  vi.spyOn(video, 'paused', 'get').mockReturnValue(false)
  const pause = vi.spyOn(video, 'pause').mockImplementation(() => {})
  fireEvent.playing(video)
  fireEvent.click(screen.getByRole('button', { name: 'Pause video' }))
  expect(pause).toHaveBeenCalledOnce()
  fireEvent.pause(video)
  expect(screen.getByRole('button', { name: 'Play video' })).toBeTruthy()
  motion.matches = true
  fireEvent(motion, new Event('change'))
  expect(container.querySelector('video')).toBeNull()
  expect(screen.getByRole('img')).toBeTruthy()
})

it('does not request video with reduced motion', () => {
  setup(true)
  expect(render(<HeroSection />).container.querySelector('video')).toBeNull()
})

it('keeps the poster when playback fails', () => {
  setup()
  const { container } = render(<HeroSection />)
  fireEvent.error(container.querySelector('video')!)
  expect(container.querySelector('video')).toBeNull()
  expect(screen.getByRole('img')).toBeTruthy()
})
