import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { GameEngine, type HudData } from './game/engine'
import type { TouchName } from './game/input'
import { setSound, sfx } from './game/sfx'
import { Icon, type IconName } from './Icons'
import pip from './art/hero.webp'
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

function TitleScreen({ start, guide, best }: { start: () => void; guide: () => void; best: number }) {
  return (
    <section className="title-screen absolute inset-0 overflow-hidden" aria-label="Main menu" onPointerMove={e => {
      if (e.pointerType !== 'mouse') return
      e.currentTarget.style.setProperty('--mx', `${e.clientX / window.innerWidth - .5}`)
      e.currentTarget.style.setProperty('--my', `${e.clientY / window.innerHeight - .5}`)
    }}>
      <img className="skylands" src={sky} alt="" fetchPriority="high" />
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
        <div className="actions">
          <Action primary label="Play" icon="play" onClick={start} />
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
      <p>Grab coins and reach each flag before time runs out.</p>
      <div className="guide-content">
        <div className="instructions">
          <div>Move <span><kbd><Icon name="left" /></kbd> <kbd><Icon name="right" /></kbd><span className="keys"> or <kbd>A</kbd> <kbd>D</kbd></span></span></div>
          <div>Jump <span><span className="keys"><kbd>Space</kbd> or <kbd>W</kbd> or </span><kbd><Icon name="jump" /></kbd></span></div>
          <div>Run <span>Hold <kbd className="keys">Shift</kbd><kbd className="tap">Run</kbd></span></div>
          <div>Pause <span><span className="keys"><kbd>P</kbd> or <kbd>Esc</kbd></span><kbd className="tap"><Icon name="pause" /></kbd></span></div>
        </div>
        <ul className="tips" style={{ '--frames': `url("${poses}")` } as CSSProperties}>
          <li>Hold jump to go higher. Jump again in midair to double-jump.</li>
          <li>Stomp Gloops. Dodge spikes and flying Wisps.</li>
          <li>Hit blocks from below. Green ones make Pip grow.</li>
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
        <div>World {hud.level}/{hud.levelCount}<span> &middot; {hud.levelName}</span></div>
        <div className="track" role="progressbar" aria-label="World progress" aria-valuenow={Math.round(hud.progress * 100)}>
          <span style={{ width: `${hud.progress * 100}%` }} /><Icon name="flag" />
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
  const [best, setBest] = useState(() => Number(readSetting('skyhop-best')) || 0)
  const [sound, setAudio] = useState(() => readSetting('skyhop-audio') !== 'off')
  const [fullscreen, setFullscreen] = useState(false)
  const [canExpand, setCanExpand] = useState(document.fullscreenEnabled)
  const state = hud?.state ?? 'ready'
  const title = state === 'ready'
  const playing = state === 'playing'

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

  function start() {
    setGuide(false)
    engine.current ??= new GameEngine(mount.current!, setHud)
    engine.current.startCampaign()
  }

  const pause = () => engine.current?.togglePause()
  const quit = () => engine.current?.quitToMenu()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || guide) return
      if ((e.code === 'KeyP' || e.code === 'Escape') && (playing || state === 'paused')) {
        e.preventDefault()
        pause()
      }
      if (e.code === 'Enter' && !(e.target instanceof HTMLButtonElement) && (title || state === 'gameover' || state === 'won')) {
        e.preventDefault()
        start()
      }
    }
    const onVisibility = () => { if (document.hidden && playing) pause() }
    window.addEventListener('keydown', onKey)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [state, guide, title, playing])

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
      {title && <TitleScreen best={best} start={start} guide={() => { sfx.unlock(); sfx.select(); setGuide(true) }} />}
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
      {hud && state === 'paused' && (
        <Dialog title="Paused" dismiss={pause}>
          <div className="close">{audioButton}</div>
          <p>World {hud.level} &middot; {hud.levelName}</p>
          <div className="result">{hud.score.toLocaleString()} points</div>
          <Action primary label="Resume" icon="play" onClick={pause} />
          <Action label="Main Menu" icon="home" onClick={quit} />
        </Dialog>
      )}
      {hud && state === 'levelclear' && (
        <Dialog title={`World ${hud.level} clear!`}>
          <p>Time bonus +{hud.bonus.toLocaleString()}</p>
          <div className="result">{hud.score.toLocaleString()} points</div>
          <div className="next-world" />
        </Dialog>
      )}
      {hud && (state === 'gameover' || state === 'won') && (
        <Dialog title={state === 'won' ? 'Summit reached!' : 'Game Over'}>
          <p>{state === 'won' ? 'You cleared all five worlds!' : `World ${hud.level} \u00b7 ${hud.levelName}`}</p>
          <div className="result">{hud.score.toLocaleString()} points</div>
          <p>Best: {best.toLocaleString()}</p>
          <Action primary label={state === 'won' ? 'Play again' : 'Retry'} icon="retry" onClick={start} />
          <Action label="Main Menu" icon="home" onClick={quit} />
        </Dialog>
      )}
    </main>
  )
}