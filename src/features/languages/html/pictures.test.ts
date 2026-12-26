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

  it('shows a picture in several sizes', () => {
    const code = '<picture>\n<source media="(min-width: 600px)" srcset="mountain.svg">\n<img srcset="beach-400.svg 400w,\n  beach-800.svg 800w, dog.svg 900w" sizes="100vw" src="beach-400.svg" alt="">\n</picture>'
    const page = new DOMParser().parseFromString(pageSource(code), 'text/html')
    const img = page.querySelector('img')!
    expect(img.getAttribute('srcset')).toMatch(/^data:image\/svg\+xml,\S+ 400w,\s+data:image\/svg\+xml,\S+ 800w, dog\.svg 900w$/)
    expect(decodeURIComponent(img.getAttribute('srcset')!)).toContain('>800</text>')
    expect(img.src).toMatch(/^data:/)
    expect(writtenAttribute(img, 'src')).toBe('beach-400.svg')
    expect(writtenAttribute(img, 'srcset')).toContain('beach-800.svg 800w')
    expect(writtenAttribute(page.querySelector('source')!, 'srcset')).toBe('mountain.svg')
    expect(img.getAttribute('sizes')).toBe('100vw')
  })

  it('are well-formed', () => {
    for (const name of [...PICTURE_NAMES, 'cat-400.svg', 'logo-1600.svg']) {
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
