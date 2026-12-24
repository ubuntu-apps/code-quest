// Functions and references side quest (easy): A unit converter. Lesson, Try-it snippets, challenges and quiz.
import { cpp, fnGives, fnProgram, fnTask, makeProject, mc, program, snippet } from '../_builders.mjs'

const S = ['string']
export default makeProject('easy', {
  id: 'proj_converter',
  title: 'A unit converter',
  paragraphs: [
    'Build a converter that understands lines such as `5 km mi` and answers `5 km = 3.10752 mi`.',
    'The trick is to go through one unit in the middle. Every length is first turned into metres, and then into the unit you want. With 6 units you then need 6 numbers, not 36 formulas:',
    '```text\nm 1      km 1000    cm 0.01\nin 0.0254    ft 0.3048    mi 1609\n```',
    'So one function tells how many metres a unit has, and another uses it twice. A unit that nobody knows has 0 metres, which makes it easy to recognise.',
    'At the end, a small loop reads one line after the other.',
  ],
  sandboxCode: fnProgram(cpp`double metres_in(const std::string& unit) {
    if (unit == "km") {
        return 1000;
    }
    if (unit == "mi") {
        return 1609;
    }
    return 0;
}`, cpp`double metres = 5 * metres_in("km");
std::cout << metres / metres_in("mi") << "\n";`, S),
  sandboxSnippets: [
    snippet('Read three things', program(cpp`double value = 0;
std::string from, to;
while (std::cin >> value >> from >> to) {
    std::cout << value << " | " << from << " | " << to << "\n";
}`).replace('#include <iostream>', '#include <iostream>\n#include <string>')),
  ],
  challenges: [
    fnTask('easy', 'Kilometres and miles', {
      prompt: 'Write `km_to_miles` and `miles_to_km`. One mile is `1.609` km.',
      write: cpp`double km_to_miles(double km) {
    return km / 1.609;
}

double miles_to_km(double miles) {
    return miles * 1.609;
}`,
      main: cpp`std::cout << km_to_miles(16.09) << " " << miles_to_km(2) << "\n";`,
      hint: 'One divides and the other multiplies.',
      shows: '10 3.218',
      calls: [['km_to_miles(0)', 0], ['miles_to_km(km_to_miles(7))', 7]],
    }),
    fnTask('easy', 'Temperatures', {
      prompt: 'Write `to_fahrenheit` (times 9, divided by 5, plus 32) and `to_celsius` for the way back. Both work with `double`.',
      write: cpp`double to_fahrenheit(double celsius) {
    return celsius * 9 / 5 + 32;
}

double to_celsius(double fahrenheit) {
    return (fahrenheit - 32) * 5 / 9;
}`,
      main: cpp`std::cout << to_fahrenheit(20) << " " << to_celsius(212) << "\n";`,
      hint: 'Going back, everything is undone in the opposite order: first minus 32, then times 5, divided by 9.',
      shows: '68 100',
      calls: [['to_fahrenheit(-40)', -40], ['to_celsius(32)', 0], ['to_celsius(to_fahrenheit(21.5))', 21.5]],
    }),
    fnTask('medium', 'How many metres?', {
      prompt: 'Write `metres_in`, which takes a unit as text and returns how many metres it has: m 1, km 1000, cm 0.01, in 0.0254, ft 0.3048, mi 1609. For all others return 0.',
      headers: S,
      write: cpp`double metres_in(const std::string& unit) {
    if (unit == "m") {
        return 1;
    }
    if (unit == "km") {
        return 1000;
    }
    if (unit == "cm") {
        return 0.01;
    }
    if (unit == "in") {
        return 0.0254;
    }
    if (unit == "ft") {
        return 0.3048;
    }
    if (unit == "mi") {
        return 1609;
    }
    return 0;
}`,
      main: cpp`std::cout << metres_in("km") << " " << metres_in("ft") << "\n";`,
      hint: 'One `if` with a `return` for each unit, and `return 0;` at the end.',
      shows: '1000 0.3048',
      calls: [['metres_in("m")', 1], ['metres_in("cm") * 100', 1], ['metres_in("in") * 100', 2.54], ['metres_in("mi")', 1609], ['metres_in("kg")', 0], ['metres_in("")', 0]],
    }),
    fnTask('medium', 'From any to any', {
      prompt: 'Write `convert`, which takes a value and two units, and returns the value in the second unit. Use `metres_in`. If a unit is unknown, return -1.',
      headers: S,
      above: cpp`double metres_in(const std::string& unit) {
    if (unit == "m") return 1;
    if (unit == "km") return 1000;
    if (unit == "cm") return 0.01;
    if (unit == "in") return 0.0254;
    if (unit == "ft") return 0.3048;
    if (unit == "mi") return 1609;
    return 0;
}`,
      write: cpp`double convert(double value, const std::string& from, const std::string& to) {
    double have = metres_in(from);
    double want = metres_in(to);
    if (have == 0 || want == 0) {
        return -1;
    }
    return value * have / want;
}`,
      main: cpp`std::cout << convert(2.5, "km", "m") << " " << convert(12, "in", "ft") << "\n";`,
      hint: 'Into metres: `value * metres_in(from)`. Out of them: divided by `metres_in(to)`. Check for 0 first.',
      shows: '2500 1',
      calls: [['convert(3, "m", "m")', 3], ['convert(1, "ft", "cm")', 30.48], ['convert(1, "m", "kg")', -1], ['convert(1, "x", "m")', -1]],
    }),
    fnTask('hard', 'One text for each answer', {
      prompt: 'Write `describe`, which takes a value and two units and returns a text such as `5 km = 5000 m`. For an unknown unit it returns `I don\'t know kg`, with the name of the first unknown one. `convert` and `metres_in` are ready. Write numbers with the ready function `number_text`.',
      headers: ['sstream', 'string'],
      above: cpp`double metres_in(const std::string& unit) {
    if (unit == "m") return 1;
    if (unit == "km") return 1000;
    if (unit == "cm") return 0.01;
    if (unit == "in") return 0.0254;
    if (unit == "ft") return 0.3048;
    if (unit == "mi") return 1609;
    return 0;
}

double convert(double value, const std::string& from, const std::string& to) {
    return value * metres_in(from) / metres_in(to);
}

// A number as std::cout would show it
std::string number_text(double number) {
    std::ostringstream out;
    out << number;
    return out.str();
}`,
      write: cpp`std::string describe(double value, const std::string& from, const std::string& to) {
    if (metres_in(from) == 0) {
        return "I don't know " + from;
    }
    if (metres_in(to) == 0) {
        return "I don't know " + to;
    }
    return number_text(value) + " " + from + " = " + number_text(convert(value, from, to)) + " " + to;
}`,
      main: cpp`std::cout << describe(5, "km", "m") << "\n";
std::cout << describe(1, "m", "kg") << "\n";`,
      hint: 'Deal with the unknown units first, `from` before `to`. Then join the parts with `+`.',
      shows: "5 km = 5000 m\nI don't know kg",
      calls: [['describe(2.5, "ft", "in")', '"2.5 ft = 30 in"'], ['describe(1, "a", "b")', '"I don\'t know a"']],
    }),
    fnTask('expert', 'The converter', {
      prompt: 'Now the whole program: write `metres_in` and `answer`, which takes a value and two units and shows the line. `main` reads until the input ends. Besides lengths, let it know the weights g (1), kg (1000) and lb (453.6), with a second function `grams_in`. Units of different kinds give `Not possible`.\n\n```text\n5 km = 5000 m\n2 kg = 2000 g\nNot possible\n```',
      headers: S,
      write: cpp`double metres_in(const std::string& unit) {
    if (unit == "m") return 1;
    if (unit == "km") return 1000;
    if (unit == "cm") return 0.01;
    if (unit == "in") return 0.0254;
    if (unit == "ft") return 0.3048;
    if (unit == "mi") return 1609;
    return 0;
}

double grams_in(const std::string& unit) {
    if (unit == "g") return 1;
    if (unit == "kg") return 1000;
    if (unit == "lb") return 453.6;
    return 0;
}

void answer(double value, const std::string& from, const std::string& to) {
    double have = metres_in(from), want = metres_in(to);
    if (have == 0 || want == 0) {
        have = grams_in(from);
        want = grams_in(to);
    }
    if (have == 0 || want == 0) {
        std::cout << "Not possible\n";
        return;
    }
    std::cout << value << " " << from << " = " << value * have / want << " " << to << "\n";
}`,
      main: cpp`double value = 0;
std::string from, to;
while (std::cin >> value >> from >> to) {
    answer(value, from, to);
}`,
      hint: 'Try the lengths first. If one of the two units isn\'t a length, try the weights. If that fails too, it isn\'t possible.',
      input: '5 km m\n2 kg g\n3 kg m\n',
      shows: '5 km = 5000 m\n2 kg = 2000 g\nNot possible',
      again: { input: '10 lb kg\n1 x y\n3 ft in\n', shows: '10 lb = 4.536 kg\nNot possible\n3 ft = 36 in' },
    }),
  ],
  questions: [
    mc('Why go through metres?', ['Each unit needs only one number then', 'Metres are more exact', 'C++ can only calculate in metres', 'It needs fewer variables'], 0, 'Otherwise every pair of units would need its own formula.'),
    mc('How do you turn 3 ft into cm with this idea?', ['3 * 0.3048 / 0.01', '3 * 0.3048 * 0.01', '3 / 0.3048 / 0.01', '3 + 0.3048'], 0, 'Into metres by multiplying, out of them by dividing.'),
    mc('What does `metres_in("kg")` return, and why?', ['0, as a sign for "not known"', '1000', 'An error', '1'], 0, 'No real unit has 0 metres.'),
    mc('How do you add a seventh unit?', ['With one more line in metres_in', 'With twelve new formulas', 'With a new program', 'With another main'], 0, 'That is what the good cut is worth.'),
    mc('Which test checks both directions at once?', ['to_celsius(to_fahrenheit(21.5)) gives 21.5', 'to_celsius(0)', 'to_fahrenheit(100) > 0', 'None'], 0, 'There and back must lead to the start.', fnGives('21.5', 'double f(double c) { return c * 9 / 5 + 32; }\ndouble c(double f) { return (f - 32) * 5 / 9; }', 'std::cout << c(f(21.5));')),
    mc('When does `while (std::cin >> value >> from >> to)` end?', ['When no complete line of three comes any more', 'After three rounds', 'At the unit m', 'Never'], 0, 'All three must be read.'),
  ],
})
