/**
 * What C++ needs besides C's library of memory checks (../c/cMemory.ts): `new` and `delete`,
 * exceptions, and `exit`. Compiled once and linked into every C++ program (../c/clangCompiler.ts).
 *
 * Exceptions: the C++ library that comes with the compiler was built without them, so the
 * functions that Clang calls for `throw` and `catch` are here. A program is left to the browser
 * when nothing catches: then cProgram.ts asks `codequest_uncaught` what was thrown.
 * Functions inside the ready-made library, such as `std::stoi`, can't throw. They call
 * `__libcpp_verbose_abort` instead, and the one here throws what they meant.
 *
 * What it reports, besides the kinds in cMemory.ts:
 * - `mismatch`: made with `new[]` and given back with `delete`, or something like it
 * - `uncaught`: an exception that nothing caught, with its type and its text
 * - `library`: the library found a mistake, such as an index outside a vector
 */

/** Clang's options for exceptions, for the learner's code as well. */
export const EXCEPTION_ARGS = ['-fcxx-exceptions', '-fexceptions', '-exception-model=wasm', '-mllvm', '-wasm-enable-eh', '-target-feature', '+exception-handling']

export const CPP_LIBRARY_ARGS = ['-std=gnu++20', '-O1', '-w', ...EXCEPTION_ARGS]

/** What a program's own settings say otherwise (cppDialect.ts): for a program without the checks. */
export const CPP_SETTINGS = 'extern "C" { extern const unsigned __cq_noted, __cq_check_empties; const unsigned __cq_noted = 0, __cq_check_empties = 0; }'

