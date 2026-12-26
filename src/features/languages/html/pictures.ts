/**
 * The pictures a learner's page can show. Pages may not load anything from the web, so these come
 * with the app: `<img src="cat.svg">` works as if the file lay next to the page.
 */
/** Drawn a bit larger than shown: the widest is 320 pixels, so that it fits on a phone. */
const picture = (width: number, height: number, shapes: string) =>
  `<svg xmlns='http://www.w3.org/2000/svg' width='${width * 0.8}' height='${height * 0.8}' viewBox='0 0 ${width} ${height}'>${shapes}</svg>`

const box = (color: string, x: number, y: number, width: number, height: number, round = 0) =>
  `<rect x='${x}' y='${y}' width='${width}' height='${height}' rx='${round}' fill='${color}'/>`
const circle = (color: string, x: number, y: number, r: number) => `<circle cx='${x}' cy='${y}' r='${r}' fill='${color}'/>`
const path = (color: string, d: string) => `<path d='${d}' fill='${color}'/>`
const line = (color: string, d: string, width = 4) => `<path d='${d}' fill='none' stroke='${color}' stroke-width='${width}' stroke-linecap='round'/>`

const PICTURES: Record<string, string> = {
  'cat.svg': picture(
    400,
    300,
    box('#fde68a', 0, 0, 400, 300) +
      path('#475569', 'M130 140 L125 55 L180 95 H220 L275 55 L270 140 Z') +
      circle('#475569', 200, 165, 85) +
      circle('#bef264', 168, 150, 14) + circle('#bef264', 232, 150, 14) + circle('#0f172a', 168, 150, 6) + circle('#0f172a', 232, 150, 6) +
      path('#fda4af', 'M190 178 H210 L200 190 Z') +
      line('#0f172a', 'M200 190 Q190 206 178 198 M200 190 Q210 206 222 198') +
      line('#e2e8f0', 'M150 182 L95 172 M150 192 L95 198 M250 182 L305 172 M250 192 L305 198', 3),
  ),
  'beach.svg': picture(
    400,
    300,
    box('#7dd3fc', 0, 0, 400, 300) + circle('#fde047', 320, 70, 34) + box('#0284c7', 0, 150, 400, 80) + box('#fcd34d', 0, 220, 400, 80) +
      line('#92400e', 'M130 130 V262', 6) + path('#ef4444', 'M50 150 A80 80 0 0 1 210 150 Z') + path('#ffffff', 'M104 150 A26 80 0 0 1 156 150 Z'),
  ),
  'mountain.svg': picture(
    400,
    300,
    box('#bae6fd', 0, 0, 400, 300) + path('#64748b', 'M20 260 L150 70 L280 260 Z') + path('#475569', 'M170 260 L280 110 L390 260 Z') +
      path('#ffffff', 'M150 70 L118 117 L140 130 L152 114 L166 130 L182 117 Z') + path('#ffffff', 'M280 110 L255 144 L272 155 L281 143 L292 155 L305 144 Z') + box('#4ade80', 0, 245, 400, 55),
  ),
  'cake.svg': picture(
    300,
    300,
    box('#fce7f3', 0, 0, 300, 300) + box('#a16207', 60, 160, 180, 80, 8) + box('#f9a8d4', 60, 140, 180, 40, 12) + box('#ffffff', 40, 240, 220, 12, 6) +
      box('#38bdf8', 144, 90, 12, 50) + path('#f97316', 'M150 58 Q166 78 150 90 Q134 78 150 58 Z'),
  ),
  'pizza.svg': picture(
    300,
    300,
    box('#dcfce7', 0, 0, 300, 300) + circle('#d97706', 150, 150, 115) + circle('#fde047', 150, 150, 98) +
      circle('#dc2626', 115, 110, 17) + circle('#dc2626', 185, 105, 17) + circle('#dc2626', 205, 170, 17) + circle('#dc2626', 145, 205, 17) + circle('#dc2626', 95, 170, 17) +
      circle('#16a34a', 150, 145, 9) + circle('#16a34a', 175, 205, 8),
  ),
  'coffee.svg': picture(
    300,
    300,
    box('#fef3c7', 0, 0, 300, 300) + line('#0f766e', 'M200 140 H224 A24 24 0 0 1 224 190 H200', 14) + path('#14b8a6', 'M80 125 H210 V195 A45 45 0 0 1 165 240 H125 A45 45 0 0 1 80 195 Z') +
      box('#78350f', 88, 125, 114, 12) + line('#a8a29e', 'M120 105 Q108 88 120 72 M145 105 Q133 88 145 72 M170 105 Q158 88 170 72', 5),
  ),
  'logo.svg': picture(80, 80, box('#4f46e5', 0, 0, 80, 80, 18) + path('#ffffff', 'M40 14 L48 33 L68 34 L52 47 L58 67 L40 56 L22 67 L28 47 L12 34 L32 33 Z')),
}

