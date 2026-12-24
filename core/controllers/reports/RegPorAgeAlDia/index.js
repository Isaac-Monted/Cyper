
document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // ELEMENTOS DEL DOM
    // ==========================================

    const form = document.getElementById('formReporte');

    const btnConsultar = document.getElementById('btnConsultar');
    const btnLimpiar = document.getElementById('btnLimpiar');

    const estadoConsulta = document.getElementById('estadoConsulta');
    const totalRegistros = document.getElementById('totalRegistros');
    const tablaResultados = document.getElementById('tablaResultados');

    const fechaInput = document.getElementById('fecha');
    const agenteInput = document.getElementById('agente');

    // ==========================================
    // CONFIGURACIÓN
    // ==========================================

    // Ruta del modelo PHP
    const API_URL = './core/model/reports/RegPorAgeAlDia/index.php';

    // ==========================================
    // MENSAJES DE ESTADO
    // ==========================================

    function mostrarEstado(mensaje, tipo = 'info') {

        estadoConsulta.textContent = mensaje;

        estadoConsulta.className = `estado ${tipo}`;

    }

    function limpiarEstado() {

        estadoConsulta.textContent = '';
        estadoConsulta.className = '';

    }

    // ==========================================
    // TABLA DE RESULTADOS
    // ==========================================

    function limpiarTabla(
        mensaje = 'Realiza una consulta para visualizar los datos.'
    ) {

        tablaResultados.innerHTML = '';

        const thead = document.createElement('thead');
        const tbody = document.createElement('tbody');

        const trHead = document.createElement('tr');
        const th = document.createElement('th');

        th.textContent = 'Resultados';

        trHead.appendChild(th);
        thead.appendChild(trHead);

        const trBody = document.createElement('tr');
        const td = document.createElement('td');

        td.textContent = mensaje;

        trBody.appendChild(td);
        tbody.appendChild(trBody);

        tablaResultados.append(thead, tbody);

        totalRegistros.textContent = '0 registros';

    }

    function generarTabla(data) {

        // Eliminar completamente el contenido anterior
        tablaResultados.innerHTML = '';

        const thead = document.createElement('thead');
        const tbody = document.createElement('tbody');

        // Obtener columnas del primer registro
        const columnas = Object.keys(data[0]);

        // Crear encabezados
        const trHead = document.createElement('tr');

        columnas.forEach(columna => {

            const th = document.createElement('th');

            th.textContent = columna;

            trHead.appendChild(th);

        });

        thead.appendChild(trHead);

        // Crear filas
        data.forEach(registro => {

            const tr = document.createElement('tr');

            columnas.forEach(columna => {

                const td = document.createElement('td');

                const valor = registro[columna];

                td.textContent =
                    valor === null || valor === undefined
                        ? ''
                        : String(valor);

                tr.appendChild(td);

            });

            tbody.appendChild(tr);

        });

        // Insertar estructura completa
        tablaResultados.append(thead, tbody);

        // Actualizar contador
        totalRegistros.textContent =
            `${data.length} ${data.length === 1 ? 'registro' : 'registros'}`;

    }

    // ==========================================
    // VALIDAR FORMULARIO
    // ==========================================

    function validarFormulario() {

        if (!fechaInput.value || !agenteInput.value.trim()) {

            mostrarEstado(
                'Debes ingresar la fecha y el agente.',
                'error'
            );

            return false;

        }

        return true;

    }

    // ==========================================
    // CONSULTAR INFORMACIÓN
    // ==========================================

    async function consultarReporte(event) {

        event.preventDefault();

        limpiarEstado();

        // Validar formulario
        if (!validarFormulario()) {
            return;
        }

        // Obtener datos del formulario
        const fecha = fechaInput.value;
        const agente = agenteInput.value.trim();

        // Construir parámetros
        const params = new URLSearchParams();

        params.append('action', 'getRegPorAgeAlDia');
        params.append('date', fecha);
        params.append('agente', agente);

        // Estado de carga
        btnConsultar.disabled = true;
        btnConsultar.textContent = 'Consultando...';

        limpiarTabla('Consultando información...');

        mostrarEstado(
            'Obteniendo información del reporte...',
            'info'
        );

        try {

            const response = await fetch(
                `${API_URL}?${params.toString()}`,
                {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json'
                    }
                }
            );

            // Comprobar respuesta HTTP
            if (!response.ok) {

                throw new Error(`Error HTTP: ${response.status}`);

            }

            const resultado = await response.json();

            // Comprobar errores del servidor
            if (resultado.error) {

                throw new Error(
                    resultado.detalle ||
                    resultado.error
                );

            }

            // Obtener registros
            // El backend puede devolver un arreglo directamente
            // o un objeto que contenga la propiedad data.
            const data = Array.isArray(resultado)
                ? resultado
                : resultado.data;

            // Validar estructura de respuesta
            if (!Array.isArray(data)) {

                throw new Error(
                    'La respuesta del servidor no tiene un formato válido.'
                );

            }

            // Comprobar resultados vacíos
            if (data.length === 0) {

                limpiarTabla('No se encontraron registros.');

                mostrarEstado(
                    'No se encontraron registros con los filtros seleccionados.',
                    'warning'
                );

                return;

            }

            // Generar tabla
            generarTabla(data);

            mostrarEstado(
                `Consulta completada. Se encontraron ${data.length} registros.`,
                'success'
            );

        } catch (error) {

            console.error(
                'Error al consultar el reporte:',
                error
            );

            limpiarTabla('No fue posible obtener los resultados.');

            mostrarEstado(
                error.message || 'Ocurrió un error al consultar el reporte.',
                'error'
            );

        } finally {

            // Restaurar botón
            btnConsultar.disabled = false;
            btnConsultar.textContent = 'Consultar';

        }

    }

    // ==========================================
    // LIMPIAR FORMULARIO
    // ==========================================

    function limpiarFormulario() {

        limpiarEstado();

        limpiarTabla();

        btnConsultar.disabled = false;
        btnConsultar.textContent = 'Consultar';

    }

    // ==========================================
    // EVENTOS
    // ==========================================

    form.addEventListener('submit', consultarReporte);

    btnLimpiar.addEventListener('click', () => {

        // El botón reset limpia automáticamente los campos
        limpiarFormulario();

    });

    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    limpiarTabla();

});