export const CPP_LIBRARY = String.raw`
#include <cstdarg>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <exception>
#include <functional>
#include <new>
#include <stdexcept>
#include <string>
#include <typeinfo>

extern "C" {
void *__cq_make(size_t, unsigned);
void __cq_unmake(void *, unsigned);
[[noreturn]] void __cq_halt(const char *, unsigned, unsigned);
extern unsigned __cq_skip_leaks;
__attribute__((import_module("codequest"), import_name("line"))) unsigned __cq_where();
__attribute__((import_module("codequest"), import_name("exit"))) void __cq_over();
void __cq_check_leaks();
void __cq_throws();
}
enum { NEW = 1, NEW_ARRAY = 2 };

// ---- new and delete ----
static void *make(size_t n, unsigned how) {
  void *p = __cq_make(n, how);
  if (!p) throw std::bad_alloc();
  return p;
}
using std::align_val_t;
using std::nothrow_t;
void *operator new(size_t n) { return make(n, NEW); }
void *operator new[](size_t n) { return make(n, NEW_ARRAY); }
void *operator new(size_t n, const nothrow_t &) noexcept { return __cq_make(n, NEW); }
void *operator new[](size_t n, const nothrow_t &) noexcept { return __cq_make(n, NEW_ARRAY); }
void *operator new(size_t n, align_val_t to) { if (size_t(to) > 16) throw std::bad_alloc(); return make(n, NEW); }
void *operator new[](size_t n, align_val_t to) { if (size_t(to) > 16) throw std::bad_alloc(); return make(n, NEW_ARRAY); }
void *operator new(size_t n, align_val_t to, const nothrow_t &) noexcept { return size_t(to) > 16 ? nullptr : __cq_make(n, NEW); }
void *operator new[](size_t n, align_val_t to, const nothrow_t &) noexcept { return size_t(to) > 16 ? nullptr : __cq_make(n, NEW_ARRAY); }
void operator delete(void *p) noexcept { __cq_unmake(p, NEW); }
void operator delete[](void *p) noexcept { __cq_unmake(p, NEW_ARRAY); }
void operator delete(void *p, size_t) noexcept { __cq_unmake(p, NEW); }
void operator delete[](void *p, size_t) noexcept { __cq_unmake(p, NEW_ARRAY); }
void operator delete(void *p, const nothrow_t &) noexcept { __cq_unmake(p, NEW); }
void operator delete[](void *p, const nothrow_t &) noexcept { __cq_unmake(p, NEW_ARRAY); }
void operator delete(void *p, align_val_t) noexcept { __cq_unmake(p, NEW); }
void operator delete[](void *p, align_val_t) noexcept { __cq_unmake(p, NEW_ARRAY); }
void operator delete(void *p, size_t, align_val_t) noexcept { __cq_unmake(p, NEW); }
void operator delete[](void *p, size_t, align_val_t) noexcept { __cq_unmake(p, NEW_ARRAY); }

// ---- Exceptions ----
__asm__(".globl __cpp_exception\n.tagtype __cpp_exception i32\n__cpp_exception:\n");
namespace {
// The first virtual functions of the type information in libc++abi.
struct Type : std::type_info {
  virtual void a() const;
  virtual void b() const;
  virtual bool can_catch(const Type *thrown, void *&object) const;
};
/** Stands just before each thrown object. A destructor gives a pointer back in WebAssembly.
    While handlers is below 0, the object has been thrown again from inside its catch. */
struct alignas(16) Thrown {
  const std::type_info *type;
  void *(*destroy)(void *);
  void *adjusted;
  int handlers, uses;
  unsigned line;
  Thrown *next;
};
Thrown *caught, *flying;
int uncaught, throws;

Thrown *of(void *object) { return static_cast<Thrown *>(object) - 1; }
void let_go(Thrown *t) {
  if (--t->uses > 0) return;
  if (t->destroy) t->destroy(t + 1);
  free(t);
}
bool is(const std::type_info &type, Thrown *t, void *&object) {
  object = t + 1;
  return static_cast<const Type *>(&type)->can_catch(static_cast<const Type *>(t->type), object);
}
uintptr_t uleb(const uint8_t *&p) {
  uintptr_t value = 0;
  int shift = 0;
  uint8_t byte;
  do { byte = *p++; value |= uintptr_t(byte & 127) << shift; shift += 7; } while (byte & 128);
  return value;
}
intptr_t sleb(const uint8_t *&p) {
  intptr_t value = 0;
  int shift = 0;
  uint8_t byte;
  do { byte = *p++; value |= intptr_t(byte & 127) << shift; shift += 7; } while (byte & 128);
  if ((byte & 64) && shift < 32) value |= -(intptr_t(1) << shift);
  return value;
}

/** Stops the program and says what was thrown: "uncaught:type|text", the type as the compiler writes it. */
[[noreturn]] void report(Thrown *t) {
  static char kind[500] = "uncaught:|";
  if (!t) __cq_halt(kind, 0, 0);
  void *object;
  char value[40] = "";
  const char *text = value;
  if (is(typeid(std::exception), t, object)) text = static_cast<std::exception *>(object)->what();
  else if (*t->type == typeid(int)) snprintf(value, sizeof value, "%d", *reinterpret_cast<int *>(t + 1));
  else if (*t->type == typeid(double)) snprintf(value, sizeof value, "%g", *reinterpret_cast<double *>(t + 1));
  else if (*t->type == typeid(char)) snprintf(value, sizeof value, "%c", *reinterpret_cast<char *>(t + 1));
  else if (*t->type == typeid(const char *)) text = *reinterpret_cast<const char **>(t + 1);
  else if (*t->type == typeid(std::string)) text = reinterpret_cast<std::string *>(t + 1)->c_str();
  snprintf(kind, sizeof kind, "uncaught:%s|%s", t->type->name(), text ? text : "");
  __cq_halt(kind, t->line, 0);
}
[[noreturn]] void on_terminate() { report(caught ? caught : flying); }
__attribute__((constructor(101))) void prepare() { __cq_skip_leaks = 1; std::set_terminate(on_terminate); }
}

extern "C" {
struct { uintptr_t pad; const uint8_t *table; uintptr_t selector; } __wasm_lpad_context;
int __gxx_wasm_personality_v0() { return 0; }

/** Which catch of this place takes the object? 0: none, so it flies on. */
int _Unwind_CallPersonality(void *object) {
  auto &context = __wasm_lpad_context;
  context.selector = 0;
  const uint8_t *p = context.table;
  if (!p) return 0;
  Thrown *t = of(object);
  if (*p++ != 0xff) uleb(p);
  const uint8_t *types = nullptr;
  if (*p++ != 0xff) { uintptr_t n = uleb(p); types = p + n; }
  p++;
  uintptr_t length = uleb(p), action = 0;
  const uint8_t *actions = p + length;
  for (uintptr_t i = 0; p < actions; i++) {
    uleb(p);
    uintptr_t a = uleb(p);
    if (i == context.pad) { action = a; break; }
  }
  if (!action) return 0;
  const uint8_t *at = actions + action - 1;
  for (;;) {
    intptr_t index = sleb(at);
    const uint8_t *from = at;
    intptr_t next = sleb(at);
    if (index > 0) {
      auto *type = reinterpret_cast<const Type *const *>(types)[-index];
      void *adjusted = t + 1;
      if (!type || type->can_catch(static_cast<const Type *>(t->type), adjusted)) {
        t->adjusted = adjusted;
        context.selector = index;
        return 0;
      }
    }
    if (!next) return 0;
    at = from + next;
  }
}

void *__cxa_allocate_exception(size_t n) {
  auto *t = static_cast<Thrown *>(calloc(1, sizeof(Thrown) + n));
  if (!t) std::terminate();
  return t + 1;
}
void __cxa_free_exception(void *object) { free(of(object)); }
[[noreturn]] void __cxa_throw(void *object, std::type_info *type, void *(*destroy)(void *)) {
  Thrown *t = of(object);
  t->type = type;
  t->destroy = destroy;
  t->adjusted = object;
  t->uses = 1;
  // Finding the line takes a moment, so not for very many.
  t->line = throws++ < 2000 ? __cq_where() : 0;
  uncaught++;
  flying = t;
  __cq_throws();
  __builtin_wasm_throw(0, object);
}
void *__cxa_get_exception_ptr(void *object) { return of(object)->adjusted; }
void *__cxa_begin_catch(void *object) {
  Thrown *t = of(object);
  t->handlers = (t->handlers < 0 ? -t->handlers : t->handlers) + 1;
  if (caught != t) { t->next = caught; caught = t; }
  uncaught--;
  return t->adjusted;
}
void __cxa_end_catch() {
  Thrown *t = caught;
  if (!t) return;
  if (t->handlers < 0) {
    if (++t->handlers == 0) caught = t->next;
  } else if (--t->handlers == 0) {
    caught = t->next;
    let_go(t);
  }
}
[[noreturn]] static void again(Thrown *t) {
  t->handlers = -t->handlers;
  uncaught++;
  flying = t;
  __cq_throws();
  __builtin_wasm_throw(0, t + 1);
}
[[noreturn]] void __cxa_rethrow() {
  if (!caught) std::terminate();
  again(caught);
}
// For std::current_exception, std::rethrow_exception and std::uncaught_exceptions.
void *__cxa_current_primary_exception() {
  if (!caught) return nullptr;
  caught->uses++;
  return caught + 1;
}
void __cxa_increment_exception_refcount(void *object) { if (object) of(object)->uses++; }
void __cxa_decrement_exception_refcount(void *object) { if (object) let_go(of(object)); }
void __cxa_rethrow_primary_exception(void *object) {
  if (!object) return;
  if (of(object)->handlers == 0) of(object)->uses++;
  again(of(object));
}
int __cxa_uncaught_exceptions() { return uncaught; }
bool __cxa_uncaught_exception() { return uncaught > 0; }
[[noreturn]] void __cxa_bad_cast() { throw std::bad_cast(); }
[[noreturn]] void __cxa_bad_typeid() { throw std::bad_typeid(); }
[[noreturn]] void __cxa_throw_bad_array_new_length() { throw std::bad_array_new_length(); }

/** The program is over because nothing caught an exception (called by cProgram.ts). */
__attribute__((export_name("codequest_uncaught"))) void __cq_uncaught() { report(flying); }

// ---- The library's own errors ----
/** std::__libcpp_verbose_abort: a mistake that the library noticed, or an exception it can't throw itself. */
[[noreturn]] void __cq_library(const char *format, ...) __asm__("_ZNSt3__222__libcpp_verbose_abortEPKcz");
[[noreturn]] void __cq_library(const char *format, ...) {
  va_list values;
  va_start(values, format);
  auto starts = [&](const char *name) { return strncmp(format, name, strlen(name)) == 0; };
  if (strstr(format, "-fno-exceptions")) {
    if (starts("bad_alloc")) throw std::bad_alloc();
    if (starts("bad_array_new_length")) throw std::bad_array_new_length();
    if (starts("bad_function_call")) throw std::bad_function_call();
    static char text[300];
    text[0] = 0;
    if (strstr(format, "%i")) va_arg(values, int);
    if (strstr(format, "%s")) {
      const char *given = va_arg(values, const char *);
      snprintf(text, sizeof text, "%s", given);
      // std::stoi and the like make a text of their own ("stoi: no conversion"), and can't give it back now.
      if (strstr(given, ": no conversion") || strstr(given, ": out of range")) __cq_unmake(const_cast<char *>(given), NEW);
    }
    if (starts("out_of_range")) throw std::out_of_range(text);
    if (starts("invalid_argument")) throw std::invalid_argument(text);
    if (starts("length_error")) throw std::length_error(text);
    if (starts("domain_error")) throw std::domain_error(text);
    if (starts("range_error")) throw std::range_error(text);
    if (starts("overflow_error")) throw std::overflow_error(text);
    if (starts("logic_error")) throw std::logic_error(text);
    throw std::runtime_error(text);
  }
  static char kind[500] = "library:";
  vsnprintf(kind + 8, sizeof kind - 8, format, values);
  __cq_halt(kind, 0, 0);
}

// ---- The end ----
/** The end of the library's exit. Without the trap, the stop from outside would run the destructors
    of every function that is still busy. */
[[noreturn]] void __cq_exit(int) __asm__("_Exit");
[[noreturn]] void __cq_exit(int) {
  __cq_over();
  __builtin_trap();
}
/** What is still in use at exit isn't a leak, so cProgram.ts asks for this only after main has returned. */
__attribute__((export_name("codequest_end"))) void __cq_end() {
  __cq_skip_leaks = 0;
  __cq_check_leaks();
}
/** Ends a test: its result counts only if nothing is left over. */
[[noreturn]] void __cq_end_test() {
  __cq_skip_leaks = 0;
  exit(0);
}

// What Clang calls that C doesn't need.
void __sanitizer_annotate_contiguous_container(const void *, const void *, const void *, const void *) {}
void __sanitizer_annotate_double_ended_contiguous_container(const void *, const void *, const void *, const void *, const void *, const void *) {}
void __ubsan_handle_alignment_assumption_abort(void *, void *, void *, void *) { __builtin_trap(); }
void __asan_poison_cxx_array_cookie(uintptr_t) {}
uintptr_t __asan_load_cxx_array_cookie(uintptr_t *p) { return *p; }
}
`
