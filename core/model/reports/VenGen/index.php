<?php


// ======================================================
// 1. CONFIGURACION
// ======================================================

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/../../../../db/connection.php';


// ======================================================
// 2. FUNCION DE CONSULTA
// ======================================================

function obtenerVentaGeneral($conexion, $inicio, $fin)
{
    $sql = "SELECT
                C.Ruta,
                C.Cliente,
                C.Nombre AS Nombre,
                SUM(VD.Cantidad * VD.Precio) AS Importe

            FROM Venta V

            INNER JOIN VentaD VD
                ON V.ID = VD.ID

            INNER JOIN Cte C
                ON V.Cliente = C.Cliente

            WHERE V.FechaEmision >= ?
                AND V.FechaEmision < DATEADD(DAY, 1, ?)
                AND V.Estatus = 'CONCLUIDO'
                AND V.Mov IN ('Factura', 'Remision NF')

            GROUP BY
                C.Ruta,
                C.Cliente,
                C.Nombre

            ORDER BY
                C.Ruta,
                Importe DESC";

    $parametros = [$inicio, $fin];

    $resultado = sqlsrv_query(
        $conexion,
        $sql,
        $parametros
    );

    if ($resultado === false) {
        throw new Exception(
            print_r(sqlsrv_errors(), true)
        );
    }

    $ventas = [];

    while ($fila = sqlsrv_fetch_array(
        $resultado,
        SQLSRV_FETCH_ASSOC
    )) {

        $ventas[] = [
            'Ruta' => $fila['Ruta'],
            'Cliente' => $fila['Cliente'],
            'Nombre' => $fila['Nombre'],
            'Importe' => (float)$fila['Importe']
        ];
    }

    sqlsrv_free_stmt($resultado);

    return $ventas;
}


// ======================================================
// 3. VALIDAR METODO
// ======================================================

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {

    http_response_code(405);

    echo json_encode([
        'success' => false,
        'error' => 'Método no permitido.'
    ]);

    exit;
}


// ======================================================
// 4. RECIBIR DATOS
// ======================================================

try {

    $datos = json_decode(
        file_get_contents('php://input'),
        true
    );

    if (!is_array($datos)) {
        throw new Exception('Solicitud JSON inválida.');
    }

    $inicio = $datos['fechaInicio'] ?? '';
    $fin = $datos['fechaFin'] ?? '';

    if (!$inicio || !$fin) {
        throw new Exception('Debes seleccionar ambas fechas.');
    }

    // Validar formato de fechas

    $fechaInicio = DateTime::createFromFormat('!Y-m-d', $inicio);
    $fechaFin = DateTime::createFromFormat('!Y-m-d', $fin);

    if (
        !$fechaInicio ||
        $fechaInicio->format('Y-m-d') !== $inicio ||
        !$fechaFin ||
        $fechaFin->format('Y-m-d') !== $fin
    ) {
        throw new Exception('Formato de fecha inválido.');
    }

    if ($inicio > $fin) {
        throw new Exception('Periodo de fechas incorrecto.');
    }


    // ==================================================
    // 5. VALIDAR CONEXION
    // ==================================================

    if (
        !isset($connectSQLServer) ||
        $connectSQLServer === false
    ) {
        throw new Exception('No existe conexión con SQL Server.');
    }


    // ==================================================
    // 6. EJECUTAR CONSULTA
    // ==================================================

    $ventas = obtenerVentaGeneral(
        $connectSQLServer,
        $inicio,
        $fin
    );


    // ==================================================
    // 7. RESPUESTA JSON
    // ==================================================

    echo json_encode([
        'success' => true,
        'total' => count($ventas),
        'data' => $ventas
    ], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);

} catch (Throwable $e) {

    http_response_code(500);

    error_log($e->getMessage());

    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);

}
?>