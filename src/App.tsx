import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { GameEngine, type HudData, type StageStart } from './game/engine'
import type { TouchName } from './game/input'
import { setSound, sfx } from './game/sfx'
import { stages, worlds } from './game/worlds'
import { Icon, type IconName } from './Icons'
import { WorldSelect } from './WorldSelect'
import './worlds.css'
import pip from './art/hero.webp'
import castle from './art/sky-castle.webp'
import keeper from './art/keeper.webp'
import sky from './art/skylands.webp'
import wordmark from './art/wordmark.webp'
import coin from './art/star.webp'
import poses from './art/poses.webp'
import leftCoin from './art/gold-a.webp'
import rightCoin from './art/gold-b.webp'

function readSetting(key: string) {
  try { return localStorage.getItem(key) } catch { return null }
}

function saveSetting(key: string, value: string) {
  try { localStorage.setItem(key, value) } catch { /* Storage can be disabled in private tabs. */ }
}

type Command = { icon: IconName; label: string; onClick: () => void }

interface Progress {
  cleared: number[]
  resume: StageStart | null
}

function readProgress(): Progress {
  const empty: Progress = { cleared: [], resume: null }
  try {
    const stored = readSetting('skyhop-progress')
    if (!stored) return empty
    const saved = JSON.parse(stored) as Progress
    if (!Array.isArray(saved?.cleared)) return empty
    const cleared = stages.map(s => s.index).filter(i => saved.cleared.includes(i))
    const next = saved.resume
    const valid = next && Number.isInteger(next.index) && stages[next.index] && Number.isSafeInteger(next.score) && next.score >= 0 &&
      [1, 2, 3].includes(next.lives) && typeof next.big === 'boolean'
    return { cleared, resume: valid ? next : null }
  } catch { return empty }
}

function RoundButton({ icon, label, onClick }: Command) {
  return (
    <button type="button" aria-label={label} title={label} className="round-button" onClick={e => {
      e.currentTarget.blur()
      onClick()
    }}><Icon name={icon} /></button>
  )
}

function Action({ icon, label, onClick, primary = false }: Command & { primary?: boolean }) {
  return (
    <button type="button" className={`action ${primary ? 'primary' : 'secondary'}`} onClick={onClick}>
      <Icon name={icon} /><span>{label}</span>
    </button>
  )
}

function TitleScreen({ start, guide, select, best, resume }: {
  start: () => void; guide: () => void; select: () => void; best: number; resume: boolean
}) {
  return (
    <section className="title-screen absolute inset-0 overflow-hidden" aria-label="Main menu" onPointerMove={e => {
      if (e.pointerType !== 'mouse') return
      e.currentTarget.style.setProperty('--mx', `${e.clientX / window.innerWidth - .5}`)
      e.currentTarget.style.setProperty('--my', `${e.clientY / window.innerHeight - .5}`)
    }}>
      <img className="skylands" src={sky} alt="" fetchPriority="high" />
      <div className="sky-castle" aria-hidden="true"><img src={castle} alt="" /></div>
      <div className="flight" aria-hidden="true">
        <div className="landing" />
        <img src={pip} className="pilot" alt="" fetchPriority="high" />
      </div>
      <div className="treasure" aria-hidden="true">
        {[leftCoin, rightCoin, rightCoin].map((src, i) => <div key={i} className={`token token-${i}`}><img src={src} alt="" /><i /></div>)}
        <i className="glint glint-a" /><i className="glint glint-b" /><i className="glint glint-c" />
      </div>
      <div className="title-menu flex flex-col items-center">
        <h1><img className="logo" src={wordmark} alt="Skyhop" fetchPriority="high" /></h1>
        <div className={`actions${resume ? ' returning' : ''}`}>
          <Action primary label={resume ? 'Continue' : 'Play'} icon="play" onClick={start} />
          <Action label="World Select" icon="castle" onClick={select} />
          <Action label="How to Play" icon="pad" onClick={guide} />
        </div>
      </div>
      {best > 0 && <div className="best"><Icon name="trophy" />Best: {best.toLocaleString()}</div>}
    </section>
  )
}

function Dialog({ title, dismiss, children }: { title: string; dismiss?: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    el.querySelector<HTMLButtonElement>('.primary')?.focus({ preventScroll: true })
    return () => el.close()
  }, [])
  return (
    <dialog ref={ref} className="game-dialog" aria-labelledby="dialog-title" onCancel={e => {
      e.preventDefault()
      dismiss?.()
    }}>
      <h2 id="dialog-title">{title}</h2>
      {children}
    </dialog>
  )
}

