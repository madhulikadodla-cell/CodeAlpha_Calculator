"use strict";

const expressionDisplay = document.querySelector("[data-expression]");
const resultDisplay = document.querySelector("[data-result]");
const errorDisplay = document.querySelector("[data-error]");
const historyList = document.querySelector("[data-history]");
const themeToggle = document.querySelector(".theme-toggle");
const keypad = document.querySelector(".keypad");

let expression = "";
let justCalculated = false;
let history = [];

const operators = ["+", "-", "×", "÷"];

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    throw new Error("Result is outside the supported range.");
  }

  const rounded = Number(value.toPrecision(15));
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

function tokenize(input) {
  const tokens = [];
  let index = 0;

  while (index < input.length) {
    const character = input[index];

    if (/\s/.test(character)) {
      index += 1;
      continue;
    }

    if (/[0-9.]/.test(character)) {
      const numberMatch = input.slice(index).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);
      if (!numberMatch) {
        throw new Error("Invalid number.");
      }

      tokens.push({ type: "number", value: Number(numberMatch[0]) });
      index += numberMatch[0].length;
      continue;
    }

    if (["+", "-", "×", "÷", "*", "/", "%", "(", ")"].includes(character)) {
      tokens.push({ type: "operator", value: character });
      index += 1;
      continue;
    }

    throw new Error("Invalid character.");
  }

  return tokens;
}

function evaluate(input) {
  const tokens = tokenize(input);
  let position = 0;

  function parseExpression() {
    let value = parseTerm();

    while (tokens[position] && ["+", "-"].includes(tokens[position].value)) {
      const operator = tokens[position].value;
      position += 1;
      const right = parseTerm();
      value = operator === "+" ? value + right : value - right;
    }

    return value;
  }

  function parseTerm() {
    let value = parseUnary();

    while (tokens[position] && ["×", "÷", "*", "/"].includes(tokens[position].value)) {
      const operator = tokens[position].value;
      position += 1;
      const right = parseUnary();

      if ((operator === "÷" || operator === "/") && right === 0) {
        throw new Error("Cannot divide by zero.");
      }

      value = operator === "×" || operator === "*" ? value * right : value / right;
    }

    return value;
  }

  function parseUnary() {
    if (tokens[position] && ["+", "-"].includes(tokens[position].value)) {
      const operator = tokens[position].value;
      position += 1;
      const value = parseUnary();
      return operator === "-" ? -value : value;
    }

    return parsePostfix();
  }

  function parsePostfix() {
    let value = parsePrimary();

    while (tokens[position] && tokens[position].value === "%") {
      position += 1;
      value /= 100;
    }

    return value;
  }

  function parsePrimary() {
    const token = tokens[position];

    if (!token) {
      throw new Error("Incomplete expression.");
    }

    if (token.value === "(") {
      position += 1;
      const value = parseExpression();
      if (!tokens[position] || tokens[position].value !== ")") {
        throw new Error("Unclosed parentheses.");
      }
      position += 1;
      return value;
    }

    if (token.type !== "number") {
      throw new Error("Expected a number.");
    }

    position += 1;
    return token.value;
  }

  if (tokens.length === 0) {
    throw new Error("Enter a calculation.");
  }

  const result = parseExpression();
  if (position !== tokens.length) {
    throw new Error("Incomplete expression.");
  }

  return result;
}

function updateDisplay() {
  expressionDisplay.textContent = expression || "0";
  errorDisplay.textContent = "";

  if (!expression) {
    resultDisplay.textContent = "0";
    return;
  }

  try {
    resultDisplay.textContent = formatNumber(evaluate(expression));
  } catch (error) {
    resultDisplay.textContent = "—";
    if (error.message === "Cannot divide by zero.") {
      errorDisplay.textContent = error.message;
    }
  }
}

