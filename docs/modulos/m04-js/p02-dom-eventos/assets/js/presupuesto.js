/* =====================================================================
   presupuesto.js — Programa de la Práctica 2 (Módulo IV)
   Presupuesto interactivo con el DOM y eventos.
   Se carga después de servicios.js (ambos con defer): aquí ya existe
   el arreglo SERVICIOS y el árbol del DOM está completo.

   Cómo trabajar este archivo:
   - Completa los TODO en orden, con la guía abierta: cada TODO tiene
     en la guía su explicación, un ejemplo y una comprobación.
   - Las funciones ya están declaradas con su nombre y sus parámetros:
     solo escribe su cuerpo. No cambies los nombres.
   - No uses innerHTML.
   ===================================================================== */
"use strict";

// Función pura de la Práctica 1 (ya resuelta)
function formatearPrecio(valor) {
  if (valor === null) {
    return "no aplica";
  }
  return `B/. ${valor.toFixed(2)}`;
}

// =====================================================================
// PASO 1 · Referencias y tabla de servicios
// =====================================================================

// TODO 1.1 Guarda en constantes los elementos de la página.
const tablaServicios = document.querySelector("#tabla-servicios");
const sinResultados = document.querySelector("#sin-resultados");
const filtroCategoria = document.querySelector("#filtro-categoria");
const filtroEspecie = document.querySelector("#filtro-especie");
const buscar = document.querySelector("#buscar");
const listaPlan = document.querySelector("#lista-plan");
const planVacio = document.querySelector("#plan-vacio");
const totalPlan = document.querySelector("#total-plan");
const formSolicitud = document.querySelector("#form-solicitud");
const resumen = document.querySelector("#resumen");

const plan = []; // códigos de los servicios elegidos, sin repetir. Ej.: ["VAC-01", "CON-01"]

// 1.2 Función auxiliar YA RESUELTA: crea una celda <td> con su texto.
function crearCelda(texto, clase) {
  const td = document.createElement("td");
  td.textContent = texto;
  if (clase) td.classList.add(clase);
  return td;
}

// TODO 1.3 crearFila(servicio): devuelve UN <tr> para un servicio.
function crearFila(servicio) {
  const fila = document.createElement("tr");
  fila.dataset.codigo = servicio.codigo;

  fila.append(
    crearCelda(servicio.codigo),
    crearCelda(servicio.nombre),
    crearCelda(servicio.categoria),
    crearCelda(
      formatearPrecio(servicio.precioPerro),
      servicio.precioPerro === null ? "no-aplica" : ""
    ),
    crearCelda(
      formatearPrecio(servicio.precioGato),
      servicio.precioGato === null ? "no-aplica" : ""
    )
  );

  const boton = document.createElement("button");
  boton.type = "button";
  boton.dataset.codigo = servicio.codigo;

  const celdaBoton = document.createElement("td");
  celdaBoton.append(boton);
  fila.append(celdaBoton);

  if (plan.includes(servicio.codigo)) {
    fila.classList.add("en-plan");
    boton.textContent = "En el plan";
    boton.disabled = true;
  } else {
    boton.textContent = "Agregar";
    boton.disabled = false;
  }

  return fila;
}

// TODO 1.4 pintarTabla(): primera versión, sin filtros.
// En el Paso 2.2 se reemplaza por la versión con filtros.
function pintarTablaPrimeraVersion() {
  const filas = SERVICIOS.map(crearFila);
  tablaServicios.replaceChildren(...filas);
}

// =====================================================================
// PASO 2 · Filtros
// =====================================================================

// TODO 2.1 llenarCategorias(): una <option> por cada categoría distinta.
function llenarCategorias() {
  const categorias = [...new Set(SERVICIOS.map((s) => s.categoria))];
  const opciones = categorias.map((categoria) => {
    const opcion = document.createElement("option");
    opcion.value = categoria;
    opcion.textContent = categoria;
    return opcion;
  });
  filtroCategoria.append(...opciones);
}

// TODO 2.2 Vuelve a pintarTabla() y agrégale los dos filtros (categoría y texto).
function pintarTabla() {
  const categoria = filtroCategoria.value;
  const texto = buscar.value.trim().toLowerCase();

  const visibles = SERVICIOS.filter(
    (s) =>
      (categoria === "todas" || s.categoria === categoria) &&
      s.nombre.toLowerCase().includes(texto)
  );

  tablaServicios.replaceChildren(...visibles.map(crearFila));
  sinResultados.hidden = visibles.length > 0;
}

// TODO 2.3 Escribe aquí los tres addEventListener de los filtros.
filtroCategoria.addEventListener("change", pintarTabla);
buscar.addEventListener("input", pintarTabla);
filtroEspecie.addEventListener("change", pintarPlan);

// =====================================================================
// PASO 3 · Mi plan
// =====================================================================

// TODO 3.1 precioSegunEspecie(servicio): devuelve precioPerro o precioGato
//   según lo elegido en filtroEspecie.
function precioSegunEspecie(servicio) {
  return filtroEspecie.value === "perro" ? servicio.precioPerro : servicio.precioGato;
}

