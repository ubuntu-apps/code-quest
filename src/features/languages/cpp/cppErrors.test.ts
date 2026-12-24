import { describe, expect, it } from 'vitest'
import { firstError } from '../c/cHarness'
import { explainCppError, typeName } from './cppErrors'

describe('C++ errors', () => {
  it.each([
    ["use of undeclared identifier 'cout'; did you mean 'std::cout'?", 'std:: is missing'],
    ["no member named 'sort' in namespace 'std'; did you mean 'qsort'?", 'Not found in std'],
    ["no viable conversion from 'int' to 'std::string' (aka 'basic_string<char>')", "Types don't match"],
    ["invalid operands to binary expression ('std::string' (aka 'basic_string<char>') and 'int')", "Text and number can't be added"],
    ["invalid operands to binary expression ('const char[2]' and 'const char[2]')", "Two texts in quotes can't be added"],
    ["invalid operands to binary expression ('ostream' (aka 'basic_ostream<char>') and 'P')", "cout can't show this type"],
    ["invalid operands to binary expression ('ostream' (aka 'basic_ostream<char>') and 'int')", 'std::cout needs <<'],
    ["call to implicitly-deleted copy constructor of 'unique_ptr<int>'", "This can't be copied"],
    ["'b' is a private member of 'Account'", 'This is private'],
    ["'this' argument to member function 'get' has type 'const Account', but function is not marked const", "The function isn't const"],
    ["variable type 'Shape' is an abstract class", 'The class is abstract'],
    ["no matching constructor for initialization of 'Account'", 'No such constructor'],
    ["no matching function for call to 'total'", "The values don't fit this function"],
    ["expected ';' after struct", 'Missing semicolon'],
    ['undefined symbol: area(int, int)', 'Function has no code'],
  ])('explains %s', (message, title) => {
    expect(explainCppError({ stage: 'compile', message }).title).toBe(title)
  })

  it('leaves out the long names behind short ones', () => {
    expect(explainCppError({ stage: 'compile', message: "no viable conversion from 'int' to 'std::string' (aka 'basic_string<char>')" }).detail).toBe("error: no viable conversion from 'int' to 'std::string'")
    expect(explainCppError({ stage: 'compile', message: "no member named 'sort' in namespace 'std'; did you mean 'qsort'?" }).detail).not.toContain('qsort')
  })

  it('finds the learner’s line for an error inside the library', () => {
    const messages = [
      '/include/c++/v1/__algorithm/sort.h:9:5: error: invalid operands [-Wx]',
      '/include/c++/v1/__algorithm/sort.h:20:5: note: in instantiation of function template specialization requested here',
      'main.cpp:7:3: note: in instantiation of function template specialization requested here',
    ]
    expect(firstError(messages)).toEqual({ line: 7, column: 3, message: 'invalid operands' })
  })

  it('writes type names as people do', () => {
    expect(['St13runtime_error', '9NotEnough', 'N4bank9NotEnoughE', 'i', 'NSt3__212basic_stringIcEE'].map(typeName)).toEqual(['std::runtime_error', 'NotEnough', 'bank::NotEnough', 'int', 'std::string'])
  })
})
