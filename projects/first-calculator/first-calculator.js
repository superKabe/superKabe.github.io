const terminal = document.querySelector("[data-calculator-terminal]");
const output = document.querySelector("[data-terminal-output]");
const form = document.querySelector("[data-terminal-form]");
const input = document.querySelector("[data-terminal-input]");
const history = [];
let historyIndex = 0;

class ExpressionParser {
  constructor(source) {
    this.source = source.replace(/\s+/g, "");
    this.position = 0;
  }

  parse() {
    if (!this.source) throw new Error("Enter an expression after the prompt.");
    const value = this.parseExpression();
    if (this.position < this.source.length) throw new Error(`Unexpected character "${this.peek()}".`);
    if (!Number.isFinite(value)) throw new Error("That result is outside the supported number range.");
    return value;
  }

  parseExpression() {
    let value = this.parseTerm();
    while (this.peek() === "+" || this.peek() === "-") {
      const operator = this.consume();
      const right = this.parseTerm();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  }

  parseTerm() {
    let value = this.parseFactor();
    while (this.peek() === "*" || this.peek() === "/") {
      const operator = this.consume();
      const right = this.parseFactor();
      if (operator === "/" && right === 0) throw new Error("Cannot divide by zero.");
      value = operator === "*" ? value * right : value / right;
    }
    return value;
  }

  parseFactor() {
    if (this.peek() === "+") { this.consume(); return this.parseFactor(); }
    if (this.peek() === "-") { this.consume(); return -this.parseFactor(); }
    if (this.peek() === "(") {
      this.consume();
      const value = this.parseExpression();
      if (this.consume() !== ")") throw new Error("Missing a closing parenthesis.");
      return value;
    }
    return this.parseNumber();
  }

  parseNumber() {
    const start = this.position;
    let decimalPoints = 0;
    while (/\d|\./.test(this.peek() || "")) {
      if (this.peek() === ".") decimalPoints += 1;
      this.consume();
    }
    const token = this.source.slice(start, this.position);
    if (!token || decimalPoints > 1 || token === ".") throw new Error("Expected a number.");
    return Number(token);
  }

  peek() { return this.source[this.position]; }
  consume() { return this.source[this.position++]; }
}

function addLine(text = "", className = "") {
  const line = document.createElement("p");
  line.textContent = text;
  if (className) line.className = className;
  output?.append(line);
}

function addSpace() { addLine("", "spacer"); }

function formatResult(value) {
  if (Object.is(value, -0)) return "0";
  if (Number.isInteger(value)) return String(value);
  return String(Number(value.toPrecision(12)));
}

function run(rawCommand) {
  const command = rawCommand.trim();
  if (!command) return;
  history.push(command);
  historyIndex = history.length;
  addLine(`C:\\Users\\Kaden\\calculator> ${command}`);

  switch (command.toLowerCase()) {
    case "clear":
    case "cls":
      output.replaceChildren();
      return;
    case "help":
      addLine("Enter a math expression using +, -, *, /, decimals, and parentheses.", "muted");
      addLine("Commands: help, about, history, clear", "muted");
      addLine("Example: 12 / (2 + 1)", "muted");
      break;
    case "about":
      addLine("A browser reconstruction of my first coding project from around 2016.", "muted");
      addLine("The original was probably Java. This version is vanilla JavaScript.", "muted");
      break;
    case "history":
      if (history.length === 1) addLine("No earlier commands yet.", "muted");
      else history.slice(0, -1).forEach((item, index) => addLine(`${index + 1}  ${item}`, "muted"));
      break;
    default:
      try {
        const result = new ExpressionParser(command).parse();
        addLine(`= ${formatResult(result)}`, "result");
      } catch (error) {
        addLine(`Error: ${error.message}`, "error");
      }
  }
  addSpace();
}

function submitExample(value) {
  if (!input) return;
  input.value = value;
  input.focus();
  form?.requestSubmit();
}

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  run(input.value);
  input.value = "";
  terminal?.scrollTo({ top: terminal.scrollHeight, behavior: "smooth" });
});

input?.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
  event.preventDefault();
  historyIndex += event.key === "ArrowUp" ? -1 : 1;
  historyIndex = Math.max(0, Math.min(historyIndex, history.length));
  input.value = history[historyIndex] || "";
  window.requestAnimationFrame(() => input.setSelectionRange(input.value.length, input.value.length));
});

terminal?.addEventListener("click", () => input?.focus());
document.querySelectorAll("[data-example]").forEach((button) => button.addEventListener("click", () => submitExample(button.dataset.example)));

addLine("Microsoft Windows [Version 10.0.14393]", "muted");
addLine("(c) 2016 Microsoft Corporation. All rights reserved.", "muted");
addSpace();
addLine("KADEN'S CALCULATOR");
addLine("Type a math expression and press Enter.");
addLine("Type HELP for instructions or ABOUT for the story.");
addSpace();
