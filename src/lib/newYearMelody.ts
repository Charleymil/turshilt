const FADE_SECONDS = 0.5
const STEP = 0.42
const STEPS = 32

const NOTE: Record<string, number> = {
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B3: 246.94,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C6: 1046.5,
}

const MELODY = [
  'E5', 'G5', 'C6', 'G5', 'E5', 'D5', 'C5', 'G4',
  'A4', 'C5', 'E5', 'A5', 'E5', 'C5', 'A4', 'E4',
  'F4', 'A4', 'C5', 'F5', 'C5', 'A4', 'G4', 'E4',
  'G4', 'B4', 'D5', 'G5', 'D5', 'B4', 'G4', 'D5',
] as const

const PADS = [
  ['C4', 'E4', 'G4'],
  ['A3', 'C4', 'E4'],
  ['F3', 'A3', 'C4'],
  ['G3', 'B3', 'D4'],
] as const

export interface AmbientEngine {
  start: () => Promise<void>
  stop: () => void
  resume: () => Promise<void>
  isRunning: () => boolean
  isOpen: () => boolean
  setBreeze: (speed: number) => void
  releaseBreeze: () => void
  dispose: () => void
}

function makeBreezeBuffer(context: AudioContext): AudioBuffer {
  const length = context.sampleRate * 2
  const buffer = context.createBuffer(1, length, context.sampleRate)
  const data = buffer.getChannelData(0)
  let b0 = 0
  let b1 = 0
  let b2 = 0
  let b3 = 0
  let b4 = 0
  let b5 = 0
  let b6 = 0
  for (let index = 0; index < length; index += 1) {
    const white = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + white * 0.0555179
    b1 = 0.99332 * b1 + white * 0.0750759
    b2 = 0.969 * b2 + white * 0.153852
    b3 = 0.8665 * b3 + white * 0.3104856
    b4 = 0.55 * b4 + white * 0.5329522
    b5 = -0.7616 * b5 - white * 0.016898
    data[index] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
    b6 = white * 0.115926
  }
  return buffer
}

function midiGain(context: AudioContext, destination: AudioNode, peak: number, attack: number, decay: number) {
  const gain = context.createGain()
  const now = context.currentTime
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(peak, now + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay)
  gain.connect(destination)
  return gain
}

export function createCelestaEngine(): AmbientEngine {
  const context = new AudioContext()
  const master = context.createGain()
  master.gain.value = 0.0001
  master.connect(context.destination)

  const shimmer = context.createDelay(0.6)
  shimmer.delayTime.value = 0.27
  const shimmerGain = context.createGain()
  shimmerGain.gain.value = 0.18
  const shimmerFilter = context.createBiquadFilter()
  shimmerFilter.type = 'lowpass'
  shimmerFilter.frequency.value = 2400
  master.connect(shimmer)
  shimmer.connect(shimmerFilter)
  shimmerFilter.connect(shimmerGain)
  shimmerGain.connect(master)
  shimmerGain.connect(shimmer)

  const breezeGain = context.createGain()
  breezeGain.gain.value = 0.0001
  const breezeFilter = context.createBiquadFilter()
  breezeFilter.type = 'bandpass'
  breezeFilter.frequency.value = 280
  breezeFilter.Q.value = 1.8
  const breezeSource = context.createBufferSource()
  breezeSource.buffer = makeBreezeBuffer(context)
  breezeSource.loop = true
  breezeSource.connect(breezeFilter)
  breezeFilter.connect(breezeGain)
  breezeGain.connect(context.destination)
  breezeSource.start()

  let step = 0
  let timer = 0
  let running = false

  const releaseBreeze = () => {
    const now = context.currentTime
    breezeGain.gain.cancelScheduledValues(now)
    breezeGain.gain.setValueAtTime(Math.max(breezeGain.gain.value, 0.0001), now)
    breezeGain.gain.linearRampToValueAtTime(0.0001, now + 0.35)
  }

  const playCelesta = (name: string, pan: number) => {
    const frequency = NOTE[name]
    if (!frequency) return
    const now = context.currentTime
    const panner = context.createStereoPanner()
    panner.pan.value = pan
    const tone = midiGain(context, panner, 0.11, 0.012, 1.35)
    panner.connect(master)

    const fundamental = context.createOscillator()
    fundamental.type = 'sine'
    fundamental.frequency.value = frequency
    fundamental.connect(tone)

    const overtone = context.createOscillator()
    overtone.type = 'triangle'
    overtone.frequency.value = frequency * 2
    const overtoneGain = context.createGain()
    overtoneGain.gain.value = 0.18
    overtone.connect(overtoneGain)
    overtoneGain.connect(tone)

    fundamental.start(now)
    overtone.start(now)
    fundamental.stop(now + 1.5)
    overtone.stop(now + 1.5)
  }

  const playPad = (chord: readonly string[]) => {
    const now = context.currentTime
    for (const name of chord) {
      const frequency = NOTE[name]
      if (!frequency) continue
      const oscillator = context.createOscillator()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      const gain = context.createGain()
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(0.028, now + 0.7)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.1)
      oscillator.connect(gain)
      gain.connect(master)
      oscillator.start(now)
      oscillator.stop(now + 3.2)
    }
  }

  const tick = () => {
    if (!running) return
    if (step % 8 === 0) playPad(PADS[Math.floor(step / 8) % PADS.length])
    playCelesta(MELODY[step % STEPS], step % 2 === 0 ? -0.28 : 0.28)
    step = (step + 1) % STEPS
    timer = window.setTimeout(tick, STEP * 1000)
  }

  return {
    async start() {
      if (context.state === 'suspended') await context.resume()
      if (context.state !== 'running') return
      master.gain.cancelScheduledValues(context.currentTime)
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), context.currentTime)
      master.gain.linearRampToValueAtTime(0.9, context.currentTime + FADE_SECONDS)
      if (!running) {
        running = true
        tick()
      }
    },
    stop() {
      master.gain.cancelScheduledValues(context.currentTime)
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), context.currentTime)
      master.gain.linearRampToValueAtTime(0.0001, context.currentTime + FADE_SECONDS)
      releaseBreeze()
      window.setTimeout(() => {
        if (master.gain.value > 0.001) return
        running = false
        window.clearTimeout(timer)
      }, FADE_SECONDS * 1000 + 40)
    },
    async resume() {
      if (context.state === 'suspended') await context.resume()
    },
    isRunning() {
      return context.state === 'running'
    },
    isOpen() {
      return context.state !== 'closed'
    },
    setBreeze(speed: number) {
      const now = context.currentTime
      const normalized = Math.min(1, Math.max(0, speed / 1400))
      const target = speed < 36 ? 0.0001 : 0.045 + normalized * 0.025
      const frequency = 280 + normalized * 470
      breezeGain.gain.cancelScheduledValues(now)
      breezeGain.gain.setTargetAtTime(target, now, 0.06)
      breezeFilter.frequency.cancelScheduledValues(now)
      breezeFilter.frequency.setTargetAtTime(frequency, now, 0.08)
    },
    releaseBreeze,
    dispose() {
      running = false
      window.clearTimeout(timer)
      try {
        breezeSource.stop()
      } catch {
        // The breeze source may already be stopped during teardown.
      }
      void context.close()
    },
  }
}
