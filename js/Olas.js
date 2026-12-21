//========================================================================================
//======================================== OLAS ==========================================
//========================================================================================

class Olas {

    //------------------------------------------------------------------------------------
    // Constructor: registra la animación y coloca las olas del mapa
    //------------------------------------------------------------------------------------

    constructor(escena, map) {
        this.escena = escena; // Guarda la escena actual para animaciones y sprites
        this.animKey = 'anim-ola'; // Clave de animación compartida por las olas

        this.crearAnimacion(); // Prepara los 16 frames de la ola si aún no existen
        this.crearDesdeTiled(map); // Coloca una ola animada por cada objeto de la capa
    }

    //------------------------------------------------------------------------------------
    // 1. Animación de ola
    //------------------------------------------------------------------------------------

    crearAnimacion() {
        var anims = this.escena.anims; // Acceso rápido al gestor de animaciones
        if (anims.exists(this.animKey)) return; // Evita crear la animación dos veces

        var framesOla = []; // Lista de fotogramas que formarán el bucle
        for (var i = 0; i < 16; i++) { // Recorre del frame 0 al 15
            framesOla.push({ key: 'waves', frame: 'waves/wave' + i + '.png' }); // Añade cada frame del atlas
        }

        anims.create({
            key: this.animKey, // Identificador de la animación
            frames: framesOla, // Secuencia completa de frames
            frameRate: 12, // Velocidad en fotogramas por segundo
            repeat: -1 // Repite en bucle infinito
        });
    }

    //------------------------------------------------------------------------------------
    // 2. Creación desde Tiled
    //------------------------------------------------------------------------------------

    crearDesdeTiled(map) {
        var capa = map.getObjectLayer('waves'); // Busca la capa de objetos llamada "waves"
        var objetos = capa ? capa.objects : []; // Evita fallo si el mapa no tiene esa capa

        for (var j = 0; j < objetos.length; j++) { // Crea una ola por cada punto/objeto de Tiled
            var obj = objetos[j]; // Datos de posición del objeto actual
            var ola = this.escena.add.sprite(obj.x, obj.y, 'waves', 'waves/wave0.png'); // Instancia el sprite inicial
            ola.play(this.animKey); // Arranca el bucle de animación
        }
    }
}