// TODO 3.2 pintarPlan(): lista del plan, aviso de plan vacío y total.
function pintarPlan() {
  const elegidos = plan.map((codigo) => SERVICIOS.find((s) => s.codigo === codigo));

  const items = elegidos.map((servicio) => {
    const li = document.createElement("li");
    li.dataset.codigo = servicio.codigo;

    const precio = precioSegunEspecie(servicio);
    const texto = document.createElement("span");
    texto.textContent =
      precio === null
        ? `${servicio.nombre} · no aplica a esta especie`
        : `${servicio.nombre} · ${formatearPrecio(precio)}`;

    if (precio === null) {
      texto.classList.add("no-suma");
    }

    const quitar = document.createElement("button");
    quitar.type = "button";
    quitar.textContent = "Quitar";

    li.append(texto, quitar);
    return li;
  });

  listaPlan.replaceChildren(...items);
  planVacio.hidden = plan.length > 0;

  const total = elegidos.reduce((suma, s) => suma + (precioSegunEspecie(s) ?? 0), 0);
  totalPlan.textContent = formatearPrecio(total);
}

// TODO 3.3 UN solo manejador "click" en tablaServicios para todos los «Agregar».
tablaServicios.addEventListener("click", (event) => {
  const boton = event.target.closest("button[data-codigo]");
  if (!boton) return;

  const codigo = boton.dataset.codigo;
  if (!plan.includes(codigo)) {
    plan.push(codigo);
    pintarTabla();
    pintarPlan();
  }
});

// TODO 3.4 UN solo manejador "click" en listaPlan para todos los «Quitar».
listaPlan.addEventListener("click", (event) => {
  const boton = event.target.closest("button");
  if (!boton) return;

  const codigo = boton.closest("li").dataset.codigo;
  const indice = plan.indexOf(codigo);
  if (indice !== -1) {
    plan.splice(indice, 1);
  }

  pintarTabla();
  pintarPlan();
});

// =====================================================================
// PASO 4 · Solicitud con validación
// =====================================================================

// TODO 4.1 Referencias a los cuatro campos y arreglo campos (ver la guía).
const { dueno, correo, mascota, fecha } = formSolicitud.elements;
const campos = [dueno, correo, mascota, fecha];

// TODO 4.2 mensajePara(campo): devuelve el texto del error según campo.validity,
//   o "" si el campo es válido.
function mensajePara(campo) {
  const v = campo.validity;
  if (v.valueMissing) return "Este dato es obligatorio.";
  if (v.typeMismatch) return "Escribe un correo válido, por ejemplo nombre@dominio.com.";
  if (v.tooShort) return `Escribe al menos ${campo.minLength} caracteres.`;
  if (v.customError) return campo.validationMessage;
  return "";
}

// TODO 4.3 mostrarError(campo): escribe el mensaje en el <span id="error-..."> del campo
//   y pone o quita la clase "invalido".
function mostrarError(campo) {
  document.querySelector(`#error-${campo.id}`).textContent = mensajePara(campo);
  campo.classList.toggle("invalido", !campo.validity.valid);
}

// TODO 4.4 revisarFecha(): la clínica no atiende los domingos (setCustomValidity).
function revisarFecha() {
  fecha.setCustomValidity("");
  if (fecha.value) {
    const dia = new Date(`${fecha.value}T12:00`).getDay();
    if (dia === 0) {
      fecha.setCustomValidity("La clínica no atiende los domingos. Elige otro día.");
    }
  }
}

// TODO 4.5 Manejador "input" en formSolicitud: revisa el campo que cambió.
formSolicitud.addEventListener("input", (event) => {
  if (event.target === fecha) revisarFecha();
  mostrarError(event.target);
});

// TODO 4.6 Manejador "submit" en formSolicitud: valida, arma la solicitud y muestra el resumen.
formSolicitud.addEventListener("submit", (event) => {
  event.preventDefault();

  revisarFecha();
  campos.forEach(mostrarError);
  if (!formSolicitud.checkValidity()) {
    campos.find((c) => !c.validity.valid).focus();
    resumen.textContent = "Revisa los datos marcados.";
    return;
  }

  if (plan.length === 0) {
    resumen.textContent = "Agrega al menos un servicio a tu plan antes de enviar la solicitud.";
    return;
  }

  const datos = Object.fromEntries(new FormData(formSolicitud));
  const solicitud = {
    ...datos,
    especie: filtroEspecie.value,
    servicios: [...plan],
    total: totalPlan.textContent,
  };

  console.log("Solicitud enviada:", solicitud);
  resumen.textContent =
    `Gracias, ${solicitud.dueno}. Recibimos la solicitud para ${solicitud.mascota} ` +
    `(${plan.length} servicio(s), ${solicitud.total}) para el ${solicitud.fecha}. ` +
    `Te escribiremos a ${solicitud.correo}.`;
  formSolicitud.reset();
});

// =====================================================================
// INICIO
// =====================================================================
llenarCategorias();
pintarTabla();
pintarPlan();