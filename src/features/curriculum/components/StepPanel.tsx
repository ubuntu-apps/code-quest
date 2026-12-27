import { useEffect, useRef, useState } from 'react'
import type { RuntimeAssertionTest } from '../content/types'
import type { Moment } from '../../languages/assembly/asmHarness'
import { CodeErrorPanel } from './CodeErrorPanel'

interface StepPanelProps {
  code: string
  /** What the challenge puts into the registers first. */
  setup?: string
  /** The challenge's tests: if they call a function, the first of these calls is shown. */
  tests?: RuntimeAssertionTest[]
}

const BASES = [
  ['Numbers', 10],
  ['Hex', 16],
  ['Bits', 2],
] as const

type Harness = typeof import('../../languages/assembly/asmHarness')

/**
 * A program one instruction at a time: which line is next, and what the registers and the memory
 * hold. The program starts again when the learner changes it.
 */
export function StepPanel({ code, setup, tests }: StepPanelProps) {
  const [harness, setHarness] = useState<Harness | null>(null)
  const [at, setAt] = useState<{ code: string; moment: Moment } | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [base, setBase] = useState<10 | 16 | 2>(10)
  const listing = useRef<HTMLOListElement>(null)

  useEffect(() => {
    let gone = false
    import('../../languages/assembly/asmHarness').then((loaded) => !gone && setHarness(loaded)).catch(() => undefined)
    return () => {
      gone = true
    }
  }, [])

  if (harness && at?.code !== code) setAt({ code, moment: harness.momentAfter(code, setup, 0, tests) })
  const moment = at?.code === code ? at.moment : null
  const line = moment?.line ?? null
  const done = moment?.done ?? null

  // Keeps the line in view, without moving the whole page.
  useEffect(() => {
    const list = listing.current
    const item = list?.children[(line ?? done ?? 1) - 1]
    if (!list || !(item instanceof HTMLElement)) return
    const top = item.offsetTop - list.offsetTop
    if (top < list.scrollTop + 24 || top > list.scrollTop + list.clientHeight - 48) list.scrollTop = top - list.clientHeight / 2
  }, [line, done])

  if (!harness || !moment) return null
  const go = (steps: number) => {
    setExpanded(false)
    setAt({ code, moment: harness.momentAfter(code, setup, steps, tests) })
  }
  const { start, steps, registers, memory, output, error, ended } = moment
  const changed = registers.find((register) => register.isNew)
  const said =
    steps === 0
      ? start && `${start}.`
      : error
        ? `The program stopped at line ${done}. ${error.title}.`
        : `Line ${done} is done.${changed ? ` ${changed.name} is now ${changed.value}.` : ''}${ended ? ' The program is over.' : ` Next is line ${line}.`}`

  return (
    <div className="cq-steps">
      <span className="cq-label">Step by step</span>
      <ol className="cq-steps-listing" ref={listing} aria-hidden>
        {code.split('\n').map((text, i) => (
          <li key={i} className={i + 1 === line ? 'cq-steps-next' : i + 1 === done ? 'cq-steps-done' : undefined}>
            {text || ' '}
          </li>
        ))}
      </ol>
      <div className="cq-row">
        <button type="button" className="cq-btn" onClick={() => go(steps + 1)} disabled={ended}>
          Step
        </button>
        <button type="button" className="cq-btn" onClick={() => go(steps - 1)} disabled={steps === 0}>
          Back
        </button>
        <button type="button" className="cq-btn" onClick={() => go(Infinity)} disabled={ended}>
          To the end
        </button>
        <button type="button" className="cq-btn" onClick={() => go(0)} disabled={steps === 0}>
          Start again
        </button>
      </div>
      {registers.length > 0 ? (
        <>
          <div className="cq-page-preview-bar">
            <span className="cq-label">Registers</span>
            <div className="cq-sandbox-snippets" role="group" aria-label="How to write the numbers">
              {BASES.map(([label, choice]) => (
                <button key={label} type="button" className={`cq-btn cq-btn--snippet${base === choice ? ' cq-btn--snippet-active' : ''}`} aria-pressed={base === choice} onClick={() => setBase(choice)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <dl className={`cq-steps-registers${base === 2 ? ' cq-steps-registers--wide' : ''}`}>
            {registers.map(({ name, value, number, isNew }) => (
              <div key={name} className={isNew ? 'cq-steps-new' : undefined}>
                <dt>{name}</dt>
                <dd>{base === 10 ? value : harness.inBase(number, base)}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : null}
      {memory.length > 0 ? (
        <>
          <span className="cq-label">Memory</span>
          {memory.map(({ name, cells }) => (
            <div key={name} className="cq-steps-memory">
              <span>{name}</span>
              {cells.map(({ value, isNew }, i) => (
                <span key={i} className={isNew ? 'cq-steps-cell cq-steps-new' : 'cq-steps-cell'}>
                  {value}
                </span>
              ))}
            </div>
          ))}
        </>
      ) : null}
      {output ? (
        <>
          <span className="cq-label">Printed so far</span>
          <pre className="cq-sandbox-output">{output}</pre>
        </>
      ) : null}
      {error && steps > 0 ? <CodeErrorPanel error={error} code={code} expanded={expanded} onToggleExpanded={() => setExpanded((v) => !v)} /> : null}
      <p className="cq-muted" role="status">
        {said}
      </p>
    </div>
  )
}
