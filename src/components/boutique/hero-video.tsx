'use client'

import { Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'

export function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const update = () => {
      const allowed = !motion.matches && !connection?.saveData
      setEnabled(allowed && document.readyState === 'complete')
      if (!allowed) {
        setPlaying(false)
        setVisible(false)
      }
    }

    update()
    window.addEventListener('load', update)
    motion.addEventListener('change', update)
    return () => {
      window.removeEventListener('load', update)
      motion.removeEventListener('change', update)
    }
  }, [])

  function play(video: HTMLVideoElement) {
    void video.play().catch(() => {
      if (ref.current === video) setPlaying(false)
    })
  }

  useEffect(() => {
    if (enabled && ref.current) play(ref.current)
  }, [enabled])

  if (!enabled) return null

  return (
    <>
      <video
        aria-hidden="true"
        className={`absolute inset-0 size-full object-cover ${visible ? '' : 'opacity-0'}`}
        loop
        muted
        onError={() => setEnabled(false)}
        onPause={() => setPlaying(false)}
        onPlaying={() => {
          setVisible(true)
          setPlaying(true)
        }}
        playsInline
        preload="none"
        ref={ref}
      >
        <source src="/brand/hero-v1/gown.mp4" type="video/mp4" />
        <source src="/brand/hero-v1/gown.webm" type="video/webm" />
      </video>
      <Button
        aria-label={playing ? 'Pause video' : 'Play video'}
        className="absolute right-3 bottom-3 size-11 focus-visible:ring-background"
        onClick={() => {
          const video = ref.current
          if (!video) return
          if (video.paused) play(video)
          else video.pause()
        }}
        size="icon"
        type="button"
      >
        {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
      </Button>
    </>
  )
}
