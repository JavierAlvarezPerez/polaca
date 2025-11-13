import "./styles.css";
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

const operacionInput = document.getElementById("operacion");
const notacion = document.getElementById("notacion");
const resultadoDiv = document.getElementById("resultado");
const almacenarBtn = document.getElementById("almacenarBtn");
const historialDiv = document.getElementById("historial");

// Historial persistente
let historial = JSON.parse(localStorage.getItem("historial")) || [];
actualizarHistorial();

// --- Procesar operación ---
function procesarOperacion(operacion) {
  let convertido = "";
  let resultadoFinal;

  try {
    if (notacion.value === "normal-to-polaca") {
      convertido = normalAPolaca(operacion);
      resultadoFinal = eval(operacion);
    } else {
      convertido = polacaANormal(operacion);
      resultadoFinal = eval(convertido);
    }
  } catch {
    convertido = "Error en la expresión";
    resultadoFinal = "Error";
  }

  resultadoDiv.innerHTML = `<b>Entrada:</b> ${operacion}<br>
                            <b>Convertido:</b> ${convertido}<br>
                            <b>Resultado:</b> ${resultadoFinal}`;
  return { operacion, convertido, resultadoFinal };
}

// --- Normal a prefija (polaca) ---
function normalAPolaca(expr) {
  // Convertir infijo a postfijo usando Shunting Yard
  const prec = { '+':1, '-':1, '*':2, '/':2 };
  const ops = [];
  const output = [];
  const tokens = expr.match(/\d+|[+\-*/()]/g);

  for (let token of tokens) {
    if (/\d+/.test(token)) output.push(token);
    else if (["+", "-", "*", "/"].includes(token)) {
      while (ops.length && ops[ops.length-1] !== '(' && prec[ops[ops.length-1]] >= prec[token])
        output.push(ops.pop());
      ops.push(token);
    }
    else if (token === '(') ops.push(token);
    else if (token === ')') {
      while (ops.length && ops[ops.length-1] !== '(') output.push(ops.pop());
      ops.pop(); // quitar '('
    }
  }
  while (ops.length) output.push(ops.pop());

  // Convertir postfijo a prefija
  const stack = [];
  for (let t of output) {
    if (/\d+/.test(t)) stack.push(t);
    else {
      const b = stack.pop();
      const a = stack.pop();
      stack.push(`${t} ${a} ${b}`);
    }
  }
  return stack[0];
}

// --- Prefija a normal (recursiva) ---
function polacaANormal(expr) {
  const tokens = expr.trim().split(/\s+/);
  let index = 0;

  function parse() {
    const token = tokens[index++];
    if (/\d+/.test(token)) return token;
    else if (["+", "-", "*", "/"].includes(token)) {
      const a = parse();
      const b = parse();
      return `(${a}${token}${b})`;
    }
    throw new Error("Token inválido");
  }

  return parse();
}

// --- Tiempo real ---
operacionInput.addEventListener("input", () => {
  const operacion = operacionInput.value.trim();
  if (operacion) procesarOperacion(operacion);
  else resultadoDiv.innerHTML = "";
});

// --- Almacenar en historial ---
almacenarBtn.addEventListener("click", () => {
  const operacion = operacionInput.value.trim();
  if (!operacion) return alert("Ingresa una operación antes de almacenar.");
  const res = procesarOperacion(operacion);
  historial.push(res);
  localStorage.setItem("historial", JSON.stringify(historial));
  actualizarHistorial();
});

// --- Actualizar historial ---
function actualizarHistorial() {
  historialDiv.innerHTML = historial
    .map((item, i) => `<b>${i+1}.</b> ${item.operacion} → ${item.convertido} = ${item.resultadoFinal}`)
    .join("<br>");
}