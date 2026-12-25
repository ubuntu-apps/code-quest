// @vitest-environment node
/** Compiles and runs real C++: mistakes must be stopped at the right line, and correct code left alone. */
import { createToolchain } from '@live-codes/clang-wasm/toolchain'
import { beforeAll, describe, expect, it } from 'vitest'
import { compileWith } from '../c/clangCompiler'
import { checkC, runC, type CHost } from '../c/cHarness'
import { executeProgram } from '../c/cProgram'
import { CPP } from './cppDialect'
import { explainCppError } from './cppErrors'

let host: CHost
beforeAll(async () => {
  const toolchain = await createToolchain()
  host = { compile: (files, options) => compileWith(toolchain, files, options), execute: executeProgram }
  await runC(host, 'int main() {}', '', CPP) // Compiles the libraries.
}, 90_000)

const HEADERS = ['iostream', 'exception', 'map', 'memory', 'stdexcept', 'string', 'vector']
/** The body starts on line 10: seven headers, then `above` on one line, then main. */
const program = (body: string, above = '') => `${HEADERS.map((h) => `#include <${h}>`).join('\n')}\n${above}\nint main() {\n${body}\n}\n`
const run = (body: string, above = '', input = '') => runC(host, program(body, above), input, CPP)
const SECONDS = 30_000

describe('mistakes in C++', () => {
  it.each<[name: string, kind: string, line: number, title: string, body: string, above?: string]>([
    ['using a value after delete', 'freed', 12, 'This value is gone', 'int* p = new int(4);\ndelete p;\nstd::cout << *p;'],
    ['a reference into a vector that has grown', 'freed', 13, 'This value is gone', 'std::vector<int> v{1};\nint& r = v[0];\nv.push_back(2);\nstd::cout << r;'],
    ['showing a text that is gone', 'freed', 11, 'This value is gone', 'const char* p; { std::string s = "a text long enough for the heap"; p = s.c_str(); }\nstd::cout << p;'],
    ['delete twice', 'double-free', 12, 'Deleted twice', 'int* p = new int(4);\ndelete p;\ndelete p;'],
    ['no delete', 'leak', 10, 'Memory never deleted', 'int* p = new int(4);\nstd::cout << *p;'],
    ['delete for new[]', 'mismatch', 11, 'The wrong kind of delete', 'int* p = new int[4]; int* q = p;\ndelete q;'],
    ['delete for new[] of a class', 'mismatch', 11, 'The wrong kind of delete', 'S* p = new S[4]; S* q = p;\ndelete q;', 'struct S { std::string a; ~S() {} };'],
    ['reading before storing', 'empty', 11, 'Nothing stored there yet', 'int* p = new int;\nstd::cout << *p;\ndelete p;'],
    ['an empty smart pointer', 'pointer', 11, 'Bad pointer', 'std::unique_ptr<std::string> p;\nstd::cout << p->size();'],
    ['an index outside a vector', 'library', 11, 'Outside the list or text', 'std::vector<int> v{1, 2, 3};\nstd::cout << v[5];'],
    ['the first value of an empty vector', 'library', 11, 'Nothing in there', 'std::vector<int> v;\nstd::cout << v.front();'],
    ['an exception that nothing catches', 'uncaught', 11, 'Nothing caught the exception', 'std::string s = "x";\nstd::cout << std::stoi(s);'],
  ])('stops %s', async (_, kind, line, title, body, above) => {
    const { error } = await run(body, above)
    expect(error).toMatchObject({ stage: 'run', kind, line })
    expect(explainCppError(error!)).toMatchObject({ title, line })
  }, SECONDS)

  it('says what was thrown', async () => {
    const own = await run('throw NotEnough{};', 'struct NotEnough : std::exception { const char* what() const noexcept override { return "too little money"; } };')
    expect(explainCppError(own.error!).detail).toBe('Line 10: The program threw `NotEnough`, and no `catch` was there for it. It says: too little money')
    const number = await run('throw 7;')
    expect(explainCppError(number.error!).detail).toContain('`int`')
  }, SECONDS)

  it('names the learner’s line for an error inside the library', async () => {
    const { error } = await run('std::map<P, int> m;\nm[P{1}] = 2;', 'struct P { int x; };')
    expect(error).toMatchObject({ stage: 'compile', line: 11 })
    expect(explainCppError(error!).tip).toContain('operator<')
  }, SECONDS)
})

