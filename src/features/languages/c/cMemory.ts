/**
 * Keeps learners' C away from memory that isn't theirs. Clang's AddressSanitizer puts a check
 * before every read and write, and marks the space around each variable; its own runtime library
 * doesn't exist for WebAssembly, so this is a small one. It is compiled once, by itself, and then
 * linked into every program (clangCompiler.ts).
 *
 * What it stops, each with its kind (explained in cErrors.ts):
 * - `heap`, `index`: outside memory from `malloc`, outside an array or a variable
 * - `freed`, `gone`: memory after `free`, a variable after its function or block has ended
 * - `double-free`, `bad-free`: `free` twice, `free` of something that isn't from `malloc`
 * - `leak`: memory never given back when the program ends
 * - `empty`: memory from `malloc` that is read before anything was stored in it
 * - `literal`: writing into a text such as "hello"
 * - `assert`: a condition in `assert(…)` that isn't true
 *
 * How: one "shadow" byte describes 8 bytes of memory (0: all usable, 1 to 7: only the first
 * ones, otherwise the reason why not). `malloc` leaves guarded space around each block, and
 * freed blocks aren't used again until all the memory has been given out. The library's text
 * functions aren't compiled by us, so their replacements here check the memory first.
 * Clang's undefined-behaviour checks (`-fsanitize` in cHarness.ts) report here as well.
 *
 * `malloc` returns NULL when a program asks for more than HEAP bytes altogether.
 */

/** Compiler options that turn the checks on. The runtime sees shadow addresses from 0x20000000. */
export const MEMORY_ARGS = [
  '-fsanitize=address',
  '-fsanitize-address-use-after-scope',
  '-fsanitize-address-use-after-return=always',
  ...['instrumentation-with-call-threshold=0', 'max-inline-poisoning-size=0', 'mapping-offset=536870912', 'mapping-scale=3'].flatMap((o) => ['-mllvm', `-asan-${o}`]),
  // Otherwise Clang removes a malloc whose memory isn't used, and its missing free with it.
  ...['malloc', 'calloc', 'realloc', 'free'].map((f) => `-fno-builtin-${f}`),
  // Which line each instruction comes from (cDebugLines.ts).
  '-debug-info-kind=line-tables-only',
  '-dwarf-version=4',
]

