const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const keypad = document.getElementById("keypad");

let expression = "";
let justCalculated = false;

function updateDisplay(preview = true) {
  expressionDisplay.textContent = expression || "Ready";
  if (!expression) {
    resultDisplay.textContent = "0";
    return;
  }
  if (preview) {
    try {
      const value = evaluateExpression(expression);
      resultDisplay.textContent = formatNumber(value);
    } catch {
      resultDisplay.textContent = " ";
    }
  }
}

function formatNumber(number) {
  if (!Number.isFinite(number)) throw new Error("Invalid result");
  const rounded = Number.parseFloat(number.toPrecision(12));
  return String(rounded);
}

// A small recursive-descent parser keeps calculations independent of eval().
function evaluateExpression(input) {
  const tokens = input.match(/(?:\d+\.?\d*|\.\d+)|[()+\-*/]/g) || [];
  if (tokens.join("") !== input.replace(/\s/g, "")) throw new Error("Invalid expression");
  let position = 0;

  function parseExpression() {
    let value = parseTerm();
    while (tokens[position] === "+" || tokens[position] === "-") {
      const operator = tokens[position++];
      const right = parseTerm();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  }

  function parseTerm() {
    let value = parseFactor();
    while (tokens[position] === "*" || tokens[position] === "/") {
      const operator = tokens[position++];
      const right = parseFactor();
      if (operator === "/" && right === 0) throw new Error("Cannot divide by zero");
      value = operator === "*" ? value * right : value / right;
    }
    return value;
  }

  function parseFactor() {
    const token = tokens[position];
    if (token === "+" || token === "-") {
      position++;
      const value = parseFactor();
      return token === "-" ? -value : value;
    }
    if (token === "(") {
      position++;
      const value = parseExpression();
      if (tokens[position] !== ")") throw new Error("Missing closing bracket");
      position++;
      return value;
    }
    if (token && (/^(?:\d+\.?\d*|\.\d+)$/.test(token))) {
      position++;
      return Number(token);
    }
    throw new Error("Invalid expression");
  }

  if (!tokens.length) throw new Error("Empty expression");
  const answer = parseExpression();
  if (position !== tokens.length || !Number.isFinite(answer)) throw new Error("Invalid expression");
  return answer;
}

function appendValue(value) {
  if (justCalculated && /[0-9.(]/.test(value)) expression = "";
  justCalculated = false;

  const last = expression.slice(-1);
  if (["+", "-", "*", "/"].includes(value)) {
    if (!expression && value !== "-") return;
    if (["+", "-", "*", "/"].includes(last)) expression = expression.slice(0, -1);
  }
  if (value === ".") {
    const currentNumber = expression.split(/[+\-*/()]/).pop();
    if (currentNumber.includes(".")) return;
    if (!currentNumber) value = "0.";
  }
  expression += value;
  updateDisplay();
}

function clearAll() {
  expression = "";
  justCalculated = false;
  updateDisplay(false);
}

function backspace() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  updateDisplay();
}

function calculate() {
  try {
    const answer = evaluateExpression(expression);
    expressionDisplay.textContent = expression + " =";
    resultDisplay.textContent = formatNumber(answer);
    expression = formatNumber(answer);
    justCalculated = true;
  } catch (error) {
    resultDisplay.textContent = error.message === "Cannot divide by zero" ? "Cannot divide by 0" : "Error";
    justCalculated = false;
  }
}

function handleAction(action) {
  if (action === "clear") clearAll();
  if (action === "backspace") backspace();
  if (action === "calculate") calculate();
}

keypad.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.action) handleAction(button.dataset.action);
  else if (button.dataset.value) appendValue(button.dataset.value);
});

document.addEventListener("keydown", event => {
  if (/^[0-9.+\-*/()]$/.test(event.key)) {
    event.preventDefault();
    appendValue(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Backspace") {
    backspace();
  } else if (event.key === "Escape" || event.key.toLowerCase() === "c") {
    clearAll();
  }
});

updateDisplay(false);
