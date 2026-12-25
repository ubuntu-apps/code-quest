// @vitest-environment node
/** Compiles and runs real C: every kind of memory mistake must be stopped, and correct code left alone. */
import { createToolchain } from '@live-codes/clang-wasm/toolchain'
import { beforeAll, describe, expect, it } from 'vitest'
import { compileWith } from './clangCompiler'
import { explainCError } from './cErrors'
import { checkC, runC, type CHost } from './cHarness'
import { executeProgram } from './cProgram'

let host: CHost
beforeAll(async () => {
  const toolchain = await createToolchain()
  host = { compile: (files, options) => compileWith(toolchain, files, options), execute: executeProgram }
  // The first program also starts the compiler, which takes long on a busy computer.
  await runC(host, 'int main(void) { return 0; }', '')
}, 60_000)

/** Three #include lines, then `above`, then main on the next line: the body starts on line 5 + the lines above. */
const program = (body: string, above = '') => `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n${above ? `${above}\n` : ''}int main(void) {\n${body}\n    return 0;\n}\n`

const LIST = 'typedef struct Node { int value; struct Node *next; } Node;'

describe('mistakes with memory', () => {
  it.each<[name: string, kind: string, line: number, body: string, above?: string]>([
    ['writing past the end', 'heap', 6, 'int *p = malloc(3 * sizeof(int));\nfor (int i = 0; i <= 3; i++) p[i] = i;\nfree(p);'],
    ['writing far past the end', 'heap', 6, 'int *p = malloc(12);\np[50] = 1;\nfree(p);'],
    ['writing before the start', 'heap', 6, 'int *p = malloc(12);\np[-1] = 1;\nfree(p);'],
    ['reading after free', 'freed', 7, 'int *p = malloc(4);\n*p = 5; free(p);\nprintf("%d\\n", *p);'],
    ['reading after free, unused', 'freed', 7, 'int *p = malloc(4);\nfree(p);\nint x = *p;\n(void)x;'],
    ['showing a text after free', 'freed', 7, 'char *p = strdup("hello");\nfree(p);\nprintf("%s\\n", p);'],
    ['the old address after realloc', 'freed', 7, 'int *p = malloc(4); int *old = p;\np = realloc(p, 400);\n*old = 3;\nfree(p);'],
    ['the next one of a freed node', 'freed', 6, 'Node *n = calloc(1, sizeof(Node));\nfor (; n != NULL; n = n->next) free(n);', LIST],
    ['free twice', 'double-free', 7, 'int *p = malloc(4);\nfree(p);\nfree(p);'],
    ['free of a variable', 'bad-free', 7, 'int a = 3;\nint *p = &a;\nfree(p);'],
    ['free of the middle', 'bad-free', 7, 'int *p = malloc(40);\np++;\nfree(p);'],
    ['no free', 'leak', 5, 'int *p = malloc(4);\nif (p == NULL) return 1;\n*p = 5;'],
    ['a lost address', 'leak', 5, 'char *p = strdup("a");\np = strdup("b");\nfree(p);'],
    ['reading before storing', 'empty', 6, 'int *p = malloc(8);\nprintf("%d\\n", p[1]);\nfree(p);'],
    ['a pointer to a finished function', 'gone', 6, 'int *p = f();\nprintf("%d\\n", *p);', 'int *f(void) { int x = 5; int *p = &x; return p; }'],
    ['a pointer to a finished block', 'gone', 7, 'int *p = NULL;\nfor (int i = 0; i < 2; i++) { int x = i; p = &x; }\nprintf("%d\\n", *p);'],
    ['changing a text in quotes', 'literal', 6, 'char *s = "hello";\ns[0] = \'H\';'],
    ['an array parameter past its end', 'index', 4, 'int a[3] = {1, 2, 3};\nprintf("%d\\n", sum(a, 4));', 'int sum(int a[], int n) { int s = 0; for (int i = 0; i < n; i++) s += a[i]; return s; }'],
    ['no room for the end of a text', 'heap', 7, 'char word[] = "hello";\nchar *t = malloc(strlen(word));\nstrcpy(t, word);\nfree(t);'],
    ['a text too long for a member', 'room', 7, 'Pet p = {"", 5};\nchar word[] = "a long name";\nstrcpy(p.name, word);', 'typedef struct { char name[8]; int age; } Pet;'],
    ['snprintf with the wrong size', 'heap', 6, 'char *t = malloc(5);\nsnprintf(t, 20, "%d", 1234567);\nfree(t);'],
    ['scanf without a width', 'heap', 6, 'char *t = malloc(3);\nscanf("%s", t);\nfree(t);'],
    ['copying onto itself', 'overlap', 6, 'char s[20] = "abcdef";\nstrcpy(s + 1, s);'],
    ['an address from nowhere', 'pointer', 6, 'int *p = (int *)123456788;\n*p = 3;'],
    ['NULL when there is no memory', 'pointer', 6, 'int *p = malloc(400000000);\n*p = 3;\nfree(p);'],
  ])('stops %s', async (_, kind, line, body, above) => {
    const shift = above ? 1 : 0
    const { error } = await runC(host, program(body, above), 'hello')
    // In a line above main the place is given as it is, otherwise it moves down with that line.
    expect(error).toMatchObject({ stage: 'run', kind, line: line === 4 ? 4 : line + shift })
    expect(explainCError(error!).title).not.toBe('The program crashed')
  }, 20_000)

  it('says where memory was freed', async () => {
    const { error } = await runC(host, program('int *p = malloc(4);\nfree(p);\n*p = 1;'))
    expect(explainCError(error!).detail).toBe('Line 7: The program used memory that it had already given back with `free`. It was freed on line 6.')
  }, 20_000)

  it('stops recursion without an end, also with large arrays', async () => {
    const { error } = await runC(host, program('printf("%d\\n", f(1));', 'int f(int n) { int a[3000] = {n}; return f(a[0] + 1) + 1; }'))
    expect(error).toMatchObject({ kind: 'stack' })
  }, 20_000)

  it('notices memory that a tested function leaves over', async () => {
    const code = program('', 'int *make(int n) { int *p = malloc(sizeof(int)); if (p != NULL) *p = n; return p; }')
    const test = (expr: string) => checkC(host, code, '', [{ id: 't1', label: 'Test', assertion: JSON.stringify({ expr }) }])
    expect((await test('({ int *p = make(3); int ok = *p == 3; free(p); ok; })')).tests![0]!.passed).toBe(true)
    expect((await test('*make(3) == 3')).tests![0]).toMatchObject({ passed: false, detail: expect.stringContaining('never freed') })
  }, 20_000)
})

