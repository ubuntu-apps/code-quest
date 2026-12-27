/** What went wrong while a page's JavaScript ran, explained for learners. */
import type { FriendlyCodeError } from '../LanguagePack'
import { explainJsError } from '../javascript/jsErrors.ts'

export interface PageError {
  name: string
  message: string
  /** In the learner's code (from 1), when known. */
  line?: number
  /** A syntax error at the very end of the script: something is still open. */
  atEnd?: boolean
}

export function explainPageError({ atEnd, ...error }: PageError): FriendlyCodeError {
  const explained = explainJsError(error)
  const { name, message } = error
  if (name === 'SyntaxError' && atEnd) {
    return { ...explained, title: 'The script ends too soon', tip: 'Something is still open. Each { needs its }, and each ( its ). An addEventListener ends with }).' }
  }
  if (name === 'TypeError' && /\bnull\b/.test(message)) {
    return {
      ...explained,
      title: 'Element not found',
      tip: 'querySelector found nothing, so it gave null. Check the name in it: an id needs a #, a class needs a dot. The script also has to stand below the element.',
    }
  }
  if (name === 'SecurityError' || /sandboxed|insecure/.test(message)) {
    return { ...explained, title: 'Not allowed here', tip: 'Your page runs in a sealed box. It can\'t reach other pages, and cookies don\'t work in it. localStorage does.' }
  }
  if (name === 'QuotaExceededError') {
    return { ...explained, title: 'The storage is full', detail: 'There is no room for so much text in localStorage.', tip: 'Save less, or catch the error with try and catch.' }
  }
  if (name === 'EvalError') {
    return { ...explained, title: 'Not possible here', detail: 'A page here can\'t run text as JavaScript.', tip: 'Write the code itself, without quotes around it.' }
  }
  return explained
}

/** A loop that never ends, or a function that keeps calling itself. */
export const TOO_LONG: FriendlyCodeError = {
  title: 'Code took too long',
  detail: 'Your JavaScript kept running without a break, so it was stopped.',
  tip: 'Look for a loop that never ends. Something in it has to change, so that its condition becomes false.',
  errorType: 'Timeout',
}

/** The page opened another page, or itself again. */
export const LEFT: FriendlyCodeError = {
  title: 'The page went away',
  detail: 'Your JavaScript opened another page, or this one again. That isn\'t possible here, so it was stopped.',
  tip: 'Look for location or reload() in your script.',
  errorType: 'Left',
}

/** A form that sent itself. Shown as a note, because it is no error on a real site. */
export const FORM_SENT = 'The form was sent. On a real site, the page would now start again, and everything would be gone. event.preventDefault() stops that.'
