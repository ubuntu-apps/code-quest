import { describe, expect, it } from 'vitest'
import { headersAtTop } from './cppHeaders'

describe('headersAtTop', () => {
  it('finds the library headers at the top, also between comments', () => {
    expect(headersAtTop('// A program\n#include <iostream>\n\n/* #include <map>\n*/\n#include <string> // text\n\nint main() {}')).toEqual(['iostream', 'string'])
  })

  it('stops at anything else, which could change what a header means', () => {
    expect(headersAtTop('#include <iostream>\n#define NDEBUG\n#include <cassert>\n')).toEqual(['iostream'])
    expect(headersAtTop('#include "shapes.h"\n#include <iostream>\n')).toEqual([])
    expect(headersAtTop('int main() {}\n#include <iostream>\n')).toEqual([])
  })

  it('leaves out what is in a comment', () => {
    expect(headersAtTop('// #include <map>\n#include <vector>')).toEqual(['vector'])
  })
})