function appendValue(value) {
  if (/^\d$/.test(value)) {
    if (justCalculated) {
      expression = "";
    }

    const currentNumber = expression.split(/[+\-×÷]/).pop();
    if (currentNumber === "0") {
      expression = expression.slice(0, -1) + value;
    } else {
      expression += value;
    }
    justCalculated = false;
    updateDisplay();
    return;
  }

  if (value === ".") {
    if (justCalculated) {
      expression = "";
      justCalculated = false;
    }

    const currentNumber = expression.split(/[+\-×÷]/).pop();
    if (currentNumber.includes(".")) {
      return;
    }
    expression += currentNumber === "" ? "0." : ".";
    updateDisplay();
    return;
  }

  if (value === "%") {
    if (!expression || operators.includes(expression.slice(-1)) || expression.endsWith("%")) {
      return;
    }
    expression += value;
    justCalculated = false;
    updateDisplay();
    return;
  }

  if (operators.includes(value)) {
    if (justCalculated) {
      justCalculated = false;
    }

    const lastCharacter = expression.slice(-1);
    if (!expression) {
      if (value === "-") {
        expression = "-";
      } else {
        return;
      }
    } else if (operators.includes(lastCharacter)) {
      if (value === "-" && lastCharacter !== "-") {
        expression += value;
      } else if (expression.length > 1 || lastCharacter !== "-") {
        expression = expression.slice(0, -1) + value;
      }
    } else {
      expression += value;
    }
    updateDisplay();
  }
}

function calculate() {
  if (!expression) {
    return;
  }

  try {
    const answer = formatNumber(evaluate(expression));
    history.unshift({ expression, result: answer });
    history = history.slice(0, 8);
    renderHistory();
    expression = answer;
    justCalculated = true;
    updateDisplay();
  } catch (error) {
    errorDisplay.textContent = error.message;
    resultDisplay.textContent = "Error";
  }
}

function deleteLast() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  updateDisplay();
}

function renderHistory() {
  historyList.replaceChildren();

  if (history.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "history-empty";

    const icon = document.createElement("span");
    icon.className = "history-empty-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "↗";

    const message = document.createElement("span");
    message.textContent = "Your calculations will show up here.";
    emptyItem.append(icon, message);
    historyList.append(emptyItem);
    return;
  }

  history.forEach((item, index) => {
    const listItem = document.createElement("li");
    const button = document.createElement("button");
    button.className = "history-item";
    button.type = "button";
    button.dataset.historyIndex = String(index);
    button.setAttribute("aria-label", `${item.expression} equals ${item.result}. Use result.`);

    const formula = document.createElement("span");
    formula.className = "history-expression";
    formula.textContent = item.expression;

    const answer = document.createElement("span");
    answer.className = "history-result";
    answer.textContent = `= ${item.result}`;

    button.append(formula, answer);
    listItem.append(button);
    historyList.append(listItem);
  });
}

function clearAll() {
  expression = "";
  justCalculated = false;
  updateDisplay();
}

function setTheme(theme) {
  document.body.dataset.theme = theme;
  const isLight = theme === "light";
  themeToggle.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} theme`);
  try {
    localStorage.setItem("prism-calculator-theme", theme);
  } catch {
    // Theme changes still work for this visit when storage is unavailable.
  }
}

try {
  const savedTheme = localStorage.getItem("prism-calculator-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    setTheme(savedTheme);
  }
} catch {
  // Use the default dark theme when storage is unavailable.
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  if (button.dataset.action === "clear") {
    clearAll();
  } else if (button.dataset.action === "delete") {
    deleteLast();
  } else if (button.dataset.action === "calculate") {
    calculate();
  } else if (button.dataset.value) {
    appendValue(button.dataset.value);
  }
});

historyList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-history-index]");
  if (!button) {
    return;
  }

  const item = history[Number(button.dataset.historyIndex)];
  if (item) {
    expression = item.result;
    justCalculated = true;
    updateDisplay();
  }
});

document.querySelector('[data-action="clear-history"]').addEventListener("click", () => {
  history = [];
  renderHistory();
});

themeToggle.addEventListener("click", () => {
  setTheme(document.body.dataset.theme === "light" ? "dark" : "light");
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    appendValue(event.key);
  } else if (event.key === ".") {
    appendValue(".");
  } else if (event.key === "%") {
    appendValue("%");
  } else if (["+", "-"].includes(event.key)) {
    appendValue(event.key);
  } else if (event.key === "*") {
    appendValue("×");
  } else if (event.key === "/") {
    event.preventDefault();
    appendValue("÷");
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Backspace") {
    deleteLast();
  } else if (event.key === "Escape") {
    clearAll();
  }
});

updateDisplay();
