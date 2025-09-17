// script.js
let expression = '';
let memory = 0;

const exprEl = document.getElementById('expression');
const resEl = document.getElementById('result');
const memEl = document.getElementById('memValue');
const angleSelect = document.getElementById('angleMode');

function updateScreen(){
  exprEl.textContent = expression || '\u00A0';
  try {
    const v = safeEval(prepExpression(expression));
    resEl.textContent = (v === undefined || v === null || isNaN(v)) ? '0' : formatNumber(v);
  } catch(e){
    resEl.textContent = 'Err';
  }
  memEl.textContent = memory;
}

function press(token){
  if (token === 'MC'){ memory = 0; updateScreen(); return; }
  if (token === 'MR'){ expression += String(memory); updateScreen(); return; }
  if (token === 'M+'){ let v = safeEval(prepExpression(expression)); if(!isNaN(v)) memory += v; updateScreen(); return; }
  if (token === 'M-'){ let v = safeEval(prepExpression(expression)); if(!isNaN(v)) memory -= v; updateScreen(); return; }

  if (token === 'pi') expression += 'pi';
  else if (token === 'e') expression += 'e';
  else expression += token;
  updateScreen();
}

function clearAll(){ expression = ''; updateScreen(); }
function backspace(){ expression = expression.slice(0,-1); updateScreen(); }

function compute(){
  try {
    const prepared = prepExpression(expression);
    const value = safeEval(prepared);
    if (value === undefined || value === null || isNaN(value)) {
      resEl.textContent = 'Error';
    } else {
      resEl.textContent = formatNumber(value);
      expression = String(value);
    }
  } catch(e){
    resEl.textContent = 'Error';
  }
}

// Helpers
function prepExpression(expr){
  if (!expr) return '';
  expr = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g,'-');
  expr = expr.replace(/\^/g, '**');
  expr = expr.replace(/(\d+(\.\d+)?)%/g, '($1/100)');
  return expr;
}

function formatNumber(n){
  if (!isFinite(n)) return String(n);
  if (Math.abs(n) < 1e-6) return n.toExponential(6);
  return String(Number.parseFloat(Number(n).toFixed(12)));
}

// SAFE evaluator with math helpers and angle mode
function safeEval(expr){
  const angleMode = angleSelect ? angleSelect.value : 'deg';
  function toRad(x){ return angleMode === 'deg' ? (x * Math.PI / 180) : x; }

  function sin(x){ return Math.sin(toRad(Number(x))); }
  function cos(x){ return Math.cos(toRad(Number(x))); }
  function tan(x){ return Math.tan(toRad(Number(x))); }
  function asin(x){ return angleMode === 'deg' ? Math.asin(x) * 180/Math.PI : Math.asin(x); }
  function acos(x){ return angleMode === 'deg' ? Math.acos(x) * 180/Math.PI : Math.acos(x); }
  function atan(x){ return angleMode === 'deg' ? Math.atan(x) * 180/Math.PI : Math.atan(x); }

  function ln(x){ return Math.log(Number(x)); }
  function log(x){ return Math.log10(Number(x)); }
  function sqrt(x){ return Math.sqrt(Number(x)); }
  function abs(x){ return Math.abs(Number(x)); }
  function pow(a,b){ return Math.pow(Number(a), Number(b)); }

  function fact(n){
    n = Number(n);
    if (!Number.isFinite(n) || n < 0) return NaN;
    if (Math.floor(n) !== n) return gamma(n+1);
    let f = 1;
    for (let i=2;i<=n;i++) f *= i;
    return f;
  }

  function gamma(z){
    const p = [676.5203681218851, -1259.1392167224028, 771.32342877765313,
      -176.61502916214059, 12.507343278686905, -0.13857109526572012,
      9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.PI / (Math.sin(Math.PI*z) * gamma(1-z));
    z -= 1;
    let x = 0.99999999999980993;
    for (let i=0;i<p.length;i++) x += p[i]/(z+i+1);
    let t = z + p.length - 0.5;
    return Math.sqrt(2*Math.PI) * Math.pow(t, z+0.5) * Math.exp(-t) * x;
  }

  const pi = Math.PI, e = Math.E;

  const fnBody = `"use strict"; return (${expr});`;
  const f = new Function('sin','cos','tan','asin','acos','atan','ln','log','sqrt','abs','pow','fact','pi','e','gamma', fnBody);
  return f(sin,cos,tan,asin,acos,atan,ln,log,sqrt,abs,pow,fact,pi,e,gamma);
}

// keyboard support
window.addEventListener('keydown', (ev) => {
  const k = ev.key;
  if ((k >= '0' && k <= '9') || '+-*/().%'.includes(k)) {
    expression += k;
    updateScreen();
  } else if (k === 'Enter') { compute(); }
  else if (k === 'Backspace') { backspace(); }
  else if (k === 'Delete') { clearAll(); }
});

updateScreen();
