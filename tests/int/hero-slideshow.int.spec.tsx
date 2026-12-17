import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'

import { HeroSection } from '@/components/boutique/hero-section'
import { getHeroSlides } from '@/lib/getHeroSlides'

const { find, findGlobal } = vi.hoisted(() => ({ find: vi.fn(), findGlobal: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find, findGlobal }) }))
vi.mock('next/cache', () => ({ unstable_cache: (query: unknown) => query }))

const slides = ['Eva', 'Michelle', 'Olivia'].map((name) => ({
  name,
  alt: name,
  src: '/media/' + name + '.jpg',
  mobileSrc: '/media/' + name + '-small.jpg',
  position: 25,
}))

function mount(reduced = false, size = 3) {
  vi.useFakeTimers()
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: reduced }))
  return render(<HeroSection slides={slides.slice(0, size)} />)
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('only renders the first image and both catalogue links before hydration', () => {
  const html = renderToStaticMarkup(<HeroSection slides={slides} />)
  expect(html).toContain('href="/buy"')
  expect(html).toContain('href="/rent"')
  expect(html).toContain('Eva-small.jpg')
  expect(html).not.toContain('Michelle.jpg')
})

async function loadPhoto(name: string) {
  const image = document.querySelector(`source[srcset="/media/${name}-small.jpg"] + img`)
  if (!image) throw new Error('Photo was not mounted: ' + name)
  await act(async () => {
    fireEvent.load(image)
  })
}

it('waits seven seconds, pauses and supports manual navigation', async () => {
  mount()
  await loadPhoto('Eva')
  await loadPhoto('Michelle')
  act(() => vi.advanceTimersByTime(6999))
  expect(screen.getByText('Eva')).toBeTruthy()
  act(() => vi.advanceTimersByTime(1))
  expect(screen.getByText('Michelle')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('Pause slideshow'))
  act(() => vi.advanceTimersByTime(14000))
  expect(screen.getByText('Michelle')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('Previous dress'))
  expect(screen.getByText('Eva')).toBeTruthy()
})

it('keeps the previous photo while loading and never rotates with reduced motion', async () => {
  mount(true)
  await loadPhoto('Eva')
  act(() => vi.advanceTimersByTime(14000))
  expect(screen.getByText('Eva')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('Next dress'))
  expect(screen.getByText('Eva')).toBeTruthy()
  await loadPhoto('Michelle')
  expect(screen.getByText('Michelle')).toBeTruthy()
  expect(screen.queryByLabelText('Pause slideshow')).toBeNull()
})

it('keeps navigation after an image fails and hides single-slide controls', () => {
  mount(false, 1)
  expect(screen.queryByRole('button')).toBeNull()
  fireEvent.error(screen.getByAltText('Eva'))
  expect(screen.queryByRole('img')).toBeNull()
  expect(screen.getAllByRole('link')).toHaveLength(2)
})

it('orders public results by admin selection and omits unavailable and duplicate references', async () => {
  findGlobal.mockResolvedValue({
    slides: [{ dress: '2', position: 0 }, { dress: '3' }, { dress: '1' }, { dress: '2' }],
  })
  find
    .mockResolvedValueOnce({
      docs: slides.slice(0, 2).map((s, i) => ({
        name: s.name, id: String(i + 1), mainImage: s.name,
      })),
    })
    .mockResolvedValueOnce({ docs: slides.map((s) => ({ id: s.name, url: s.src })) })
  const result = await getHeroSlides()
  expect(result.map((s) => s.name)).toEqual(['Michelle', 'Eva'])
  expect(result[0].position).toBe(0)
  expect(find).toHaveBeenCalledWith(
    expect.objectContaining({
      overrideAccess: false,
      draft: false,
      where: expect.objectContaining({
        and: expect.arrayContaining([
          { publicVisibility: { equals: 'public' } },
          { _status: { equals: 'published' } },
        ]),
      }),
    }),
  )
})
