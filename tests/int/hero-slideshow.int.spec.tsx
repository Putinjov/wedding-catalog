import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'

import { HeroSection } from '@/components/boutique/hero-section'
import { getHeroSlides } from '@/lib/getHeroSlides'

const { find, findGlobal } = vi.hoisted(() => ({ find: vi.fn(), findGlobal: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find, findGlobal }) }))
vi.mock('next/cache', () => ({ unstable_cache: (query: unknown) => query }))

const slides = ['Eva', 'Hannah', 'Laura'].map((name) => ({
  name,
  alt: name,
  src: '/media/' + name + '.jpg',
  mobileSrc: '/media/' + name + '-small.jpg',
}))

function mount(size = 3) {
  vi.useFakeTimers()
  return render(<HeroSection slides={slides.slice(0, size)} />)
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.clearAllMocks()
})

it('only renders the first image and both catalogue links before hydration', () => {
  const html = renderToStaticMarkup(<HeroSection slides={slides} />)
  expect(html).toContain('href="/buy"')
  expect(html).toContain('href="/rent"')
  expect(html).toContain('Eva-small.jpg')
  expect(html).toContain('hero-editorial relative isolate w-full')
  expect(html).not.toContain('Hannah.jpg')
})

async function loadPhoto(name: string) {
  const image = document.querySelector(`source[srcset="/media/${name}-small.jpg"] + img`)
  if (!image) throw new Error('Photo was not mounted: ' + name)
  await act(async () => {
    fireEvent.load(image)
  })
}

it('never rotates automatically and exposes only manual navigation', async () => {
  mount()
  await loadPhoto('Eva')
  act(() => vi.advanceTimersByTime(60000))
  expect(screen.getByText('Eva')).toBeTruthy()
  expect(screen.queryByLabelText('Pause slideshow')).toBeNull()
  expect(screen.queryByLabelText('Play slideshow')).toBeNull()
  fireEvent.click(screen.getByLabelText('Next dress'))
  expect(screen.getByText('Eva')).toBeTruthy()
  await loadPhoto('Hannah')
  expect(screen.getByText('Hannah')).toBeTruthy()
  act(() => vi.advanceTimersByTime(60000))
  expect(screen.getByText('Hannah')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('Previous dress'))
  expect(screen.getByText('Eva')).toBeTruthy()
})

it('zooms only the loaded active photograph, including after manual navigation', async () => {
  mount()
  expect(screen.getByAltText('Eva').getAttribute('data-zoom')).toBe('false')
  await loadPhoto('Eva')
  expect(screen.getByAltText('Eva').getAttribute('data-zoom')).toBe('true')

  fireEvent.click(screen.getByLabelText('Next dress'))
  expect(screen.getByAltText('Eva').getAttribute('data-zoom')).toBe('true')
  await loadPhoto('Hannah')
  expect(screen.getByAltText('Hannah').getAttribute('data-zoom')).toBe('true')
  expect(
    document
      .querySelector('source[srcset="/media/Eva-small.jpg"] + img')
      ?.getAttribute('data-zoom'),
  ).toBe('false')
})

it('keeps navigation after an image fails and hides single-slide controls', () => {
  mount(1)
  expect(screen.queryByRole('button')).toBeNull()
  fireEvent.error(screen.getByAltText('Eva'))
  expect(screen.queryByRole('img')).toBeNull()
  expect(screen.getAllByRole('link')).toHaveLength(2)
})

it('uses the five editorial photos independently of catalogue records when no uploads exist', async () => {
  findGlobal.mockResolvedValue({ slides: [{ dress: 'legacy-id', position: 50 }] })
  const result = await getHeroSlides()
  expect(result.map((slide) => slide.name)).toEqual([
    'Hannah',
    'Ciara',
    'Laura',
    'Eva',
    'Katherine',
  ])
  expect(result[0].src).toBe('/hero/hannah-desktop.webp')
  expect(result[0].mobileSrc).toBe('/hero/hannah-mobile.webp')
  expect(find).not.toHaveBeenCalled()
})

it('resolves uploaded images in admin order, skipping missing and duplicate images', async () => {
  findGlobal.mockResolvedValue({
    heroSlides: [
      { name: 'Laura', desktopImage: '2', mobileImage: '3' },
      { name: 'Missing', desktopImage: '99' },
      { name: 'Eva', desktopImage: '1' },
      { name: 'Duplicate', desktopImage: '2' },
    ],
  })
  find.mockResolvedValue({
    docs: [
      { id: '1', mimeType: 'image/webp', url: '/media/eva.webp' },
      { id: '2', mimeType: 'image/webp', url: '/media/laura.webp', alt: 'Laura gown' },
      { id: '3', mimeType: 'image/webp', url: '/media/laura-mobile.webp' },
    ],
  })
  const result = await getHeroSlides()
  expect(result.map((slide) => slide.name)).toEqual(['Laura', 'Eva'])
  expect(result[0]).toEqual({
    name: 'Laura',
    alt: 'Laura gown',
    src: '/media/laura.webp',
    mobileSrc: '/media/laura-mobile.webp',
  })
  expect(result[1].mobileSrc).toBe('/media/eva.webp')
  expect(find).toHaveBeenCalledWith(
    expect.objectContaining({ collection: 'media', overrideAccess: false }),
  )
})
