<?php
/* xd
 * creamos las conexiones a las bases de datos en una clase estatica
 */
class Database{
    private static function loadEnv(){
        // Cargar el autoload de Composer
        require_once __DIR__ . '/../proyecto-sqlserver/vendor/autoload.php';

        // Cargar las variables de entorno desde el archivo .env
        $dotenv = Dotenv\Dotenv::createImmutable(__DIR__ . '/../../usuario', 'settings.env');
        $dotenv->load();
    }

    // =====================================================
    // CONEXION MYSQL
    // =====================================================

    public static function connect(){
        // Llamar al autoload
        self::loadEnv();

        // Activar el reporte de errores para depuración
        error_reporting(E_ALL);
        ini_set('display_errors', 1);

        // Credenciales de la base de datos
        $servername = $_ENV['DB_HOST'];
        $username = $_ENV['DB_USER'];
        $password = $_ENV['DB_PASSWORD'];
        $dbname = $_ENV['DB_DATABASE'];
        $port = $_ENV['DB_PORT'];
            
        
        // Crear la conexión
        $conexion = new mysqli($servername, $username, $password, $dbname, $port);
        // Establecer la codificación de caracteres de la conexión a UTF-8
        $conexion->set_charset("utf8mb4");
        // Retornar la conexion
        return $conexion;
    }

    // =====================================================
    // CONEXION SQL SERVER
    // =====================================================

    public static function connectSQLServer(){
        // Llamar al autoload
        self::loadEnv();

        // Activar el reporte de errores para depuración
        error_reporting(E_ALL);
        ini_set('display_errors', 1);

        // Credenciales de la base de datos
        $servername = $_ENV['DB_MYHOST'];
        $database   = $_ENV['DB_MYDATABASE'];
        $username   = $_ENV['DB_MYUSER'];
        $password   = $_ENV['DB_MYPASSWORD'];
        $port       = $_ENV['DB_MYPORT'] ?? '1433';

        // Crear la conexión
        try {

            $conexion = new PDO(
                "sqlsrv:Server=$servername,$port;Database=$database",
                $username,
                $password
            );

            $conexion->setAttribute(
                PDO::ATTR_ERRMODE,
                PDO::ERRMODE_EXCEPTION
            );

            // Retornar la conexion
            return $conexion;

        } catch (PDOException $e) {

            die("Error de conexión SQL Server: " . $e->getMessage());

        }
    }
}