describe('correct programs', () => {
  it.each<[name: string, output: string, body: string, above?: string]>([
    ['a growing array', '999', 'int room = 2, n = 0;\nint *p = malloc(room * sizeof(int));\nfor (int x = 0; x < 1000; x++) {\nif (n == room) { room *= 2; int *q = realloc(p, room * sizeof(int)); if (q == NULL) { free(p); return 1; } p = q; }\np[n++] = x;\n}\nprintf("%d", p[999]);\nfree(p);'],
    ['a list', '210', 'Node *first = NULL;\nfor (int i = 0; i < 3; i++) { Node *n = malloc(sizeof(Node)); n->value = i; n->next = first; first = n; }\nwhile (first != NULL) { Node *next = first->next; printf("%d", first->value); free(first); first = next; }', LIST],
    ['many blocks', '44999850000', 'long long sum = 0;\nfor (int i = 0; i < 300000; i++) { int *p = malloc(100); p[3] = i; sum += p[3]; free(p); }\nprintf("%lld", sum);'],
    ['a struct with a gap, copied', '1', 'S *p = malloc(sizeof(S)); p->a = 1; S copy = *p; printf("%d", copy.a); free(p);', 'typedef struct { char a; int b; } S;'],
    ['bit fields', '3', 'F *f = malloc(sizeof(F)); f->a = 1; f->b = 2; printf("%d", f->a + f->b); free(f);', 'typedef struct { unsigned a : 3; unsigned b : 5; } F;'],
    ['an index that counts up inside strcpy', '2 b', 'L l = {0}; char w[] = "b"; strcpy(l.names[l.count++], "a"); strcpy(l.names[l.count++], w); printf("%d %s", l.count, l.names[1]);', 'typedef struct { char names[5][10]; int count; } L;'],
    ['all kinds of printf', ' 3.14|ab   |00042|A|123456789012|4|%|ff|   7|xy', 'printf("%5.2f|%-5s|%05d|%c|%lld|%zu|%%|%x|%*d|%.2s", 3.14159, "ab", 42, 65, 123456789012LL, sizeof(int), 255, 4, 7, "xyz");'],
    ['qsort in memory from malloc', '123', 'int *p = malloc(12); p[0] = 3; p[1] = 1; p[2] = 2;\nqsort(p, 3, sizeof(int), cmp);\nprintf("%d%d%d", p[0], p[1], p[2]); free(p);', 'int cmp(const void *a, const void *b) { return *(const int *)a - *(const int *)b; }'],
    ['words with fgets and strtok', 'one-two-', 'char s[50] = "";\nfgets(s, sizeof(s), stdin); s[strcspn(s, "\\n")] = 0;\nfor (char *w = strtok(s, " "); w; w = strtok(NULL, " ")) printf("%s-", w);'],
    ['free(NULL)', 'ok', 'int *p = NULL;\nfree(p);\nprintf("ok");'],
  ])('leaves %s alone', async (_, output, body, above) => {
    expect(await runC(host, program(body, above), 'one two\n')).toEqual({ output, error: null })
  }, 20_000)

  it('lets learners write a library function themselves', async () => {
    const code = '#include <stdio.h>\nunsigned long strlen(const char *s) {\n    unsigned long n = 0;\n    while (s[n]) n++;\n    return n;\n}\nint main(void) {\n    printf("%d", (int)strlen("abc"));\n    return 0;\n}\n'
    expect(await runC(host, code)).toEqual({ output: '3', error: null })
  }, 20_000)
})
