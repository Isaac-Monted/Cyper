<?php

error_reporting(E_ALL);
ini_set('display_errors', 1);

require __DIR__ . '/../../../../db/connection.php';

// Crear la conexion
$conn = Database::connectSQLServer();

// Comprobar si hubo un error de conexión
if ($conn->connect_error) {
    die("Conexión fallida: " . $conn->connect_error);
}

function Datos($conn, $date){
    $Query = <<<EOD
        SELECT *
        FROM Venta v
        WHERE v.Agente = 'AG-0017'
        AND V.FechaEmision ='2026-12-08'
        AND v.Mov = 'Pedido'
        --AND v.Estatus ='PENDIENTE'
    EOD;

    $stmt = $conn->prepare($Query);
    $stmt->bind_param("i", $date);  // "i" significa un parámetro entero
    $stmt->execute();
    $result = $stmt->get_result();
    
    $data = array();
    if ($result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
    }
    
    return $data;
}

// Verificar qué función ejecutar en base a un parámetro
if (isset($_GET['action'])) {
    $action = $_GET['action'];
    
    if ($action == 'getRegPorAgeAlDia' && isset($_GET['date'])) {
        $data = Datos($conn, $_GET['date']);
    } elseif ($action == 'getAll') {
        none;
    } else {
        $data = ["error" => "Acción no válida"];
    }

    // Agregar encabezado de tipo de contenido para JSON
    header('Content-Type: application/json');

    // Comprobar si los datos están vacíos
    if (empty($data)) {
        // Si no hay datos, devolver un mensaje adecuado
        echo json_encode(["error" => "No hay datos disponibles."], JSON_UNESCAPED_UNICODE);
    } else {
        // Devolver los datos en formato JSON
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
    }
}

$conn->close();
?>