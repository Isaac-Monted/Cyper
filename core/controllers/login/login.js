// =====================================================
// EVENTOS DE LA VENTANA
// =====================================================

window.addEventListener('DOMContentLoaded', (event) => {

});

// =====================================================
// EVENTOS DE LOS WIDGETS
// =====================================================

document.getElementById("btn_login_init").addEventListener("click", function() {
    lanzar();
});


document.getElementById("btn_login_init").addEventListener("contextmenu", function() {
    EasterEgg();
});

// =====================================================
// FUNCIONES
// =====================================================

let countEasterEgg = 0;

async function lanzar(){
    try {
        // helper pasando el parámetro
        window.location.href =
        `./home`;
    } catch (error) {
        console.error("Error en la petición:", error);
    }
}

function EasterEgg(){
    const codigoError = 418;

    countEasterEgg += 1;
    //console.log(countEasterEgg);

    if (countEasterEgg == 10){
        try {
            // helper pasando el parámetro
            window.location.href =
            `./helpers/routeErrors.php?code=${codigoError}`;

            countEasterEgg = 0;
        } catch (error) {
            countEasterEgg = 0;
            console.error("Error en la petición:", error);
        }
    }
}