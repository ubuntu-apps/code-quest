import { describe, expect, it } from 'vitest'
import { pageSource } from './pageFrame.ts'

describe('pageSource', () => {
  it('lets the rules for the target of a link look for the mark that jumpTo sets', () => {
    const page = pageSource('<style>.a:target { color: red; } main:not(:has(:target)) p { color: blue; }</style>')
    expect(page).toContain('.a[data-cq-target] { color: red; }')
    expect(page).toContain('main:not(:has([data-cq-target])) p')
  })

  it('leaves :target-within and the text of the page alone', () => {
    const page = pageSource('<style>p:target-within { color: red; }</style>\n<code>:target</code>')
    expect(page).toContain('p:target-within')
    expect(page).toContain('<code>:target</code>')
  })
})
