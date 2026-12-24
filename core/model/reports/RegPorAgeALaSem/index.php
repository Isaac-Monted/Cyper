
<?php

error_reporting(E_ALL);
ini_set('display_errors', 0);

require __DIR__ . '/../../../../db/connection.php';

// Encabezado JSON
header('Content-Type: application/json; charset=utf-8');

$jsonOptions = JSON_PRETTY_PRINT |
               JSON_UNESCAPED_UNICODE |
               JSON_INVALID_UTF8_SUBSTITUTE;

try {

    // ==========================================
    // CONEXIÓN A BASE DE DATOS
    // ==========================================

    $conn = Database::connectSQLServer();

    // ==========================================
    // CONSULTA DE INFORMACIÓN
    // ==========================================

    function Datos($conn, $dateI, $dateF) {

        $Query = <<<SQL
            SELECT
                A.Agente,
                A.Nombre AS agente,
                VD.Articulo,
                Ar.Descripcion1,
                SUM(CAST(VD.CantidadRegreso AS DECIMAL(18,2))) AS TotalCantidad,
                SUM(CAST(ROUND(VD.KilosRegreso, 3)AS DECIMAL(18,2))) AS TotalKG

            FROM Venta VP

            LEFT JOIN Cte C
                ON VP.Cliente = C.Cliente

            LEFT JOIN CteEnviarA CE
                ON VP.Cliente = CE.Cliente
                AND VP.EnviarA = CE.ID

            LEFT JOIN VentaD VD
                ON VP.ID = VD.ID

            INNER JOIN Art Ar
                ON VD.Articulo = Ar.Articulo

            LEFT JOIN Agente A
                ON VP.Agente = A.Agente

            WHERE VP.Estatus IN ('Pendiente', 'Concluido')
                AND VD.CantidadRegreso >= 1
                AND VP.FechaRequerida BETWEEN :dateI AND :dateF
                AND VP.Agente NOT IN ('AG-0015', 'AG-0012')

            GROUP BY
                A.Agente,
                A.Nombre,
                VD.Articulo,
                Ar.Descripcion1

            ORDER BY
                A.Nombre,
                TotalCantidad DESC,
                TotalKG DESC

        SQL;

        $stmt = $conn->prepare($Query);

        $stmt->bindParam(':dateI', $dateI, PDO::PARAM_STR);
        $stmt->bindParam(':dateF', $dateF, PDO::PARAM_STR);

        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);

    }

    // ==========================================
    // VALIDAR ACCIONES
    // ==========================================

    if (!isset($_GET['action'])) {

        throw new Exception('No se especificó una acción.');

    }

    $action = $_GET['action'];

    switch ($action) {

        case 'getRegPorAgeALaSem':

            if (
                !isset($_GET['Inicio']) ||
                !isset($_GET['Final'])
            ) {

                throw new Exception(
                    'Debes proporcionar la fecha inicial y final.'
                );

            }

            $dateI = $_GET['Inicio'];
            $dateF = $_GET['Final'];

            // Validar formato de fechas
            $fechaInicio = DateTime::createFromFormat('Y-m-d', $dateI);
            $fechaFinal = DateTime::createFromFormat('Y-m-d', $dateF);

            if (
                !$fechaInicio ||
                !$fechaFinal ||
                $fechaInicio->format('Y-m-d') !== $dateI ||
                $fechaFinal->format('Y-m-d') !== $dateF
            ) {

                throw new Exception('El formato de las fechas no es válido.');

            }

            if ($dateI > $dateF) {

                throw new Exception(
                    'La fecha inicial no puede ser mayor que la fecha final.'
                );

            }

            $data = Datos($conn, $dateI, $dateF);

            if (empty($data)) {

                echo json_encode([
                    'error' => 'No hay datos disponibles.'
                ], $jsonOptions);

            } else {

                echo json_encode($data, $jsonOptions);

            }

            break;

        case 'getAll':

            echo json_encode([], $jsonOptions);

            break;

        default:

            http_response_code(400);

            echo json_encode([
                'error' => 'Acción no válida.'
            ], $jsonOptions);

            break;

    }

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        'error' => 'Error en SQL Server.',
        'detalle' => $e->getMessage()
    ], $jsonOptions);

} catch (Exception $e) {

    http_response_code(400);

    echo json_encode([
        'error' => $e->getMessage()
    ], $jsonOptions);

}

?>
