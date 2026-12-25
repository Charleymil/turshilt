import { useEffect, useRef, useState } from 'react'
import { greetingConfig } from '../config/greetingConfig'
import { createCelestaEngine, type AmbientEngine } from '../lib/newYearMelody'

const MUTE_KEY = 'isa-ambient-muted'
const FADE_MS = 500

function readMutedPreference(): boolean {
  return sessionStorage.getItem(MUTE_KEY) === '1'
}

export function AmbientMusicPlayer() {
  const musicUrl = greetingConfig.musicUrl.trim()
  const [playing, setPlaying] = useState(false)
  const playingRef = useRef(false)
  const mutedByUser = useRef(readMutedPreference())
  const engineRef = useRef<AmbientEngine | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const fadeRef = useRef(0)

  const setPlayingState = (next: boolean) => {
    playingRef.current = next
    setPlaying(next)
  }

  const fadeAudio = (audio: HTMLAudioElement, to: number) => {
    window.clearInterval(fadeRef.current)
    const from = audio.volume
    const started = performance.now()
    fadeRef.current = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - started) / FADE_MS)
      audio.volume = from + (to - from) * t
      if (t >= 1) {
        window.clearInterval(fadeRef.current)
        if (to === 0) audio.pause()
      }
    }, 40)
  }

  const ensureEngine = () => {
    engineRef.current ??= createCelestaEngine()
    return engineRef.current
  }

  const start = async () => {
    if (musicUrl) {
      const audio = audioRef.current
      if (!audio) return
      audio.loop = true
      audio.volume = 0
      await audio.play()
      fadeAudio(audio, 0.42)
      await ensureEngine().resume()
    } else {
      await ensureEngine().start()
    }
    setPlayingState(true)
  }

  const stop = () => {
    if (musicUrl) {
      const audio = audioRef.current
      if (audio) fadeAudio(audio, 0)
    } else {
      engineRef.current?.stop()
    }
    engineRef.current?.releaseBreeze()
    setPlayingState(false)
  }

  useEffect(() => {
    const onIntent = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return
      if (!target.closest('.hero-btn-primary, .voucher-reveal')) return
      if (mutedByUser.current || playingRef.current) return
      void start()
    }
    const onBreeze = (event: Event) => {
      if (!playingRef.current || mutedByUser.current) return
      const speed = (event as CustomEvent<{ speed?: number }>).detail?.speed ?? 0
      const engine = ensureEngine()
      void engine.resume().then(() => {
        if (!playingRef.current || mutedByUser.current) return
        if (speed <= 0) engine.releaseBreeze()
        else engine.setBreeze(speed)
      })
    }
    document.addEventListener('click', onIntent)
    window.addEventListener('isa-sun-breeze', onBreeze)
    return () => {
      document.removeEventListener('click', onIntent)
      window.removeEventListener('isa-sun-breeze', onBreeze)
      window.clearInterval(fadeRef.current)
      engineRef.current?.dispose()
    }
  }, [musicUrl])

  const toggle = () => {
    if (playing) {
      mutedByUser.current = true
      sessionStorage.setItem(MUTE_KEY, '1')
      stop()
      return
    }
    mutedByUser.current = false
    sessionStorage.removeItem(MUTE_KEY)
    void start()
  }

  return (
    <>
      {musicUrl ? <audio ref={audioRef} src={musicUrl} loop preload="none" /> : null}
      <button
        className={`ambient-toggle ${playing ? 'is-playing' : ''}`}
        type="button"
        onClick={toggle}
        aria-pressed={playing}
      >
        <span className="ambient-eq" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        {playing ? 'Ая хаах' : 'Ая асаах'}
      </button>
    </>
  )
}