function Guide({ close, start }: { close: () => void; start: () => void }) {
  return (
    <Dialog title="How to Play" dismiss={close}>
      <div className="close"><RoundButton icon="close" label="Close" onClick={close} /></div>
      <p>Race to three flags, then take on the castle in each of the eight worlds.</p>
      <div className="guide-content">
        <div className="instructions">
          <div>Move <span><kbd><Icon name="left" /></kbd> <kbd><Icon name="right" /></kbd><span className="keys"> or <kbd>A</kbd> <kbd>D</kbd></span></span></div>
          <div>Jump <span><span className="keys"><kbd>Space</kbd> or <kbd>W</kbd> or </span><kbd><Icon name="jump" /></kbd></span></div>
          <div>Run <span>Hold <kbd className="keys">Shift</kbd><kbd className="tap">Run</kbd></span></div>
          <div>Pause <span><span className="keys"><kbd>P</kbd> or <kbd>Esc</kbd></span><kbd className="tap"><Icon name="pause" /></kbd></span></div>
        </div>
        <ul className="tips" style={{ '--frames': `url("${poses}")` } as CSSProperties}>
          <li>Hold jump to go higher. Jump again in midair to double-jump.</li>
          <li>Stomp Gloops. Dodge spikes, fireballs and flying Wisps.</li>
          <li>Hit blocks from below. Green ones make Pip grow.</li>
          <li className="keeper-tip"><img src={keeper} alt="" />Stomp the keeper's crown to open the castle gate.</li>
        </ul>
      </div>
      <Action primary icon="play" label="Play" onClick={start} />
    </Dialog>
  )
}

function TouchPad({ onChange }: { onChange: (key: TouchName, down: boolean) => void }) {
  function button(name: TouchName, icon?: IconName) {
    return (
      <button className={`touch-control ${name}`} type="button" aria-label={name === 'left' || name === 'right' ? `Move ${name}` : name}
        onPointerDown={e => {
          e.preventDefault()
          e.currentTarget.setPointerCapture(e.pointerId)
          onChange(name, true)
        }}
        onPointerCancel={() => onChange(name, false)} onPointerUp={() => onChange(name, false)}
        onLostPointerCapture={() => onChange(name, false)} onContextMenu={e => e.preventDefault()}>
        {icon ? <Icon name={icon} /> : 'Run'}
      </button>
    )
  }
  return (
    <div className="touch-pad">
      <div>{button('left', 'left')}{button('right', 'right')}</div>
      <div>{button('run')}{button('jump', 'jump')}</div>
    </div>
  )
}

function Hud({ hud }: { hud: HudData }) {
  const stage = stages[hud.index]
  return (
    <div className="hud pointer-events-none absolute inset-0">
      <div className="game-stats">
        <div className="score-group">
          <span className="hearts" aria-label={`${hud.lives} lives`}>
            {[0, 1, 2].map(i => <span key={i} className={i >= hud.lives ? 'lost' : ''}><Icon name="heart" /></span>)}
          </span>
          <span aria-label={`Score ${hud.score}`}>{String(hud.score).padStart(6, '0')}</span>
        </div>
        <div className="coin-count"><img src={coin} alt="Coins" />{hud.coins}<small>/{hud.totalCoins}</small></div>
      </div>
      <div className="level">
        <div>World {stage.id}<span> &middot; {stage.name}</span></div>
        <div className="track" role="progressbar" aria-label="Stage progress" aria-valuenow={Math.round(hud.progress * 100)}>
          <span style={{ width: `${hud.progress * 100}%` }} /><Icon name={stage.castle ? 'castle' : 'flag'} />
        </div>
      </div>
      <div className={`clock ${hud.time <= 15 ? 'urgent' : ''}`}><Icon name="timer" />{Math.floor(hud.time / 60)}:{String(hud.time % 60).padStart(2, '0')}</div>
      {hud.message && <div className="event" role="status" key={hud.message}>{hud.message}</div>}
    </div>
  )
}

