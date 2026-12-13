type Cue = 'bird' | 'lantern' | 'kite' | 'seeds' | 'water' | 'boat'
let play: ((effect: Cue) => void) | undefined

export function sound(effect: Cue) {
  play?.(effect)
}

// Built on the first user gesture. No downloads, looping music or audio on page load.
export function openSoundscape() {
  const audio = new AudioContext()
  const mix = audio.createGain()
  mix.gain.value = 0
  mix.gain.linearRampToValueAtTime(.65, audio.currentTime + .65)
  mix.connect(audio.destination)
  const night = () => document.documentElement.dataset.theme === 'dark'

  // Two independent banks of rustling leaves. Very slow, offset gusts.
  const buffer = audio.createBuffer(1, audio.sampleRate * 4, audio.sampleRate)
  const noise = buffer.getChannelData(0)
  for (let i = 0; i < noise.length; ++i) noise[i] = Math.random() * 2 - 1
  for (const side of [-1, 1]) {
    const wind = audio.createBufferSource()
    wind.buffer = buffer
    wind.loop = true
    wind.playbackRate.value = 1 + side * .14
    const leaves = audio.createBiquadFilter()
    leaves.type = 'lowpass'
    leaves.frequency.value = 550
    leaves.Q.value = -5
    const breeze = audio.createOscillator()
    breeze.frequency.value = .09 + side * .026
    const depth = audio.createGain()
    depth.gain.value = 260
    breeze.connect(depth).connect(leaves.frequency)
    const pan = audio.createStereoPanner()
    pan.pan.value = side * .72
    const volume = audio.createGain()
    volume.gain.value = .17
    wind.connect(leaves).connect(volume).connect(pan).connect(mix)
    wind.start()
    breeze.start()
  }

  function note(start: number, end: number, delay: number, length: number, level: number, side = 0) {
    const t = audio.currentTime + delay
    const voice = audio.createOscillator()
    const volume = audio.createGain()
    const pan = audio.createStereoPanner()
    pan.pan.value = side
    voice.frequency.setValueAtTime(start, t)
    voice.frequency.exponentialRampToValueAtTime(end, t + length * .73)
    volume.gain.setValueAtTime(0, t)
    volume.gain.linearRampToValueAtTime(level, t + Math.min(.026, length * .2))
    volume.gain.exponentialRampToValueAtTime(.00001, t + length)
    voice.connect(volume).connect(pan).connect(mix)
    voice.start(t)
    voice.stop(t + length)
  }
  function birdsong(side: number) {
    const pitch = 1850 + Math.random() * 800
    note(pitch, pitch * 1.55, 0, .18, .026, side)
    note(pitch * 1.32, pitch * .79, .14, .21, .017, side)
    note(pitch, pitch * 1.42, .31, .12, .02, side)
    note(pitch, pitch * 1.38, .41, .16, .012, side)
  }
  let timer: number
  function wildlife() {
    const side = Math.random() * 1.7 - .85
    if (night()) {
      for (let i = 0; i < 5; i++) note(3860, 4090, i * .052, .058, .005, side)
    } else {
      birdsong(side)
    }
    timer = window.setTimeout(wildlife, (night() ? 2700 : 4900) + 3600 * Math.random())
  }
  let last = -1
  play = effect => {
    if (audio.currentTime - last < .28) return
    last = audio.currentTime
    switch (effect) {
      case 'bird': birdsong(-.66); break
      case 'boat':
        note(155, 72, 0, .64, .15, -.23)
        note(320, 580, .15, .21, .05, -.27)
        note(460, 700, .33, .2, .032, -.18)
        break
      case 'water':
        for (let i = 0; i < 8; ++i) {
          const pitch = 440 + Math.random() * 590
          note(pitch, pitch * 2, .4 + i * .128, .17, .028, .58)
        }
        break
      default: {
        const chord = effect === 'lantern' ? [587, 880, 1175, 1319, 1760] :
          effect === 'kite' ? [659, 880, 1175] : [880, 1175, 1319, 1760]
        chord.forEach((hz, i) => note(hz, hz, i * .15, 1.25, .046 / (1 + .3 * i), -.6 + .22 * i))
      }
    }
  }
  function visibility() {
    clearTimeout(timer)
    if (document.hidden) {
      void audio.suspend()
    } else {
      void audio.resume()
      timer = window.setTimeout(wildlife, 670)
    }
  }
  visibility()
  document.addEventListener('visibilitychange', visibility)
  return () => {
    play = undefined
    document.removeEventListener('visibilitychange', visibility)
    clearTimeout(timer)
    mix.gain.cancelScheduledValues(audio.currentTime)
    mix.gain.setTargetAtTime(0, audio.currentTime, .024)
    window.setTimeout(() => void audio.close(), 150)
  }
}
