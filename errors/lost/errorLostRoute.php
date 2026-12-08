<!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Opps Te Perdiste</title>
        <link rel="stylesheet" href="<?= BASE_URL ?>styles/errors/errors.css">
    </head>
    <body>
        <div class="container">
            <div>
                <h1>Parece que te has perdido</h1>
                <p>Esta ruta no es valida, Regresa al inicio</p>
            </div>
            <button onclick="lanzar(418)">Volver a Casa</button>

            <script>
                async function lanzar(codigoError) {
                    try {
                        // helper pasando el parámetro
                        window.location.href =
                        `<?= BASE_URL ?>home`;
                    } catch (error) {
                        console.error("Error en la petición:", error);
                    }
                }
            </script>
    </body>
</html>