export default function App() {
  const mount = useRef<HTMLDivElement>(null)
  const engine = useRef<GameEngine | null>(null)
  const [hud, setHud] = useState<HudData | null>(null)
  const [guide, setGuide] = useState(false)
  const [map, setMap] = useState(false)
  const [progress, setProgress] = useState(readProgress)
  const [best, setBest] = useState(() => Number(readSetting('skyhop-best')) || 0)
  const [sound, setAudio] = useState(() => readSetting('skyhop-audio') !== 'off')
  const [fullscreen, setFullscreen] = useState(false)
  const [canExpand, setCanExpand] = useState(document.fullscreenEnabled)
  const state = hud?.state ?? 'ready'
  const title = state === 'ready'
  const playing = state === 'playing'
  const stage = hud && stages[hud.index]

  useEffect(() => {
    const onFullscreen = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFullscreen)
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreen)
      engine.current?.dispose()
      engine.current = null
    }
  }, [])

  useEffect(() => {
    setSound(sound)
    saveSetting('skyhop-audio', sound ? 'on' : 'off')
  }, [sound])

  useEffect(() => {
    if (hud && hud.score > best) {
      saveSetting('skyhop-best', String(hud.score))
      setBest(hud.score)
    }
  }, [hud, best])

  useEffect(() => {
    if (hud?.state !== 'levelclear') return
    setProgress(previous => {
      const cleared = previous.cleared.includes(hud.index) ? previous.cleared : [...previous.cleared, hud.index]
      return { cleared, resume: hud.next }
    })
  }, [hud?.state, hud?.index, hud?.next])

  useEffect(() => {
    saveSetting('skyhop-progress', JSON.stringify(progress))
  }, [progress])

  function play(entry: Partial<StageStart>) {
    setGuide(false)
    setMap(false)
    engine.current ??= new GameEngine(mount.current!, setHud)
    engine.current.startCampaign(entry)
  }

  function openMap() {
    if (!title) engine.current?.quitToMenu()
    sfx.unlock()
    sfx.select()
    setMap(true)
  }

  const start = () => play(progress.resume ?? { index: 0 })
  const pause = () => engine.current?.togglePause()
  const quit = () => engine.current?.quitToMenu()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || guide || map) return
      if ((e.code === 'KeyP' || e.code === 'Escape') && (playing || state === 'paused')) {
        e.preventDefault()
        pause()
      }
      if (e.code === 'Enter' && !(e.target instanceof HTMLButtonElement) && (title || state === 'gameover' || state === 'won')) {
        e.preventDefault()
        if (state === 'gameover') engine.current?.retry()
        else start()
      }
    }
    const onVisibility = () => { if (document.hidden && playing) pause() }
    window.addEventListener('keydown', onKey)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [state, guide, title, playing, map, progress.resume])

  const audioButton = <RoundButton label={sound ? 'Mute sound' : 'Enable sound'} icon={sound ? 'sound' : 'silent'} onClick={() => {
    setAudio(!sound)
    if (!sound && state !== 'paused') {
      sfx.unlock()
      sfx.select()
    }
  }} />

  return (
    <main className="game fixed inset-0 touch-none select-none overflow-hidden">
      <div ref={mount} className="absolute inset-0" aria-hidden="true" />
      {title && !map && <TitleScreen best={best} start={start} resume={!!progress.resume} select={openMap}
        guide={() => { sfx.unlock(); sfx.select(); setGuide(true) }} />}
      {title && map && <WorldSelect onBack={() => setMap(false)} play={index => play({ index })} cleared={progress.cleared} />}
      {hud && !title && <Hud hud={hud} />}
      {(title || playing) && (
        <div className={`tools ${title ? '' : 'in-game'}`}>
          {audioButton}
          {title && canExpand && <RoundButton label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'} icon={fullscreen ? 'contract' : 'expand'} onClick={async () => {
            try {
              if (document.fullscreenElement) await document.exitFullscreen()
              else await document.documentElement.requestFullscreen()
            } catch {
              setCanExpand(false)
            }
          }} />}
          {playing && <RoundButton label="Pause" icon="pause" onClick={pause} />}
        </div>
      )}
      {playing && <TouchPad onChange={(key, down) => engine.current?.input.setTouch(key, down)} />}
      {guide && <Guide start={start} close={() => setGuide(false)} />}
      {hud && stage && state === 'paused' && (
        <Dialog title="Paused" dismiss={pause}>
          <div className="close">{audioButton}</div>
          <p>World {stage.id} &middot; {stage.name}</p>
          <div className="result">{hud.score.toLocaleString()} points</div>
          <Action primary label="Resume" icon="play" onClick={pause} />
          <Action label="World Select" icon="map" onClick={openMap} />
          <Action label="Main Menu" icon="home" onClick={quit} />
        </Dialog>
      )}
      {hud && stage && state === 'levelclear' && (
        <Dialog title={stage.castle ? `World ${stage.world} clear!` : `Stage ${stage.id} clear!`}>
          {stage.castle && <div className="castle-clear"><Icon name="crown" /> {stage.name}</div>}
          <p>Time bonus +{hud.bonus.toLocaleString()}</p>
          <div className="result">{hud.score.toLocaleString()} points</div>
          {hud.next && <p>Next: {stages[hud.next.index].id} &middot; {stages[hud.next.index].name}</p>}
          <Action primary label={hud.next ? 'Next' : 'Finish'} icon="play" onClick={() => engine.current?.nextStage()} />
          <div className="next-world" aria-hidden="true" />
        </Dialog>
      )}
      {hud && stage && (state === 'gameover' || state === 'won') && (
        <Dialog title={state === 'won' ? 'Castle conquered!' : 'Game Over'}>
          <p>{state === 'won'
            ? progress.cleared.length === stages.length ? `You cleared all ${worlds.length} worlds!` : 'You beat the final keeper!'
            : `World ${stage.id} \u00b7 ${stage.name}`}</p>
          <div className="result">{hud.score.toLocaleString()} points</div>
          <p>Best: {best.toLocaleString()}</p>
          <Action primary label={state === 'won' ? 'Play again' : 'Retry'} icon="retry"
            onClick={() => state === 'won' ? play({ index: 0 }) : engine.current?.retry()} />
          <Action label="World Select" icon="map" onClick={openMap} />
          <Action label="Main Menu" icon="home" onClick={quit} />
        </Dialog>
      )}
    </main>
  )
}