export const PICTURE_NAMES = Object.keys(PICTURES)

/** The same picture in three sizes, with its width written on it: `beach-400.svg`, `beach-800.svg`, `beach-1600.svg`. */
function pictureFor(name: string): string | undefined {
  if (Object.hasOwn(PICTURES, name)) return PICTURES[name]
  const [, base, width] = /^(\w+)-(400|800|1600)\.svg$/.exec(name) ?? []
  if (!base || !Object.hasOwn(PICTURES, `${base}.svg`)) return undefined
  const svg = PICTURES[`${base}.svg`]!
  const [w, h] = /viewBox='0 0 (\d+) (\d+)'/.exec(svg)!.slice(1).map(Number) as [number, number]
  // Where it stays visible when the picture is cut to a square or a strip.
  const label = `<g transform='translate(${w * 0.28} ${h * 0.68}) scale(${w / 400})'>${box('#000000', -37, -16, 74, 32, 6)}<text y='8' font-family='sans-serif' font-size='24' text-anchor='middle' fill='#ffffff'>${width}</text></g>`
  return svg.replace(/width='[\d.]+' height='[\d.]+'/, `width='${width}' height='${(Number(width) * h) / w}'`).replace('</svg>', `${label}</svg>`)
}

const address = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`

/** Where the learner's own `src` and `srcset` are kept, so that a test sees the names they wrote. */
const KEPT = 'data-cq-'

/** The app's pictures by name, for a page whose scripts may ask for them: all of them, and the other sizes that `code` names. */
export function picturesFor(code: string): Record<string, string> {
  const names = [...PICTURE_NAMES, ...(code.match(/\w+-(?:400|800|1600)\.svg/g) ?? [])]
  return Object.fromEntries(
    names.flatMap((name) => {
      const svg = pictureFor(name)
      return svg ? [[name, address(svg)]] : []
    }),
  )
}

/** Puts the pictures into the page's `<img>` and `<source>` tags. A name that isn't here stays, and shows no picture. */
export function withPictures(code: string): string {
  // Not into the scripts: there it could break a text (an interactive page looks after those itself).
  return code.replace(/(<script\b[\s\S]*?(?:<\/script|$))|((?:(?!<script\b)[\s\S])+)/gi, (_whole, script?: string, html?: string) => script ?? inHtml(html!))
}

function inHtml(html: string): string {
  return html
    .replace(/(<(?:img|source)\b[^<>]*?\s)srcset\s*=\s*(["'])([^"'<>]*)\2/gi, (whole, start: string, quote: string, list: string) => {
      const shown = list.replace(/[\w.-]+\.svg(?=[\s,]|$)/g, (name) => {
        const svg = pictureFor(name)
        return svg ? address(svg).replaceAll("'", '%27') : name
      })
      return shown === list ? whole : `${start}srcset=${quote}${shown}${quote} ${KEPT}srcset=${quote}${list}${quote}`
    })
    .replace(/(<img\b[^<>]*?\s)src\s*=\s*(["']?)([\w.-]+)\2(?=[\s/>])/gi, (whole, start: string, _quote, name: string) => {
      const svg = pictureFor(name)
      return svg ? `${start}src="${address(svg)}" ${KEPT}src="${name}"` : whole
    })
}

/** An attribute as the learner wrote it. */
export function writtenAttribute(element: Element, name: string): string | null {
  return (name === 'src' || name === 'srcset' ? element.getAttribute(KEPT + name) : null) ?? element.getAttribute(name)
}
