/**
 * Módulo de monitoreo en tiempo real — SAT Machala SUKITO
 * Lee únicamente datos reales enviados por el ESP32 a Firebase Realtime Database.
 * No genera valores ficticios ni aleatorios.
 */

document.addEventListener('DOMContentLoaded', () => {
  const elEstadoConexion = document.getElementById('estado-conexion');
  const elTextoConexion = document.getElementById('texto-conexion');
  const elUltimaAct = document.getElementById('ultima-actualizacion');
  const elNivelAgua = document.getElementById('valor-nivel-agua');
  const elHumedad = document.getElementById('valor-humedad');
  const elAlerta = document.getElementById('valor-alerta');
  const elBomba = document.getElementById('valor-bomba');
  const elTablaHistorial = document.getElementById('tabla-historial-body');
  const canvasGrafico = document.getElementById('grafico-lecturas');

  const MENSAJE_SIN_DATOS = 'Sin datos del prototipo';
  const LIMITE_CONEXION_MS = 30000; // 30 segundos

  let ultimoTimestampMs = null;
  let chartInstance = null;

  /* Formatea un timestamp (ms) a dd/mm/aaaa hh:mm:ss */
  function formatearFecha(ms) {
    if (!ms || Number.isNaN(Number(ms))) return MENSAJE_SIN_DATOS;
    const f = new Date(Number(ms));
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(f.getDate())}/${pad(f.getMonth() + 1)}/${f.getFullYear()} ${pad(f.getHours())}:${pad(f.getMinutes())}:${pad(f.getSeconds())}`;
  }

  /* Actualiza el indicador Conectado / Desconectado */
  function actualizarEstadoConexion() {
    if (!ultimoTimestampMs) {
      elEstadoConexion.className = 'status-pill status-offline';
      elTextoConexion.textContent = 'Desconectado';
      return;
    }
    const diferencia = Date.now() - Number(ultimoTimestampMs);
    if (diferencia >= 0 && diferencia < LIMITE_CONEXION_MS) {
      elEstadoConexion.className = 'status-pill status-online';
      elTextoConexion.textContent = 'Conectado';
    } else {
      elEstadoConexion.className = 'status-pill status-offline';
      elTextoConexion.textContent = 'Desconectado';
    }
  }

  /* Devuelve la clase CSS según el nivel de alerta */
  function obtenerClaseAlerta(nivel) {
    const val = String(nivel || '').toLowerCase();
    if (val.includes('peligro')) return 'badge-status badge-peligro';
    if (val.includes('precauc')) return 'badge-status badge-precaucion';
    if (val.includes('normal')) return 'badge-status badge-normal';
    return 'badge-status badge-neutral';
  }

  /* Muestra el estado inicial sin datos */
  function mostrarSinDatos() {
    ultimoTimestampMs = null;
    actualizarEstadoConexion();
    elUltimaAct.textContent = MENSAJE_SIN_DATOS;
    elNivelAgua.textContent = MENSAJE_SIN_DATOS;
    elHumedad.textContent = MENSAJE_SIN_DATOS;
    elAlerta.innerHTML = `<span class="badge-status badge-neutral">${MENSAJE_SIN_DATOS}</span>`;
    elBomba.textContent = MENSAJE_SIN_DATOS;
  }

  /* Inicializa gráfico vacío con Chart.js */
  function inicializarGrafico() {
    if (!canvasGrafico || typeof Chart === 'undefined') return;
    chartInstance = new Chart(canvasGrafico.getContext('2d'), {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Nivel del agua (cm)',
            data: [],
            borderColor: '#C7C7CC',
            backgroundColor: 'rgba(199, 199, 204, 0.12)',
            tension: 0.3,
            fill: true
          },
          {
            label: 'Humedad del suelo (%)',
            data: [],
            borderColor: '#34C759',
            backgroundColor: 'rgba(52, 199, 89, 0.12)',
            tension: 0.3,
            fill: true
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: { color: '#8E8E93', maxRotation: 45, minRotation: 0 },
            grid: { color: 'rgba(58, 58, 60, 0.5)' }
          },
          y: {
            beginAtZero: true,
            ticks: { color: '#8E8E93' },
            grid: { color: 'rgba(58, 58, 60, 0.5)' }
          }
        },
        plugins: {
          legend: {
            labels: { color: '#F2F2F7' }
          }
        }
      }
    });
  }

  /* Renderiza historial en tabla y gráfico */
  function renderizarHistorial(registros) {
    if (!registros.length) {
      elTablaHistorial.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#8E8E93;">${MENSAJE_SIN_DATOS}</td></tr>`;
      if (chartInstance) {
        chartInstance.data.labels = [];
        chartInstance.data.datasets[0].data = [];
        chartInstance.data.datasets[1].data = [];
        chartInstance.update();
      }
      return;
    }

    // Orden cronológico para el gráfico (antiguo -> reciente)
    const cronologico = [...registros].sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
    // Orden inverso para la tabla (reciente -> antiguo)
    const recientes = [...cronologico].reverse();

    elTablaHistorial.innerHTML = recientes
      .map((item) => {
        const fecha = formatearFecha(item.timestamp);
        const nivel = item.nivel_agua_cm !== undefined ? `${item.nivel_agua_cm} cm` : MENSAJE_SIN_DATOS;
        const hum = item.humedad_suelo !== undefined ? `${item.humedad_suelo} %` : MENSAJE_SIN_DATOS;
        const alerta = item.nivel_alerta || MENSAJE_SIN_DATOS;
        const bomba = item.estado_bomba || MENSAJE_SIN_DATOS;
        return `
          <tr>
            <td>${fecha}</td>
            <td>${nivel}</td>
            <td>${hum}</td>
            <td><span class="${obtenerClaseAlerta(alerta)}">${alerta}</span></td>
            <td>${bomba}</td>
          </tr>
        `;
      })
      .join('');

    if (chartInstance) {
      chartInstance.data.labels = cronologico.map((item) => {
        const f = formatearFecha(item.timestamp);
        return f.includes(' ') ? f.split(' ')[1] : f;
      });
      chartInstance.data.datasets[0].data = cronologico.map((item) => Number(item.nivel_agua_cm));
      chartInstance.data.datasets[1].data = cronologico.map((item) => Number(item.humedad_suelo));
      chartInstance.update();
    }
  }

  inicializarGrafico();
  mostrarSinDatos();
  renderizarHistorial([]);

  // Verifica el estado de conexión cada segundo
  setInterval(actualizarEstadoConexion, 1000);

  // Si Firebase aún no tiene credenciales reales, se mantiene en estado "Sin datos"
  if (typeof firebase === 'undefined' || typeof firebaseEstaConfigurado !== 'function' || !firebaseEstaConfigurado()) {
    return;
  }

  // Inicializa Firebase Realtime Database
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  const db = firebase.database();

  // Escucha /lecturas/actual en tiempo real
  db.ref('lecturas/actual').on('value', (snapshot) => {
    const data = snapshot.val();
    if (!data) {
      mostrarSinDatos();
      return;
    }

    ultimoTimestampMs = data.timestamp || null;
    actualizarEstadoConexion();
    elUltimaAct.textContent = formatearFecha(ultimoTimestampMs);
    elNivelAgua.textContent = data.nivel_agua_cm !== undefined ? `${data.nivel_agua_cm} cm` : MENSAJE_SIN_DATOS;
    elHumedad.textContent = data.humedad_suelo !== undefined ? `${data.humedad_suelo} %` : MENSAJE_SIN_DATOS;

    const alertaTexto = data.nivel_alerta || MENSAJE_SIN_DATOS;
    elAlerta.innerHTML = `<span class="${obtenerClaseAlerta(alertaTexto)}">${alertaTexto}</span>`;
    elBomba.textContent = data.estado_bomba || MENSAJE_SIN_DATOS;
  });

  // Escucha las últimas 20 lecturas en /lecturas/historial
  db.ref('lecturas/historial').limitToLast(20).on('value', (snapshot) => {
    const val = snapshot.val();
    if (!val) {
      renderizarHistorial([]);
      return;
    }
    const lista = Object.values(val);
    renderizarHistorial(lista);
  });
});