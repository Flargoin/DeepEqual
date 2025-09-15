// assert - это встроенные модуль для Node.js который предоставляет набор функций для выполнения проверок и утверждений в коде.
const assert = require("assert");

// jsonpath - это модуль для работы с JSON путями.
const jsonpath = require("jsonpath");

// isObject - функция для проверки на объект.
const isObject = (value) => {
  return value !== null && typeof value === "object";
};

// isObject - функция для проверки на массив.
const isArray = (value) => {
  return Array.isArray(value);
};

// deepEqual - функция для глубокого сравнения двух объектов и выявления пути к различию
const deepEqual = (actual, expected, path = "$") => {
  if (actual === expected) {
    if (path === "$") {
      console.log("OK", JSON.stringify(actual), JSON.stringify(expected));
    }
    return true;
  }

  // Проверка на null/undefined
  if (actual === null || expected === null || actual === undefined || expected === undefined) {
    console.log(`Error: Один из аргументов является null или undefined. ${path}`);
    return false;
  }

  // Проверка типов
  if (typeof actual !== typeof expected) {
    console.log(`Error: Разные типы. ${path} - actual: ${typeof actual}, expected: ${typeof expected}`);
    return false;
  }

  // Сравнение примитивов
  if (!isObject(actual) && !isArray(actual)) {
    console.log(`Error: Примитивные значения не равны. ${path} - actual: ${actual}, expected: ${expected}`);
    return false;
  }

  // Сравнение массивов
  if (isArray(actual) && isArray(expected)) {
    if (actual.length !== expected.length) {
      console.log(`Error: Массивы разной длины. ${path} - actual: ${actual.length}, expected: ${expected.length}`);
      return false;
    }
    
    for (let i = 0; i < actual.length; i++) {
      const currentPath = `${path}[${i}]`;
      if (!deepEqual(actual[i], expected[i], currentPath)) {
        return false; // Рекурсия останавливается при первом различии
      }
    }
    return true;
  }

  // Сравнение объектов
  if (isObject(actual) && isObject(expected)) {
    const actualKeys = Object.keys(actual);
    const expectedKeys = Object.keys(expected);
    
    // Проверка количества свойств
    if (actualKeys.length !== expectedKeys.length) {
      console.log(`Error: Объекты имеют разное количество свойств. ${path} - actual: ${actualKeys.length}, expected: ${expectedKeys.length}`);
      return false;
    }

    // Проверка наличия всех ключей
    for (const key of actualKeys) {
      if (!expectedKeys.includes(key)) {
        console.log(`Error: Свойство '${key}' отсутствует в expected. ${path}.${key}`);
        return false;
      }
    }

    for (const key of expectedKeys) {
      if (!actualKeys.includes(key)) {
        console.log(`Error: Свойство '${key}' отсутствует в actual. ${path}.${key}`);
        return false;
      }
    }

    // Рекурсивное сравнение свойств
    for (const key of actualKeys) {
      const currentPath = `${path}.${key}`;
      if (!deepEqual(actual[key], expected[key], currentPath)) {
        return false; // Рекурсия останавливается при первом различии
      }
    }
    return true;
  }

  // Если дошли до сюда, значит что-то пошло не так
  console.log(`Error: Неожиданная ситуация при сравнении. ${path}`);
  return false;
};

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
    c: {
      d: 4,
    },
  },
};

const arr1 = [1, 2, 3, 4];
const arr2 = [5, 6, 7];

const arr3 = [3, 4, 5];
const arr4 = [3, 4, 5];

const val1 = 1;
const val2 = 2;

const nothing = null;
const undef = undefined;

console.log("=== Тест 1: Одинаковые объекты ===");
deepEqual(obj1, obj1);
// OK

console.log("\n=== Тест 2: Разные значения в объектах ===");
deepEqual(obj1, obj2);
// Error: $.a.b

console.log("\n=== Тест 3: Объекты с разной структурой ===");
deepEqual(obj1, obj3);
// Error: $.a.c

console.log("\n=== Тест 4: Массивы разной длины ===");
deepEqual(arr1, arr2);
// Error: $.length

console.log("\n=== Тест 5: Одинаковые массивы ===");
deepEqual(arr3, arr4);
// OK

console.log("\n=== Тест 6: Разные примитивы ===");
deepEqual(val1, val2);
// Error: $

console.log("\n=== Тест 7: null vs undefined ===");
deepEqual(nothing, undef);
// Error: $

console.log("\n=== Тест 8: Вложенные объекты ===");
const nested1 = { a: { b: { c: 1 } } };
const nested2 = { a: { b: { c: 2 } } };
deepEqual(nested1, nested2);
// Error: $.a.b.c

console.log("\n=== Тест 9: Массивы с объектами ===");
const arrWithObjects1 = [{ id: 1, name: "test" }, { id: 2, name: "test2" }];
const arrWithObjects2 = [{ id: 1, name: "test" }, { id: 2, name: "different" }];
deepEqual(arrWithObjects1, arrWithObjects2);
// Error: $[1].name

console.log("\n=== Тест 10: Смешанные типы ===");
const mixed1 = { arr: [1, 2, { nested: "value" }] };
const mixed2 = { arr: [1, 2, { nested: "different" }] };
deepEqual(mixed1, mixed2);
// Error: $.arr[2].nested
