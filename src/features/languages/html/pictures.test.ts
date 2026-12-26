import { describe, expect, it } from 'vitest'
import { pageSource } from './pageFrame'
import { PICTURE_NAMES, withPictures, writtenAttribute } from './pictures'

const image = (code: string) => new DOMParser().parseFromString(pageSource(code), 'text/html').querySelector('img')!

describe('pictures in a page', () => {
  it('shows each picture, however its tag is written', () => {
    for (const name of PICTURE_NAMES) {
      for (const code of [`<img src="${name}" alt="A > B">`, `<img alt='' src='${name}'>`, `<IMG\n  width="80"\n  src = ${name}>`, `<img src="${name}"/>`]) {
        expect(image(code).src, code).toMatch(/^data:image\/svg\+xml,/)
        expect(writtenAttribute(image(code), 'src'), code).toBe(name)
      }
    }
  })

  it('are well-formed', () => {
    for (const name of PICTURE_NAMES) {
      const svg = decodeURIComponent(image(`<img src="${name}">`).src.split(',').slice(1).join(','))
      expect(new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror'), name).toBeNull()
    }
  })

  it('leaves everything else alone', () => {
    for (const code of ['<img src="dog.svg" alt="">', '<img src="constructor">', '<p>cat.svg</p>', '<a href="cat.svg">src="cat.svg"</a>', '<img alt="src=cat.svg">']) {
      expect(withPictures(code)).toBe(code)
    }
    expect(writtenAttribute(image('<img src="dog.svg">'), 'src')).toBe('dog.svg')
  })
})