/** Lines for before the learner's code: they note the line of each malloc and the room for a text. */
export const MEMORY_MACROS: [RegExp, string][] = [
  [/#\s*include\s*<stdlib\.h>/, `#include <stdlib.h>
#define malloc(n) (__cq_line = __LINE__, malloc(n))
#define calloc(n, size) (__cq_line = __LINE__, calloc(n, size))
#define realloc(p, n) (__cq_line = __LINE__, realloc(p, n))
#define strtol(s, end, base) strtol(__cq_text_at(s), end, base)
#define strtod(s, end) strtod(__cq_text_at(s), end)`],
  [/#\s*include\s*<string\.h>/, `#include <string.h>
#define strdup(s) (__cq_line = __LINE__, strdup(s))
#define strndup(s, n) (__cq_line = __LINE__, strndup(s, n))
#define strcpy(t, s) (__cq_room = __builtin_object_size(t, 1), strcpy(t, s))
#define strcat(t, s) (__cq_room = __builtin_object_size(t, 1), strcat(t, s))`],
  [/#\s*include\s*<stdio\.h>/, `#include <stdio.h>
#define getline(...) (__cq_line = __LINE__, getline(__VA_ARGS__))
#define fgets(t, n, from) (__cq_room = __builtin_object_size(t, 1), fgets(t, n, from))`],
]
export const MEMORY_DECLARATIONS = `extern unsigned __cq_line;
extern unsigned long __cq_room;
extern const char *__cq_text_at(const char *);`

/** Goes after the learner's code: whether each malloc notes its
 * line, and whether to look for memory that is read before anything is stored in it. */
export const memorySettings = (noted: boolean, checkEmpty: boolean) =>
  `const unsigned __cq_noted = ${noted ? 1 : 0}, __cq_check_empties = ${checkEmpty ? 1 : 0};`

export const MEMORY_LIBRARY_ARGS = ['-std=gnu17', '-O2', '-fno-builtin', '-w']

export const MEMORY_LIBRARY = `
extern const unsigned __cq_noted, __cq_check_empties;
extern int __cq_fflush(void *) __asm__("fflush");
__attribute__((import_module("codequest"), import_name("fail"))) extern void __cq_report(const char *, unsigned, unsigned);
typedef unsigned long __cq_size;
typedef unsigned char __cq_byte;
extern __cq_byte __cq_heap_base __asm__("__heap_base"), __cq_stack_high __asm__("__stack_high");
enum { __CQ_HEAP = 64 << 20, __CQ_SPACE = 96 << 20, __CQ_FILL = 0xCB, __CQ_WIDE = 256, __CQ_NARROW = 32, __CQ_LITERALS = 2000 };
unsigned __cq_line;
unsigned long __cq_room = ~0ul;
static __cq_byte __cq_shadow[__CQ_SPACE >> 3], __cq_stored[__CQ_SPACE >> 3];
static __cq_size __cq_start, __cq_top, __cq_live, __cq_made;
static struct { __cq_size from, to; } __cq_literals[__CQ_LITERALS];
static int __cq_literal_count;
static __cq_size __cq_literal_from = ~0ul, __cq_literal_to;
static int __cq_thrown;

_Noreturn static void __cq_stop(const char *kind, unsigned line, unsigned other) {
  __cq_fflush(0);
  __cq_report(kind, line, other);
  __builtin_trap();
}

/* A block of the heap: this, then guarded space, the learner's bytes, and guarded space again. */
typedef struct { __cq_size whole, space, size; unsigned line, freed_at, state, how; } __cq_block;
/* How a block was made: with malloc, or with new or new[] of C++ (../cpp/cppRuntime.ts). */
enum { __CQ_MALLOC, __CQ_NEW, __CQ_NEW_ARRAY };
enum { __CQ_LIVE = 0x4c495645, __CQ_FREE = 0x46524545 };

static __cq_block *__cq_block_of(__cq_size at) {
  for (__cq_size b = __cq_start; b < __cq_top; b += ((__cq_block *)b)->whole)
    if (at < b + ((__cq_block *)b)->whole) return (__cq_block *)b;
  return 0;
}

static void __cq_mark(__cq_size at, __cq_size size, __cq_byte value) {
  for (__cq_size s = at >> 3; s < (at + size + 7) >> 3; s++) __cq_shadow[s] = value;
}
static void __cq_open(__cq_size at, __cq_size size) {
  __cq_mark(at, size & ~7ul, 0);
  if (size & 7) __cq_shadow[(at + size) >> 3] = size & 7;
}

_Noreturn static void __cq_bad(__cq_size at, __cq_size shadow) {
  switch (__cq_shadow[shadow]) {
    case 0xfd: { __cq_block *b = __cq_block_of(at); __cq_stop("freed", 0, b ? b->freed_at : 0); }
    case 0xf5: case 0xf8: __cq_stop("gone", 0, 0);
    case 0xf1: case 0xf2: case 0xf3: case 0xf9: case 0xca: case 0xcb: __cq_stop("index", 0, 0);
    case 0xfa: __cq_stop("heap", 0, 0);
  }
  /* 1 to 7: only the start of these 8 bytes is usable. What follows says what it is. */
  __cq_stop(at >= __cq_start && __cq_start ? "heap" : "index", 0, 0);
}

/* Every byte from \`at\` must be usable. */
static void __cq_check(__cq_size at, __cq_size size) {
  if (size == 0) return;
  __cq_size end = at + size;
  if (at < 1024 || end < at || end > __CQ_SPACE || (__cq_start && at >= __cq_top)) __cq_stop("pointer", 0, 0);
  for (__cq_size s = at >> 3; s <= (end - 1) >> 3; s++) {
    __cq_byte v = __cq_shadow[s];
    if (v == 0 || (v == 0xf5 && __cq_thrown)) continue;
    if (v >= 8 || (end - (s << 3) > v)) __cq_bad(at > (s << 3) ? at : s << 3, s);
  }
}
static void __cq_check_write(__cq_size at, __cq_size size) {
  __cq_check(at, size);
  if (at < __cq_literal_to && at + size > __cq_literal_from)
    for (int i = 0; i < __cq_literal_count; i++)
      if (at < __cq_literals[i].to && at + size > __cq_literals[i].from) __cq_stop("literal", 0, 0);
}
static int __cq_in_heap(__cq_size at) { return __cq_start && at >= __cq_start && at < __cq_top; }
static void __cq_note_stored(__cq_size at, __cq_size size) {
  if (!__cq_in_heap(at)) return;
  for (__cq_size i = at; i < at + size; i++) __cq_stored[i >> 3] |= 1 << (i & 7);
}
static int __cq_is_empty(__cq_size i) { return !(__cq_stored[i >> 3] >> (i & 7) & 1) && *(__cq_byte *)i == __CQ_FILL; }
/* Memory from malloc that nothing was stored in still has the value malloc filled it with. */
static void __cq_check_empty(__cq_size at, __cq_size size) {
  if (!__cq_check_empties || !__cq_in_heap(at) || size == 0) return;
  for (__cq_size i = at; i < at + size; i++) if (!__cq_is_empty(i)) return;
  __cq_stop("empty", 0, 0);
}

void __cq_halt(const char *kind, unsigned line, unsigned other) { __cq_stop(kind, line, other); }

/* What assert (from <assert.h>) calls when its condition isn't true. */
_Noreturn void __assert_fail(const char *condition, const char *file, int line, const char *function) {
  static char kind[300] = "assert:";
  for (int i = 0; condition[i] && i < 290; i++) kind[7 + i] = condition[i];
  __cq_stop(kind, line, 0);
}

/* ---- What Clang calls ---- */
#define __CQ_ACCESS(n) \\
  void __asan_load##n(__cq_size at) { __cq_check(at, n); __cq_check_empty(at, n); } \\
  void __asan_store##n(__cq_size at) { __cq_check_write(at, n); __cq_note_stored(at, n); }
__CQ_ACCESS(1) __CQ_ACCESS(2) __CQ_ACCESS(4) __CQ_ACCESS(8) __CQ_ACCESS(16)
void __asan_loadN(__cq_size at, __cq_size n) { __cq_check(at, n); __cq_check_empty(at, n); }
void __asan_storeN(__cq_size at, __cq_size n) { __cq_check_write(at, n); __cq_note_stored(at, n); }

/* Copies bytes, and also whether something was stored in them. */
static void *__cq_move(void *to, const void *from, __cq_size n) {
  __cq_size t = (__cq_size)to, f = (__cq_size)from;
  __cq_check(f, n);
  __cq_check_write(t, n);
  if (__cq_in_heap(t)) {
    int back = t > f;
    for (__cq_size k = 0; k < n; k++) {
      __cq_size i = back ? n - 1 - k : k;
      int empty = __cq_in_heap(f) && __cq_is_empty(f + i);
      __cq_byte bit = 1 << ((t + i) & 7);
      if (empty) __cq_stored[(t + i) >> 3] &= ~bit; else __cq_stored[(t + i) >> 3] |= bit;
      ((__cq_byte *)t)[i] = ((__cq_byte *)f)[i];
    }
    return to;
  }
  return __builtin_memmove(to, from, n);
}
static void __cq_apart(const void *a, __cq_size n, const void *b, __cq_size m) {
  if (n && m && a != b && (__cq_size)a < (__cq_size)b + m && (__cq_size)b < (__cq_size)a + n) __cq_stop("overlap", 0, 0);
}
void *__asan_memmove(void *to, const void *from, __cq_size n) { return __cq_move(to, from, n); }
void *__asan_memcpy(void *to, const void *from, __cq_size n) { __cq_apart(to, n, from, n); return __cq_move(to, from, n); }
void *__asan_memset(void *to, int value, __cq_size n) {
  __cq_check_write((__cq_size)to, n);
  __cq_note_stored((__cq_size)to, n);
  return __builtin_memset(to, value, n);
}

typedef struct { __cq_size at, size, whole; const char *name, *file; __cq_size a, b, c; } __cq_global;
void __asan_register_globals(__cq_global *g, __cq_size n) {
  for (; n; n--, g++) {
    __cq_size used = (g->size + 7) & ~7ul;
    __cq_mark(g->at + used, g->whole - used, 0xf9);
    if (g->size & 7) __cq_shadow[(g->at + g->size) >> 3] = g->size & 7;
    /* Clang calls a text in quotes .str, .str.1 and so on. */
    const char *name = g->name;
    if (name[0] != '.' || name[1] != 's' || name[2] != 't' || name[3] != 'r' || __cq_literal_count == __CQ_LITERALS) continue;
    __cq_literals[__cq_literal_count].from = g->at;
    __cq_literals[__cq_literal_count++].to = g->at + g->size;
    if (g->at < __cq_literal_from) __cq_literal_from = g->at;
    if (g->at + g->size > __cq_literal_to) __cq_literal_to = g->at + g->size;
  }
}
void __asan_unregister_globals(__cq_global *g, __cq_size n) {}
void __asan_init(void) {}
void __asan_before_dynamic_init(const char *module) {}
void __asan_after_dynamic_init(void) {}
void __asan_version_mismatch_check_v8(void) {}
void __asan_handle_no_return(void) {}

#define __CQ_SHADOW(name, value) void __asan_set_shadow_##name(__cq_size at, __cq_size n) { __builtin_memset(__cq_shadow + (at - 0x20000000), value, n); }
__CQ_SHADOW(00, 0) __CQ_SHADOW(01, 1) __CQ_SHADOW(02, 2) __CQ_SHADOW(03, 3) __CQ_SHADOW(04, 4) __CQ_SHADOW(05, 5) __CQ_SHADOW(06, 6) __CQ_SHADOW(07, 7)
__CQ_SHADOW(f1, 0xf1) __CQ_SHADOW(f2, 0xf2) __CQ_SHADOW(f3, 0xf3) __CQ_SHADOW(f5, 0xf5) __CQ_SHADOW(f8, 0xf8)
void __asan_poison_stack_memory(__cq_size at, __cq_size n) { __cq_mark(at, n, 0xf8); }
void __asan_unpoison_stack_memory(__cq_size at, __cq_size n) { __cq_open(at, n); }
void __asan_alloca_poison(__cq_size at, __cq_size n) {
  __cq_size end = (at + n + 31) & ~31ul;
  __cq_mark(at - 32, 32, 0xca);
  __cq_open(at, n);
  __cq_mark((at + n + 7) & ~7ul, end + 32 - ((at + n + 7) & ~7ul), 0xcb);
}
void __asan_allocas_unpoison(__cq_size top, __cq_size bottom) { if (top && top <= bottom) __cq_mark(top, bottom - top, 0); }

/* The variables of a function live here instead of on the stack, so that their place isn't used
   again at once: whoever still has their address is stopped. When it is full, the stack is used. */
enum { __CQ_FRAMES = 65536 };
static __cq_byte __cq_frames[11][__CQ_FRAMES] __attribute__((aligned(64)));
static __cq_byte __cq_frame_used[11][__CQ_FRAMES / 64];
static unsigned __cq_frame_next[11];
int __asan_option_detect_stack_use_after_return = 1;
static __cq_size __cq_frame(int kind, __cq_size size) {
  if (__cq_thrown) return 0;
  __cq_size each = 64ul << kind, count = __CQ_FRAMES / each;
  for (__cq_size tries = 0; tries < count && tries < 32; tries++) {
    unsigned i = __cq_frame_next[kind]++ % count;
    if (__cq_frame_used[kind][i]) continue;
    __cq_frame_used[kind][i] = 1;
    __cq_size at = (__cq_size)__cq_frames[kind] + i * each;
    __cq_mark(at, each, 0);
    *(__cq_byte **)(at + each - sizeof(void *)) = &__cq_frame_used[kind][i];
    return at;
  }
  return 0;
}
static void __cq_frame_end(int kind, __cq_size at) {
  __cq_size each = 64ul << kind;
  **(__cq_byte **)(at + each - sizeof(void *)) = 0;
  __cq_mark(at, each, 0xf5);
}
/* C++ calls this for each \`throw\`. When an exception passes through a function with something to
   tidy up, Clang gives that function's frame back too early, as if it had returned. So from the
   first exception on, frames aren't used again, and 0xf5 (its variables are gone) isn't believed.
   Functions that the exception leaves don't tidy their guarded space on the stack, so it goes here. */
void __cq_throws(void) {
  __cq_byte here;
  __cq_thrown = 1;
  __cq_size from = (__cq_size)&here & ~7ul;
  __cq_mark(from, (__cq_size)&__cq_stack_high - from, 0);
}
#define __CQ_FRAME(k) \\
  __cq_size __asan_stack_malloc_##k(__cq_size n) { return __cq_frame(k, n); } \\
  __cq_size __asan_stack_malloc_always_##k(__cq_size n) { return __cq_frame(k, n); } \\
  void __asan_stack_free_##k(__cq_size at, __cq_size n) { __cq_frame_end(k, at); }
__CQ_FRAME(0) __CQ_FRAME(1) __CQ_FRAME(2) __CQ_FRAME(3) __CQ_FRAME(4) __CQ_FRAME(5) __CQ_FRAME(6) __CQ_FRAME(7) __CQ_FRAME(8) __CQ_FRAME(9) __CQ_FRAME(10)

/* ---- malloc and free ---- */
/* Takes the place of a function of the library, under a name of its own here. */
#define __CQ_REPLACE(type, name, parameters) type __cq_##name parameters __asm__(#name); type __cq_##name parameters
/* Freed blocks, the oldest first, once all the memory has been given out. */
static __cq_block *__cq_reuse(__cq_size whole) {
  static __cq_size next;
  for (int round = 0; round < 2; round++, next = __cq_start) {
    if (!next) next = __cq_start;
    while (next < __cq_top) {
      __cq_block *b = (__cq_block *)next;
      if (b->state == __CQ_FREE) {
        while (next + b->whole < __cq_top && b->whole < whole && ((__cq_block *)(next + b->whole))->state == __CQ_FREE) b->whole += ((__cq_block *)(next + b->whole))->whole;
        if (b->whole >= whole) {
          if (b->whole - whole >= 1024) {
            __cq_block *rest = (__cq_block *)(next + whole);
            *rest = *b;
            rest->whole = b->whole - whole;
            __cq_mark((__cq_size)rest, rest->whole, 0xfa);
            b->whole = whole;
          }
          next += b->whole;
          return b;
        }
      }
      next += b->whole;
    }
  }
  return 0;
}
/* The line of the learner's code that is running now. */
__attribute__((import_module("codequest"), import_name("line"))) extern unsigned __cq_where(void);
static void *__cq_new(__cq_size size, unsigned line) {
  if (size > __CQ_HEAP) return 0;
  /* A wide guard, so that an index far too large is noticed too, until there are very many blocks. */
  __cq_size space = __cq_made++ < 20000 ? __CQ_WIDE : __CQ_NARROW, whole = (space + size + space + 15) & ~15ul;
  if (!__cq_start) __cq_start = __cq_top = ((__cq_size)&__cq_heap_base + 15) & ~15ul;
  __cq_block *b;
  if (__cq_top + whole <= __cq_start + __CQ_HEAP) {
    __cq_size have = __builtin_wasm_memory_size(0) * 65536;
    if (__cq_top + whole > have && __builtin_wasm_memory_grow(0, (__cq_top + whole - have + (1 << 20)) / 65536 + 1) == ~0ul) return 0;
    b = (__cq_block *)__cq_top;
    b->whole = whole;
    __cq_top += whole;
  } else if (!(b = __cq_reuse(whole))) return 0;
  __cq_size at = (__cq_size)b + space;
  if (!line && !__cq_noted && __cq_made < 2000) line = __cq_where();
  *b = (__cq_block){b->whole, space, size, line, 0, __CQ_LIVE, __CQ_MALLOC};
  __cq_mark((__cq_size)b, b->whole, 0xfa);
  __cq_open(at, size);
  __builtin_memset((void *)at, __CQ_FILL, size);
  __builtin_memset(__cq_stored + (at >> 3), 0, (size + 7) >> 3);
  if (line || !__cq_noted) __cq_live++;
  return (void *)at;
}
static unsigned __cq_take_line(void) { unsigned line = __cq_line; __cq_line = 0; return line; }
/* The block that \`p\` is the start of. Anything else can't be given back. */
static __cq_block *__cq_starts(__cq_size at, __cq_size space) {
  __cq_size b = at - space;
  return b >= __cq_start && __cq_shadow[b >> 3] == 0xfa && ((__cq_block *)b)->space == space && (((__cq_block *)b)->state == __CQ_LIVE || ((__cq_block *)b)->state == __CQ_FREE) ? (__cq_block *)b : 0;
}
static __cq_block *__cq_own(void *p) {
  __cq_size at = (__cq_size)p;
  if (__cq_in_heap(at) && !(at & 7)) {
    __cq_block *b = __cq_starts(at, __CQ_WIDE);
    if (!b) b = __cq_starts(at, __CQ_NARROW);
    if (!b) b = __cq_block_of(at);
    if (b && b->state == __CQ_FREE) __cq_stop("double-free", 0, b->freed_at);
    if (b && (__cq_size)b + b->space == at) return b;
  }
  __cq_stop("bad-free", 0, 0);
}
static void __cq_give_back(__cq_block *b) {
  b->state = __CQ_FREE;
  /* Finding the line takes a moment, so not for every one of very many blocks. */
  b->freed_at = __cq_made < 2000 ? __cq_where() : 0;
  __cq_mark((__cq_size)b + b->space, b->size, 0xfd);
  if (b->line || !__cq_noted) __cq_live--;
}
void *__cq_malloc(__cq_size n) __asm__("malloc");
void *__cq_malloc(__cq_size n) { return __cq_new(n, __cq_take_line()); }
void *__cq_calloc(__cq_size n, __cq_size each) __asm__("calloc");
void *__cq_calloc(__cq_size n, __cq_size each) {
  unsigned line = __cq_take_line();
  if (each && n > __CQ_HEAP / each) return 0;
  void *p = __cq_new(n * each, line);
  if (p) { __builtin_memset(p, 0, n * each); __cq_note_stored((__cq_size)p, n * each); }
  return p;
}
/* What was made with new must be given back with delete, new[] with delete[], and malloc with free. */
void __cq_unmake(void *p, unsigned how) {
  if (!p) return;
  if (how == __CQ_NEW && __cq_in_heap((__cq_size)p)) {
    __cq_block *b = __cq_block_of((__cq_size)p);
    if (b && b->state == __CQ_LIVE && b->how == __CQ_NEW_ARRAY) __cq_stop("mismatch", 0, b->line);
  }
  __cq_block *b = __cq_own(p);
  if (b->how != how) __cq_stop("mismatch", 0, b->line);
  __cq_give_back(b);
}
void __cq_free(void *p) __asm__("free");
void __cq_free(void *p) { __cq_unmake(p, __CQ_MALLOC); }
void *__cq_make(__cq_size n, unsigned how) {
  void *p = __cq_new(n, 0);
  if (p) __cq_block_of((__cq_size)p)->how = how;
  return p;
}
/* Always a new place, so an old copy of the address is noticed. */
void *__cq_realloc(void *p, __cq_size n) __asm__("realloc");
void *__cq_realloc(void *p, __cq_size n) {
  unsigned line = __cq_take_line();
  if (!p) return __cq_new(n, line);
  __cq_block *b = __cq_own(p);
  if (n == 0) { __cq_give_back(b); return 0; }
  void *to = __cq_new(n, line);
  if (!to) return 0;
  __cq_move(to, p, n < b->size ? n : b->size);
  __cq_give_back(b);
  return to;
}
/* The library's own malloc comes in one piece: with all of its names here, none of it is used. */
__CQ_REPLACE(void *, aligned_alloc, (__cq_size to, __cq_size n)) { return to > 32 ? 0 : __cq_new(n, 0); }
__CQ_REPLACE(int, posix_memalign, (void **p, __cq_size to, __cq_size n)) { return (*p = to > 32 ? 0 : __cq_new(n, 0)) ? 0 : 48; }
__CQ_REPLACE(__cq_size, malloc_usable_size, (void *p)) { return p ? __cq_own(p)->size : 0; }
__CQ_REPLACE(void *, __libc_malloc, (__cq_size n)) { return __cq_new(n, 0); }
__CQ_REPLACE(void *, __libc_calloc, (__cq_size n, __cq_size each)) { return __cq_calloc(n, each); }
__CQ_REPLACE(void, __libc_free, (void *p)) { __cq_free(p); }
/* When the program is over, everything must have been given back. The library also uses malloc,
   for itself: when the learner's calls are noted (__cq_noted), a block without a line is its own. */
static __cq_size __cq_leaks_from;
unsigned __cq_skip_leaks;
void __cq_from_here(void) { __cq_leaks_from = __cq_top; __cq_live = 0; }
void __cq_check_leaks(void) {
  if (!__cq_live || __cq_skip_leaks) return;
  for (__cq_size at = __cq_leaks_from ? __cq_leaks_from : __cq_start; at < __cq_top; at += ((__cq_block *)at)->whole)
    if (((__cq_block *)at)->state == __CQ_LIVE && (((__cq_block *)at)->line || !__cq_noted)) __cq_stop("leak", ((__cq_block *)at)->line, __cq_live);
}
__attribute__((destructor(101), used)) static void __cq_at_end(void) { __cq_check_leaks(); }

/* ---- The library's functions, with a look at the memory first ---- */
static __cq_size __cq_text(const char *s) {
  __cq_size at = (__cq_size)s;
  for (;; at++) {
    if (at == (__cq_size)s || !(at & 7) || __cq_shadow[at >> 3]) { __cq_check(at, 1); }
    __cq_check_empty(at, 1);
    if (!*(const char *)at) return at - (__cq_size)s;
  }
}
/* At most n characters, for the functions that stop there. */
static __cq_size __cq_text_max(const char *s, __cq_size n) {
  for (__cq_size i = 0; i < n; i++) { __cq_check((__cq_size)s + i, 1); if (!s[i]) return i; }
  return n;
}
static void __cq_write(void *to, __cq_size n) { __cq_check_write((__cq_size)to, n); __cq_note_stored((__cq_size)to, n); }
static __cq_size __cq_take_room(void) { __cq_size room = __cq_room; __cq_room = ~0ul; return room; }
const char *__cq_text_at(const char *s) { __cq_text(s); return s; }

__CQ_REPLACE(__cq_size, strlen, (const char *s)) { return __cq_text(s); }
__CQ_REPLACE(int, strcmp, (const char *a, const char *b)) {
  __cq_text(a); __cq_text(b);
  while (*a && *a == *b) a++, b++;
  return *(const __cq_byte *)a - *(const __cq_byte *)b;
}
__CQ_REPLACE(int, strncmp, (const char *a, const char *b, __cq_size n)) {
  __cq_text_max(a, n); __cq_text_max(b, n);
  for (; n; n--, a++, b++) if (*a != *b || !*a) return *(const __cq_byte *)a - *(const __cq_byte *)b;
  return 0;
}
static void __cq_put(char *to, const char *from, __cq_size n) { __cq_write(to, n + 1); __builtin_memmove(to, from, n); to[n] = 0; }
__CQ_REPLACE(char *, strcpy, (char *to, const char *from)) {
  __cq_size room = __cq_take_room(), n = __cq_text(from);
  if (n + 1 > room) __cq_stop("room", 0, 0);
  __cq_apart(to, n + 1, from, n + 1);
  __cq_put(to, from, n);
  return to;
}
__CQ_REPLACE(char *, strcat, (char *to, const char *from)) {
  __cq_size room = __cq_take_room(), had = __cq_text(to), n = __cq_text(from);
  if (had + n + 1 > room) __cq_stop("room", 0, 0);
  __cq_apart(to, had + n + 1, from, n + 1);
  __cq_put(to + had, from, n);
  return to;
}
__CQ_REPLACE(char *, strncpy, (char *to, const char *from, __cq_size n)) {
  __cq_size used = __cq_text_max(from, n);
  __cq_write(to, n);
  for (__cq_size i = 0; i < n; i++) to[i] = i < used ? from[i] : 0;
  return to;
}
__CQ_REPLACE(char *, strncat, (char *to, const char *from, __cq_size n)) { __cq_put(to + __cq_text(to), from, __cq_text_max(from, n)); return to; }
__CQ_REPLACE(char *, strchr, (const char *s, int c)) {
  __cq_text(s);
  for (;; s++) { if (*s == (char)c) return (char *)s; if (!*s) return 0; }
}
__CQ_REPLACE(char *, strrchr, (const char *s, int c)) {
  for (__cq_size n = __cq_text(s) + 1; n; n--) if (s[n - 1] == (char)c) return (char *)s + n - 1;
  return 0;
}
__CQ_REPLACE(char *, strstr, (const char *s, const char *part)) {
  __cq_text(s); __cq_text(part);
  for (;; s++) {
    __cq_size i = 0;
    while (part[i] && s[i] == part[i]) i++;
    if (!part[i]) return (char *)s;
    if (!*s) return 0;
  }
}
static __cq_size __cq_span(const char *s, const char *set, int wanted) {
  __cq_text(s); __cq_text(set);
  __cq_size n = 0;
  for (; s[n]; n++) {
    int found = 0;
    for (const char *c = set; *c; c++) if (*c == s[n]) found = 1;
    if (found != wanted) break;
  }
  return n;
}
__CQ_REPLACE(__cq_size, strspn, (const char *s, const char *set)) { return __cq_span(s, set, 1); }
__CQ_REPLACE(__cq_size, strcspn, (const char *s, const char *set)) { return __cq_span(s, set, 0); }
__CQ_REPLACE(char *, strpbrk, (const char *s, const char *set)) { s += __cq_span(s, set, 0); return *s ? (char *)s : 0; }
__CQ_REPLACE(char *, strtok, (char *s, const char *set)) {
  static char *next;
  if (!s) s = next;
  if (!s) return 0;
  s += __cq_span(s, set, 1);
  if (!*s) return next = 0;
  next = s + __cq_span(s, set, 0);
  if (*next) { __cq_write(next, 1); *next++ = 0; } else next = 0;
  return s;
}
static char *__cq_copy_text(const char *s, __cq_size n, unsigned line) {
  char *to = __cq_new(n + 1, line);
  if (to) __cq_put(to, s, n);
  return to;
}
__CQ_REPLACE(char *, strdup, (const char *s)) { unsigned line = __cq_take_line(); return __cq_copy_text(s, __cq_text(s), line); }
__CQ_REPLACE(char *, strndup, (const char *s, __cq_size n)) { unsigned line = __cq_take_line(); return __cq_copy_text(s, __cq_text_max(s, n), line); }
__CQ_REPLACE(int, memcmp, (const void *a, const void *b, __cq_size n)) {
  __cq_check((__cq_size)a, n); __cq_check((__cq_size)b, n);
  for (__cq_size i = 0; i < n; i++) { int d = ((__cq_byte *)a)[i] - ((__cq_byte *)b)[i]; if (d) return d; }
  return 0;
}
extern long __cq_strtol(const char *, char **, int) __asm__("strtol");
extern double __cq_strtod(const char *, char **) __asm__("strtod");
__CQ_REPLACE(int, atoi, (const char *s)) { __cq_text(s); return (int)__cq_strtol(s, 0, 10); }
__CQ_REPLACE(double, atof, (const char *s)) { __cq_text(s); return __cq_strtod(s, 0); }

/* stdio. The formats are read twice: here, to check each text or address, and by the library. */
typedef __builtin_va_list __cq_args;
extern int __cq_vprintf(const char *, __cq_args) __asm__("vprintf");
extern int __cq_vfprintf(void *, const char *, __cq_args) __asm__("vfprintf");
extern int __cq_vsnprintf(char *, __cq_size, const char *, __cq_args) __asm__("vsnprintf");
extern int __cq_vscanf(const char *, __cq_args) __asm__("vscanf");
extern int __cq_vfscanf(void *, const char *, __cq_args) __asm__("vfscanf");
extern int __cq_vsscanf(const char *, const char *, __cq_args) __asm__("vsscanf");
extern int __cq_putchar(int) __asm__("putchar");
extern int __cq_fputc(int, void *) __asm__("fputc");
extern int __cq_fgetc(void *) __asm__("fgetc");

static void __cq_check_printf(const char *f, __cq_args from) {
  __cq_args args;
  __builtin_va_copy(args, from);
  __cq_text(f);
  for (; *f; f++) {
    if (*f != '%') continue;
    long precision = -1;
    int longs = 0, long_double = 0;
    for (f++; *f && (*f == '-' || *f == '+' || *f == ' ' || *f == '#' || *f == '0'); f++) {}
    if (*f == '*') { __builtin_va_arg(args, int); f++; } else while (*f >= '0' && *f <= '9') f++;
    if (*f == '.') {
      f++;
      if (*f == '*') { precision = __builtin_va_arg(args, int); f++; }
      else for (precision = 0; *f >= '0' && *f <= '9'; f++) precision = precision * 10 + *f - '0';
    }
    for (; *f == 'l' || *f == 'h' || *f == 'z' || *f == 'j' || *f == 't' || *f == 'L'; f++) longs += *f == 'l' ? 1 : *f == 'j' ? 2 : 0, long_double |= *f == 'L';
    if (*f == 's') {
      const char *s = __builtin_va_arg(args, const char *);
      if (precision >= 0) __cq_text_max(s, precision); else __cq_text(s);
    } else if (*f == 'p' || *f == 'n') __builtin_va_arg(args, void *);
    else if (*f && *f != '%') {
      if (*f == 'f' || *f == 'F' || *f == 'e' || *f == 'E' || *f == 'g' || *f == 'G' || *f == 'a' || *f == 'A') {
        if (long_double) __builtin_va_arg(args, long double); else __builtin_va_arg(args, double);
      } else if (longs > 1) __builtin_va_arg(args, long long); else __builtin_va_arg(args, int);
    }
    if (!*f) break;
  }
  __builtin_va_end(args);
}
/* Before reading (after = 0), the room for each value; afterwards, texts without a width. */
static void __cq_check_scanf(const char *f, __cq_args from, int after) {
  __cq_args args;
  __builtin_va_copy(args, from);
  __cq_text(f);
  for (; *f && after != 1; f++) {
    if (*f != '%') continue;
    __cq_size width = 0, size = 4;
    int skip = 0, is_long = 0;
    f++;
    if (*f == '%') continue;
    if (*f == '*') { skip = 1; f++; }
    for (; *f >= '0' && *f <= '9'; f++) width = width * 10 + *f - '0';
    for (; *f == 'l' || *f == 'h' || *f == 'z' || *f == 'j' || *f == 't' || *f == 'L'; f++) {
      if (*f == 'h') size /= 2; else if (*f == 'j' || (*f == 'l' && is_long)) size = 8; else if (*f == 'l') is_long = 1; else if (*f == 'L') size = 16;
    }
    int text = *f == 's' || *f == '[';
    if (*f == 'f' || *f == 'e' || *f == 'g' || *f == 'a') { if (is_long) size = 8; }
    if (*f == 'c') size = width ? width : 1;
    if (text) size = width ? width + 1 : 1;
    if (*f == '[') { f++; if (*f == '^') f++; if (*f == ']') f++; while (*f && *f != ']') f++; }
    if (!*f) break;
    if (skip) continue;
    void *to = __builtin_va_arg(args, void *);
    if (!after) __cq_check_write((__cq_size)to, size);
    else {
      after--;
      if (text && !width) __cq_text(to);
      if (text) __cq_note_stored((__cq_size)to, __cq_text(to) + 1); else __cq_note_stored((__cq_size)to, size);
    }
  }
  __builtin_va_end(args);
}
#define __CQ_WITH_ARGS(last, ...) __cq_args args; __builtin_va_start(args, last); int result = 0; __VA_ARGS__ __builtin_va_end(args); return result;
static int __cq_print_into(char *to, __cq_size n, const char *f, __cq_args args) {
  __cq_check_printf(f, args);
  __cq_args again;
  __builtin_va_copy(again, args);
  int length = __cq_vsnprintf(0, 0, f, again);
  __builtin_va_end(again);
  if (n && length >= 0) __cq_write(to, (__cq_size)length + 1 < n ? (__cq_size)length + 1 : n);
  return __cq_vsnprintf(to, n, f, args);
}
static int __cq_scanned(const char *f, __cq_args args, int read) { if (read > 0) __cq_check_scanf(f, args, read + 1); return read; }
__CQ_REPLACE(int, printf, (const char *f, ...)) { __CQ_WITH_ARGS(f, __cq_check_printf(f, args); result = __cq_vprintf(f, args);) }
__CQ_REPLACE(int, fprintf, (void *to, const char *f, ...)) { __CQ_WITH_ARGS(f, __cq_check_printf(f, args); result = __cq_vfprintf(to, f, args);) }
__CQ_REPLACE(int, sprintf, (char *to, const char *f, ...)) { __CQ_WITH_ARGS(f, result = __cq_print_into(to, 0x7fffffff, f, args);) }
__CQ_REPLACE(int, snprintf, (char *to, __cq_size n, const char *f, ...)) { __CQ_WITH_ARGS(f, result = __cq_print_into(to, n, f, args);) }
__CQ_REPLACE(int, scanf, (const char *f, ...)) { __CQ_WITH_ARGS(f, __cq_check_scanf(f, args, 0); __cq_args copy; __builtin_va_copy(copy, args); result = __cq_vscanf(f, copy); __builtin_va_end(copy); __cq_scanned(f, args, result);) }
__CQ_REPLACE(int, fscanf, (void *in, const char *f, ...)) { __CQ_WITH_ARGS(f, __cq_check_scanf(f, args, 0); __cq_args copy; __builtin_va_copy(copy, args); result = __cq_vfscanf(in, f, copy); __builtin_va_end(copy); __cq_scanned(f, args, result);) }
__CQ_REPLACE(int, sscanf, (const char *s, const char *f, ...)) { __CQ_WITH_ARGS(f, __cq_text(s); __cq_check_scanf(f, args, 0); __cq_args copy; __builtin_va_copy(copy, args); result = __cq_vsscanf(s, f, copy); __builtin_va_end(copy); __cq_scanned(f, args, result);) }
__CQ_REPLACE(int, puts, (const char *s)) { __cq_text(s); while (*s) __cq_putchar(*s++); return __cq_putchar('\\n'); }
__CQ_REPLACE(int, fputs, (const char *s, void *to)) { __cq_text(s); while (*s) __cq_fputc(*s++, to); return 0; }
__CQ_REPLACE(char *, fgets, (char *to, int n, void *in)) {
  __cq_size room = __cq_take_room();
  if (n > 0 && (__cq_size)n > room) __cq_stop("room", 0, 0);
  if (n > 0) __cq_check_write((__cq_size)to, n);
  int i = 0, c = 0;
  while (i < n - 1 && c != '\\n' && (c = __cq_fgetc(in)) >= 0) to[i++] = c;
  if (n <= 0 || (i == 0 && n > 1)) return 0;
  to[i] = 0;
  __cq_note_stored((__cq_size)to, i + 1);
  return to;
}

/* ---- Clang's undefined-behaviour checks: each gets the place in the source ---- */
typedef struct { const char *file; unsigned line, column; } __cq_place;
#define __CQ_UB_ONE(name, kind) void __ubsan_handle_##name##_abort(__cq_place *at, unsigned long a) { __cq_stop(kind, at->line, 0); }
#define __CQ_UB_TWO(name, kind) void __ubsan_handle_##name##_abort(__cq_place *at, unsigned long a, unsigned long b) { __cq_stop(kind, at->line, 0); }
__CQ_UB_ONE(type_mismatch_v1, "pointer")
__CQ_UB_TWO(pointer_overflow, "pointer")
__CQ_UB_ONE(out_of_bounds, "index")
__CQ_UB_ONE(vla_bound_not_positive, "size")
__CQ_UB_TWO(add_overflow, "overflow")
__CQ_UB_TWO(sub_overflow, "overflow")
__CQ_UB_TWO(mul_overflow, "overflow")
__CQ_UB_ONE(negate_overflow, "overflow")
__CQ_UB_TWO(divrem_overflow, "divide")
__CQ_UB_TWO(shift_out_of_bounds, "shift")
`

/** The library functions replaced here. A learner may write one of these themselves. */
export const REPLACED_FUNCTIONS = [...MEMORY_LIBRARY.matchAll(/__CQ_REPLACE\([^,()]+, (\w+)/g)].map(([, name]) => name!)
