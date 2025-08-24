// assert - это встроенные модуль для Node.js который предоставляет набор функций для выполнения проверок и утверждений в коде.
const assert = require("assert");

// jsonpath - это модуль для работы с JSON путями.
const jsonpath = require("jsonpath");

// Функция для форматирования JSON пути
const formatJsonPath = (basePath, key) => {
  const fullPath = basePath === "$" ? `$.${key}` : `${basePath}.${key}`;
  return jsonpath.stringify(fullPath);
};

// Функция для поиска пути
const findPath = (actual, expected, path = "$") => {
  if (Object.is(actual, expected)) {
    return null;
  }

  if (
    typeof actual !== typeof expected ||
    actual === null ||
    expected === null ||
    actual === undefined ||
    expected === undefined
  ) {
    return path;
  }

  if (typeof actual !== "object") {
    return actual === expected ? null : path;
  }

  if (Array.isArray(actual)) {
    if (!Array.isArray(expected)) {
      return path;
    }

    if (actual.length !== expected.length) {
      return `${path}.length`;
    }

    for (let i = 0; i < actual.length; i++) {
      const result = findPath(
        actual[i],
        expected[i],
        `${path}[${i}]`
      );
      if (result) {
        return result;
      }
    }
    return null;
  }

  const actualKeys = Object.keys(actual);
  const expectedKeys = Object.keys(expected);

  for (const key of expectedKeys) {
    if (!actualKeys.includes(key)) {
      return formatJsonPath(path, key);
    }
  }

  for (const key of actualKeys) {
    if (!expectedKeys.includes(key)) {
      return formatJsonPath(path, key);
    }
  }

  for (const key of actualKeys) {
    const result = findPath(
      actual[key],
      expected[key],
      formatJsonPath(path, key)
    );
    if (result) {
      return result;
    }
  }

  return null;
};

// Функция для проверки объектов
const deepEqual = (actual, expected) => {
  try {
    assert.deepStrictEqual(actual, expected);
    console.log("Тест пройден успешно!");
  } catch (err) {
    const path = findPath(actual, expected);
    console.error(`Ошибка: ${path}`);
    throw new Error(`Объекты не равны по пути: ${path}`);
  }
};

// Тестовые примеры
const obj1 = {
  a: {
    b: 1,
  },
};

const obj2 = {
  a: {
    b: 2,
  },
};

const obj3 = {
  a: {
    b: 1,
  },
};

const obj4 = {
  a: {
    b: 1,
    c: [1, 2, { d: 3 }],
  },
};

const obj5 = {
  a: {
    b: 1,
    c: [1, 2, { d: 4 }],
  },
};

// Тестирование
console.log("=== Testing deepEqual ===");

console.log("\n1. Объекты индентичны:");
deepEqual(obj1, obj1); // OK

console.log("\n2. Разные вложенные свойства:");
try {
  deepEqual(obj1, obj2); // Error: $.a.b
} catch (e) {
  console.log(e.message);
}

console.log("\n3. Объекты индентичны:");
deepEqual(obj1, obj3); // OK

console.log("\n4. Разные вложенные свойства:");
try {
  deepEqual(obj4, obj5); // Error: $.a.c[2].d
} catch (e) {
  console.log(e.message);
}

console.log("\n5. Разница массивов:");
try {
  deepEqual([1, 2, 3], [1, 2, 4]); // Error: $[2]
} catch (e) {
  console.log(e.message);
}

console.log("\n6. Один из аргументов null/undefined:");
try {
  deepEqual(null, [1, 2, 4]); // Error: $[2]
} catch (e) {
  console.log(e.message);
}

console.log("\n7. Один из аргументов примитив");
try {
  deepEqual("string", [1, 2, 4]); // Error: $[2]
} catch (e) {
  console.log(e.message);
}