describe('correct C++', () => {
  it.each<[name: string, output: string, body: string, above?: string]>([
    [
      'exceptions of every kind',
      'bye fine\nbye bye bye int 42\nbye again bye range\nbye bye other\n',
      'for (int i = 0; i < 4; i++) try { D d; f(i); std::cout << "fine\\n"; } catch (int n) { std::cout << "int " << n << "\\n"; } catch (const std::out_of_range&) { std::cout << "range\\n"; } catch (...) { std::cout << "other\\n"; }',
      'struct D { ~D() { std::cout << "bye "; } }; void g(int i) { std::vector<int> v{1}; if (i == 1) throw 42; if (i == 2) (void)v.at(7); if (i == 3) throw std::string("a text too long for the small buffer"); } void f(int i) { try { D d; g(i); } catch (const std::logic_error&) { std::cout << "again "; throw; } }',
    ],
    ['exceptions from inside the library', 'stoi: no conversion|stoi: out of range|basic_string', 'try { std::cout << std::stoi("abc"); } catch (const std::invalid_argument& e) { std::cout << e.what() << "|"; }\ntry { std::cout << std::stoi("99999999999"); } catch (const std::out_of_range& e) { std::cout << e.what() << "|"; }\nstd::string s = "x"; try { std::cout << s.at(4); } catch (const std::out_of_range& e) { std::cout << e.what(); }'],
    ['an exception kept for later', 'a text that is long enough', 'std::exception_ptr p; try { throw std::runtime_error("a text that is long enough"); } catch (...) { p = std::current_exception(); } try { std::rethrow_exception(p); } catch (const std::exception& e) { std::cout << e.what(); }'],
    ['maps, vectors and shared pointers', '7 2 shared text that is long', 'std::map<std::string, std::vector<int>> m; for (int i = 0; i < 50; i++) m["key number " + std::to_string(i % 7)].push_back(i);\nauto p = std::make_shared<std::string>("shared text that is long"); auto q = p; std::cout << m.size() << " " << q.use_count() << " " << *q;'],
    ['queues, stacks and lists', '1 3 9 0 2', 'std::queue<int> q; std::stack<int> s; std::priority_queue<int> p; std::deque<int> d; for (int i = 1; i < 4; i++) { q.push(i); s.push(i); p.push(i * 3); d.push_front(i); } d.push_front(0); std::list<int> l{1, 2}; l.pop_front(); std::cout << q.front() << " " << s.top() << " " << p.top() << " " << d.front() << " " << l.front();', '#include <list>\n#include <queue>\n#include <stack>'],
    [
      'variables of a function that an exception passes through',
      'key not found 0 1 45 100 2000 bye bye ',
      'std::map<std::string, int> m; D d; try { std::cout << m.at("y"); } catch (const std::out_of_range&) { std::cout << "key not found "; }\nstd::cout << m.size() << " "; m["y"] = 1; std::cout << m.at("y") << " "; int numbers[10]; for (int i = 0; i < 10; i++) numbers[i] = i; int s = 0; for (int i = 0; i < 2000; i++) s += other(i); int sum = 0; for (int n : numbers) sum += n; std::cout << sum << " ";\nint count = 0; for (int i = 0; i < 100; i++) try { sum += m.at(std::to_string(i)); } catch (...) { count++; } std::cout << count << " " << s << " ";\ntry { nested(m); } catch (...) {}',
      'struct D { ~D() { std::cout << "bye "; } }; int other(int i) { int a[10]; for (int& n : a) n = 7; return a[i % 10] - 6; } void nested(std::map<std::string, int>& m) { D d; std::string s = "a text long enough for the heap"; std::map<std::string, int> own = m; int n = own.at(s + "!"); std::cout << n; }',
    ],
    ['new[] of a class', 'a text long enough for the heap', 'S* p = new S[4]; p[2].a = "a text long enough for the heap"; std::cout << p[2].a; delete[] p;', 'struct S { std::string a; ~S() {} };'],
    ['exit, which leaves local variables alone', 'a global', 'std::vector<int> v(5); D d; std::cout << "a"; std::exit(0);', 'struct D { ~D() { std::cout << "bye" << std::endl; } }; struct G { ~G() { std::cout << " global"; } } g;'],
    ['lists of bool', '1 35', 'std::vector<bool> v; for (int i = 0; i < 100; i++) v.push_back(i % 3 == 0); v.insert(v.begin(), true); std::vector<bool> w = {true, false}; int n = 0; for (bool b : v) n += b; std::cout << w[0] << " " << n;'],
    ['bit fields', '3', 'F* f = new F; f->a = 1; f->b = 2; std::cout << f->a + f->b; delete f;', 'struct F { unsigned a : 3; unsigned b : 5; };'],
    ['input of words and lines', 'Ann 6 whole line here', 'std::string n; int a; std::cin >> n >> a; std::cout << n << " " << a + 1; std::getline(std::cin, n); std::getline(std::cin, n); std::cout << " " << n;'],
  ])('leaves %s alone', async (_, output, body, above) => {
    expect(await run(body, above, 'Ann 5\nwhole line here\n')).toEqual({ output, error: null })
  }, SECONDS)

  it('compiles several files', async () => {
    const code = '// ---- shapes.h ----\n#pragma once\nint area(int w, int h);\n// ---- shapes.cpp ----\n#include "shapes.h"\nint area(int w, int h) { return w * h; }\n// ---- main.cpp ----\n#include <iostream>\n#include "shapes.h"\nint main() { std::cout << area(3, 4); }\n'
    expect(await runC(host, code, '', CPP)).toEqual({ output: '12', error: null })
    const { error } = await runC(host, code.replace('{ return w * h; }', '{ throw w; }'), '', CPP)
    expect(error).toMatchObject({ kind: 'uncaught', line: 6 })
  }, SECONDS)
})

describe('C++ checks', () => {
  it('tests functions, also with global variables and exceptions', async () => {
    const code = program('int x = 4;\nstd::cout << add(x, 1);', 'std::vector<int> seen; int add(int a, int b) { seen.push_back(a); return a + b; } int* make() { return new int(3); } int half(int n) { if (n % 2) throw std::invalid_argument("odd"); return n / 2; }')
    const expected: [assertion: object, passed: boolean][] = [
      [{ prints: ['5'] }, true],
      [{ again: { swap: [['x = 4', 'x = 5']], prints: ['6'] } }, true],
      [{ expr: '(add(1, 1), add(2, 2), add(3, 3) == 6)' }, true],
      [{ expr: 'add(2, 3) == 6' }, false],
      [{ expr: '*make() == 3' }, false],
      [{ expr: '[&] { try { half(3); return false; } catch (const std::invalid_argument&) { return true; } }()' }, true],
      [{ expr: 'half(3) == 1' }, false],
    ]
    const { tests } = await checkC(host, code, '', expected.map(([a], i) => ({ id: `t${i}`, label: '', assertion: JSON.stringify(a) })), CPP)
    expect(tests!.map((t) => t.passed)).toEqual(expected.map(([, passed]) => passed))
    expect(tests![4]!.detail).toContain('never deleted')
  }, SECONDS)
})
