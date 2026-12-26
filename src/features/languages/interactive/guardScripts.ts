/**
 * Reads the scripts of a learner's page before they run: finds the first mistake in them, and puts a
 * call to `_cqGo()` into every loop and function. A page shares the app's thread in some browsers, so
 * a loop that never ends would freeze the app; `_cqGo` (inside.js) stops it instead.
 *
 * Nothing it adds contains a line break, so line numbers stay the same.
 */
import { parse, type Node } from 'acorn'
import type { FriendlyCodeError } from '../LanguagePack'
import { explainPageError } from './pageErrors.ts'

export const GUARD = '_cqGo'

/** A `<script>` that the browser would run: where its code starts and ends. */
interface Script {
  /** Just after `<script`. */
  tag: number
  from: number
  to: number
  module: boolean
}

const attribute = (tag: string, name: string) => new RegExp(`\\s${name}\\s*=\\s*["']?([^"'\\s>]*)`, 'i').exec(tag)?.[1]

function scriptsIn(code: string): Script[] {
  const scripts: Script[] = []
  const found = /<!--[\s\S]*?-->|<style\b[\s\S]*?<\/style|(<script\b)([^>]*)>([\s\S]*?)<\/script\s*>/gi
  let m: RegExpExecArray | null
  while ((m = found.exec(code)) !== null) {
    if (m[1] === undefined) continue
    const type = attribute(m[2]!, 'type')?.toLowerCase() ?? ''
    if (type && type !== 'module' && !/javascript/.test(type)) continue
    const tag = m.index + m[1].length
    const from = tag + m[2]!.length + 1
    scripts.push({ tag, from, to: from + m[3]!.length, module: type === 'module' })
  }
  return scripts
}

type Mistake = FriendlyCodeError & { line: number }

function place(code: string, at: number): { line: number; column: number } {
  const before = code.slice(0, at).split('\n')
  return { line: before.length, column: before[before.length - 1]!.length + 1 }
}

function parseScript(code: string, { from, to, module }: Script): Node {
  return parse(code.slice(from, to), { ecmaVersion: 'latest', sourceType: module ? 'module' : 'script' })
}

/** The first thing in the page's scripts that can't work, or null. */
export function findScriptMistake(code: string): Mistake | null {
  const scripts = scriptsIn(code)
  for (const script of scripts) {
    if (attribute(code.slice(script.tag, script.from), 'src') !== undefined) {
      return {
        title: 'This script can\'t load',
        detail: 'A page here can\'t load a script from somewhere else.',
        tip: 'Write the JavaScript between <script> and </script>.',
        ...place(code, script.tag),
      }
    }
    try {
      parseScript(code, script)
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error
      const { pos } = error as SyntaxError & { pos: number }
      const { line, column } = place(code, script.from + pos)
      const message = error.message.replace(/ \(\d+:\d+\)$/, '')
      return { ...explainPageError({ name: 'SyntaxError', message, atEnd: pos >= code.slice(script.from, script.to).trimEnd().length }), line, column }
    }
  }
  // Blanked out, so that every place stays the same.
  let markup = code.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, ' '))
  for (const { from, to } of scripts) markup = markup.slice(0, from) + markup.slice(from, to).replace(/[^\n]/g, ' ') + markup.slice(to)
  const handler = /<[a-z][\w-]*(?:\s+[\w-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*?\s+(on[a-z]+)\s*=/i.exec(markup)
  if (!handler) return null
  const name = handler[1]!.toLowerCase()
  return {
    title: `${name} in a tag`,
    detail: `JavaScript inside a tag, such as ${name}="…", doesn't run here.`,
    tip: `Find the element in your script, and use addEventListener("${name.slice(2)}", …). That keeps the page and its JavaScript apart.`,
    ...place(code, handler.index + handler[0].lastIndexOf(handler[1]!)),
  }
}

/** The page with guarded scripts. Only scripts with this nonce may run, so the others never do. */
export function guardPage(code: string, nonce: string): string {
  let out = ''
  let last = 0
  for (const script of scriptsIn(code)) {
    out += `${code.slice(last, script.tag)} nonce="${nonce}"${code.slice(script.tag, script.from)}${guard(code.slice(script.from, script.to), parseScript(code, script))}`
    last = script.to
  }
  return out + code.slice(last)
}

type AnyNode = Node & Record<string, unknown>

const isNode = (value: unknown): value is AnyNode => typeof value === 'object' && value !== null && typeof (value as Node).type === 'string'

function guard(code: string, program: Node): string {
  const added: { at: number; text: string }[] = []
  const add = (at: number, text: string) => added.push({ at, text })

  const visit = (node: AnyNode): void => {
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.filter(isNode).forEach(visit)
      else if (isNode(value)) visit(value)
    }
    // After the parts inside, so that what closes inside comes first where both end at the same place.
    const body = node.body
    if (!isNode(body)) return
    if (/^(For|ForIn|ForOf|While|DoWhile)Statement$/.test(node.type)) {
      if (body.type === 'BlockStatement') add(body.start + 1, `${GUARD}();`)
      else {
        add(body.start, `{${GUARD}();`)
        add(body.end, '}')
      }
    } else if (/^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/.test(node.type)) {
      if (body.type !== 'BlockStatement') {
        add(body.start, `(${GUARD}(),`)
        add(body.end, ')')
        return
      }
      // 'use strict' only counts at the very start.
      const directives = (body.body as AnyNode[]).filter((statement) => typeof statement.directive === 'string')
      const lastOne = directives[directives.length - 1]
      add(lastOne ? lastOne.end : body.start + 1, `${lastOne ? ';' : ''}${GUARD}();`)
    }
  }
  visit(program as AnyNode)

  let out = ''
  let last = 0
  // Sorting keeps the order of what stands at the same place.
  for (const { at, text } of added.sort((a, b) => a.at - b.at)) {
    out += code.slice(last, at) + text
    last = at
  }
  return out + code.slice(last)
}
