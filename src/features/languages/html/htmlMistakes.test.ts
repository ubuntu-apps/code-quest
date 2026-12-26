import { describe, expect, it } from 'vitest'
import { HtmlEditorLanguage, openElement } from './HtmlEditorLanguage'
import { findMistake } from './htmlMistakes'

/** Enough of a browser's CSS for these tests. The content check uses a real one. */
const css = {
  supports: (property: string, value: string) =>
    ['color', 'font-size', 'text-align', 'background', 'flex-direction'].includes(property) && (value === 'inherit' || /^(red|teal|center|column|\d+px|url\(.*\))$/.test(value)),
  validSelector: (selector: string) => !/^[.#]?\d|\.\.|,$/.test(selector),
}
const find = (code: string) => findMistake(code, css)
const inStyle = (rules: string) => find(`<style>\n${rules}\n</style>`)

describe('mistakes in HTML', () => {
  it('finds none in good pages', () => {
    for (const code of [
      '',
      'Just text, and 3 < 4',
      '<h1>Hi</h1>\n<p>One<br>two <strong>three</strong></p>',
      '<!doctype html>\n<html lang="en">\n<head><title>A</title></head>\n<body><img src="a.png" alt="A > B"></body>\n</html>',
      '<!-- <h1> --><p>ok</p>',
      '<svg><circle r="4" /></svg>',
      '<ul>\n  <li>a\n    <ul><li>b</li></ul>\n  </li>\n</ul>',
    ]) {
      expect(find(code), code).toBeNull()
    }
  })

  it.each([
    ['<h1>Hi\n<p>a</p>', '<h1> not closed', 1],
    ['<p>a</p>\n<h1>Hi<h1>', '<h1> not closed', 2],
    ['<h1>Hi</h2>', 'Nothing to close', 1],
    ['<p>a\n<h1>b</h1>', 'Paragraph not closed', 1],
    ['<ul>\n  <li>a\n</ul>', '<li> not closed', 2],
    ['<h1>a</h1\n<p>b</p>', 'A > is missing', 1],
    ['< h1>a</h1>', 'Space in a tag', 1],
    ['<hedding>a</hedding>', 'Unknown element', 1],
    ['<p class="a>b</p>', 'Quote not closed', 1],
    ['a<br></br>', 'Nothing to close', 1],
    ['<style>h1 { color: red; }\n<h1>a</h1>', '<style> not closed', 1],
    ['<!-- a', 'Comment not closed', 1],
  ])('%j: %s in line %i', (code, title, line) => {
    expect(find(code)).toMatchObject({ title, line })
  })

  it('writes messages as plain text', () => {
    const mistake = find('<h1>Hi')!
    expect(mistake.detail).toBe('<h1> has no </h1>.')
    expect(mistake.tip).toBe('<h1> has no </h1>. The closing tag has a “/” before the name.')
  })
})

describe('mistakes in CSS', () => {
  it('finds none in good rules', () => {
    for (const rules of [
      '',
      'h1 { color: red; }',
      'h1, .a:hover { color: red; font-size: 20px }',
      '/* h1 { */ p { color: red; }',
      '@media (max-width: 500px) {\n  p { flex-direction: column; }\n}',
      ':root { --main: whatever; }\np { color: var(--main); }',
      'p { background: url(data:image/png;base64,aa==); }',
      '@keyframes a { from { color: red; } 50% { color: teal; } }',
    ]) {
      expect(inStyle(rules), rules).toBeNull()
    }
  })

  // The rules start in line 2.
  it.each([
    ['h1 {\n  color: red\n  font-size: 20px;\n}', 'A ; is missing', 3],
    ['h1 { color: red font-size: 20px; }', 'A ; is missing', 2],
    ['h1 {\n  color red;\n}', 'A : is missing', 3],
    ['h1 {\n  color: red;', 'A } is missing', 2],
    ['h1 {\n  color: red;\np {\n  color: red;\n}', 'A } is missing', 4],
    ['h1 { color: red; }\n}', 'One } too many', 3],
    ['h1 color: red;', 'A { is missing', 2],
    ['h1 { colour: red; }', 'Unknown property', 2],
    ['h1 { color: rde; }', 'Value not understood', 2],
    ['h1 { font-size: 20 px; }', 'Value not understood', 2],
    ['h1 { color: ; }', 'A value is missing', 2],
    ['.1a { color: red; }', 'Selector not understood', 2],
    ['@media (max-width: 500px) {\n  p { color: red; }', 'A } is missing', 2],
  ])('%j: %s in line %i', (rules, title, line) => {
    expect(inStyle(rules)).toMatchObject({ title, line })
  })
})

describe('the editor', () => {
  it('knows which element is open', () => {
    expect(openElement('<ul>\n  <li>a</li>\n  <li>b')).toBe('li')
    expect(openElement('<p>a<br>b')).toBe('p')
    expect(openElement('<p>a</p>')).toBeNull()
    expect(openElement('<style>\n  h1 {')).toBe('style')
  })

  it('is made without a language too', () => {
    expect(new HtmlEditorLanguage().completionSource()).toBeTypeOf('function')
  })
})
