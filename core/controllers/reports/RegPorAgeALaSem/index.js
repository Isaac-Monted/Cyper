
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

    const fechaInicio = document.getElementById('fechaInicio');
    const fechaFinal = document.getElementById('fechaFinal');

    // ==========================================
    // CONFIGURACIÓN
    // ==========================================

    const API_URL = './core/model/reports/RegPorAgeALaSem/index.php';

    // Nombres personalizados de las columnas
    const columnas = {

        Agente: 'Clave del agente',
        agente: 'Agente',
        Articulo: 'Artículo',
        Descripcion1: 'Descripción',
        TotalCantidad: 'Total de piezas',
        TotalKG: 'Total de KG'

    };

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

        tablaResultados.innerHTML = '';

        const thead = document.createElement('thead');
        const tbody = document.createElement('tbody');

        // Obtener columnas disponibles
        const campos = Object.keys(data[0]);

        // Crear encabezados
        const trHead = document.createElement('tr');

        campos.forEach(campo => {

            const th = document.createElement('th');

            th.textContent = columnas[campo] || campo;

            trHead.appendChild(th);

        });

        thead.appendChild(trHead);

        // Crear filas
        data.forEach(registro => {

            const tr = document.createElement('tr');

            campos.forEach(campo => {

                const td = document.createElement('td');

                const valor = registro[campo];

                td.textContent =
                    valor === null || valor === undefined
                        ? ''
                        : String(valor);

                tr.appendChild(td);

            });

            tbody.appendChild(tr);

        });

        tablaResultados.append(thead, tbody);

        // Actualizar contador
        totalRegistros.textContent =
            `${data.length} ${data.length === 1 ? 'registro' : 'registros'}`;

    }

    // ==========================================
    // VALIDAR FORMULARIO
    // ==========================================

    function validarFormulario() {

        if (!fechaInicio.value || !fechaFinal.value) {

            mostrarEstado(
                'Debes seleccionar ambas fechas.',
                'error'
            );

            return false;

        }

        if (fechaInicio.value > fechaFinal.value) {

            mostrarEstado(
                'La fecha inicial no puede ser mayor que la fecha final.',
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

        if (!validarFormulario()) {
            return;
        }

        // Obtener datos del formulario
        const params = new URLSearchParams();

        params.append('action', 'getRegPorAgeALaSem');
        params.append('Inicio', fechaInicio.value);
        params.append('Final', fechaFinal.value);

        // Estado de carga
        btnConsultar.disabled = true;
        btnConsultar.textContent = 'Consultando...';

        limpiarTabla('Consultando información...');

        mostrarEstado(
            'Obteniendo regresos por agente...',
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

                if (
                    resultado.error === 'No hay datos disponibles.'
                ) {

                    limpiarTabla('No se encontraron registros.');

                    mostrarEstado(
                        'No se encontraron registros con las fechas seleccionadas.',
                        'warning'
                    );

                    return;

                }

                throw new Error(
                    resultado.detalle || resultado.error
                );

            }

            // Validar respuesta
            if (!Array.isArray(resultado)) {

                throw new Error(
                    'La respuesta del servidor no tiene un formato válido.'
                );

            }

            // Comprobar resultados vacíos
            if (resultado.length === 0) {

                limpiarTabla('No se encontraron registros.');

                mostrarEstado(
                    'No se encontraron registros con las fechas seleccionadas.',
                    'warning'
                );

                return;

            }

            // Generar tabla
            generarTabla(resultado);

            mostrarEstado(
                `Consulta completada. Se encontraron ${resultado.length} registros.`,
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

        limpiarFormulario();

    });

    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    limpiarTabla();

});
