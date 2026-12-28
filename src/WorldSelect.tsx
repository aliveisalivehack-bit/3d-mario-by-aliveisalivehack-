import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { islands, vistas } from './game/images'
import { stages, worlds } from './game/worlds'
import { sfx } from './game/sfx'
import sky from './art/cloud-steps.webp'

interface MapProps {
  onBack: () => void
  play: (index: number) => void
  cleared: number[]
}

export function WorldSelect({ onBack, play, cleared }: MapProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const list = useRef<HTMLDivElement>(null)
  const overview = selected === null
  const courses = stages.filter(item => item.world === selected)

  function open(world: number | null) {
    sfx.select()
    setSelected(world)
  }

  function change(direction: number) {
    if (selected !== null) open((selected - 1 + direction + worlds.length) % worlds.length + 1)
  }

  function back() {
    if (overview) onBack()
    else open(null)
  }

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return
      if (e.key === 'Escape') {
        e.preventDefault()
        back()
        return
      }
      const buttons = Array.from(list.current!.querySelectorAll('button'))
      if (/^[1-8]$/.test(e.key)) {
        buttons[Number(e.key) - 1]?.click()
        return
      }
      if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
        buttons[0]?.click()
        return
      }
      if (!e.key.startsWith('Arrow')) return
      e.preventDefault()
      const horizontal = e.key === 'ArrowRight' || e.key === 'ArrowLeft'
      const direction = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1
      if (!overview && horizontal) {
        change(direction)
        return
      }
      const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
      const columns = getComputedStyle(list.current!).gridTemplateColumns.split(' ').length
      const step = horizontal ? 1 : columns
      buttons[i < 0 ? 0 : (i + direction * step + buttons.length) % buttons.length].focus()
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  })

  return (
    <section className={`world-screen absolute inset-0 ${overview ? 'overview' : 'courses'}`} aria-label="World Select">
      <img className="map-sky" key={`sky-${selected}`} src={overview ? sky : vistas[selected - 1]} alt="" />
      <button type="button" className="round-button map-back" onClick={back}
        aria-label={overview ? 'Main Menu' : 'Back to World Select'}>
        <Icon name={overview ? 'home' : 'left'} />
      </button>
      {overview ? (
        <>
          <div className="map-heading">
            <h2>World <em>Select</em></h2>
            <p><Icon name="star" /> {cleared.length} / {stages.length} stages cleared</p>
          </div>
          <div className="map-grid" ref={list}>
            {worlds.map(({ name }, w) => {
              const finished = stages.filter(stage => stage.world === w + 1).every(stage => cleared.includes(stage.index))
              return (
                <button key={name} type="button" className="map-island" aria-label={`World ${w + 1}: ${name}${finished ? ', cleared' : ''}`}
                  onClick={() => open(w + 1)}>
                  <img src={islands[w]} alt="" />
                  <span className="island-label"><strong>{w + 1}</strong>{name}{finished && <Icon name="crown" />}</span>
                </button>
              )
            })}
          </div>
        </>
      ) : (
        <div className="course-view" key={selected}>
          <div className="map-heading" aria-live="polite">
            <p>World {selected}</p>
            <h2>{worlds[selected - 1].name}</h2>
          </div>
          <div className="island-preview">
            <button type="button" className="round-button" aria-label="Previous world" onClick={() => change(-1)}><Icon name="left" /></button>
            <img src={islands[selected - 1]} alt="" />
            <button type="button" className="round-button" aria-label="Next world" onClick={() => change(1)}><Icon name="right" /></button>
          </div>
          <div className="course-list" ref={list}>
            {courses.map(stage => (
              <button key={stage.index} type="button" className={`course-button ${stage.castle ? 'castle' : ''}`}
                aria-label={`${stage.id} ${stage.name}${cleared.includes(stage.index) ? ', cleared' : ''}`}
                onClick={() => play(stage.index)}>
                <strong>{stage.id}</strong>
                {stage.name}
                {cleared.includes(stage.index) ? <span className="complete"><Icon name="check" /></span> : <Icon name={stage.castle ? 'castle' : 'play'} />}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}