document.getElementById("formCita").addEventListener("submit", async (e) => {
  e.preventDefault();

  const form = e.target;
  const data = Object.fromEntries(new FormData(form));

  const res = await fetch("/api/cita", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const mensaje = document.getElementById("mensaje");

  if (res.ok) {
    mensaje.textContent = "✅ Cita registrada correctamente";
    mensaje.style.color = "green";
    form.reset();
  } else {
    mensaje.textContent = "❌ Error al registrar la cita";
    mensaje.style.color = "red";
  }
});
let añoActual;
let mesActual;
let diasOcupadosGlobal = [];

async function cargarDiasOcupados() {
  const res = await fetch("/api/dias-ocupados");
  const data = await res.json();
  diasOcupadosGlobal = data.dias; // guardamos las fechas ocupadas
  generarCalendario(añoActual, mesActual);
}

function generarCalendario(año, mes) {
  const calendar = document.getElementById("calendarGrid");
  calendar.innerHTML = "";

  const nombreMes = document.getElementById("nombreMes");
  const nombres = [
    "Enero","Febrero","Marzo","Abril","Mayo","Junio",
    "Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"
  ];
  nombreMes.textContent = `${nombres[mes]} ${año}`;

  const primerDia = new Date(año, mes, 1).getDay();
  const totalDias = new Date(año, mes + 1, 0).getDate();

  // Espacios vacíos antes del día 1
  for (let i = 0; i < primerDia; i++) {
    const empty = document.createElement("div");
    calendar.appendChild(empty);
  }

  // Días
  for (let dia = 1; dia <= totalDias; dia++) {
    const fecha = `${año}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;

    const div = document.createElement("div");
    div.classList.add("dia");

    if (diasOcupadosGlobal.includes(fecha)) {
      div.classList.add("ocupado");
    } else {
      div.classList.add("libre");
    }

    div.textContent = dia;
    calendar.appendChild(div);
  }
}

// Botón mes anterior
document.getElementById("prevMes").addEventListener("click", () => {
  mesActual--;
  if (mesActual < 0) {
    mesActual = 11;
    añoActual--;
  }
  generarCalendario(añoActual, mesActual);
});

// Botón mes siguiente
document.getElementById("nextMes").addEventListener("click", () => {
  mesActual++;
  if (mesActual > 11) {
    mesActual = 0;
    añoActual++;
  }
  generarCalendario(añoActual, mesActual);
});

// INICIO
const hoy = new Date();
añoActual = hoy.getFullYear();
mesActual = hoy.getMonth();

cargarDiasOcupados();
