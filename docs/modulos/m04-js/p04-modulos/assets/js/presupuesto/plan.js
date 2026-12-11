/* plan.js — Estado del plan: patrón módulo y Singleton.
   Práctica 4 · Paso 2. Completa los TODO con la guía abierta. */

const codigos = [];   // privado: los códigos elegidos, sin repetir
const oyentes = [];   // funciones a las que se avisa cuando el plan cambia

// TODO 2.1 avisar(): llama a cada función guardada en oyentes. NO se exporta.
function avisar() {
  oyentes.forEach((funcion) => funcion());
}

// TODO 2.2 La interfaz pública: cinco funciones exportadas.
export function agregar(codigo) {
  if (codigos.includes(codigo)) return false;
  codigos.push(codigo);
  avisar();
  return true;
}

export function quitar(codigo) {
  const indice = codigos.indexOf(codigo);
  if (indice === -1) return;
  codigos.splice(indice, 1);
  avisar();
}

export function contiene(codigo) {
  return codigos.includes(codigo);
}

export function listar() {
  return [...codigos];
}

export function alCambiar(funcion) {
  oyentes.push(funcion);
}
