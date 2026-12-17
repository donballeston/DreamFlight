//========================================================================================
//======================================== OLAS ==========================================
//========================================================================================

// Defino la clase Olas para crear las olas animadas desde Tiled
class Olas {
    //====================================================================
    //=========================== ANIMACIÓN DE OLAS ======================
    //====================================================================

    // Recibo la escena y el mapa de Tiled
    constructor(escena, map) {
        // Creo el array con los 16 frames del atlas
        var framesOla = [];
        // Recorro del 0 al 15 para añadir cada frame
        for (var i = 0; i < 16; i++) {
            framesOla.push({ key: 'waves', frame: 'waves/wave' + i + '.png' });
        }

        // Creo la animación de la ola en bucle
        escena.anims.create({
            key: 'anim-ola', // Clave de la animación
            frames: framesOla, // Frames de la animación
            frameRate: 12, // Fotogramas por segundo
            repeat: -1 // Repetición infinita
        });

        //================================================================
        //======================= OBJETOS DESDE TILED ======================
        //================================================================

        // Recorro los objetos de la capa 'waves' de Tiled
        var objetos = map.getObjectLayer('waves').objects;
        for (var j = 0; j < objetos.length; j++) {
            var obj = objetos[j];
            // Creo el sprite de la ola y reproduzco la animación
            var ola = escena.add.sprite(obj.x, obj.y, 'waves', 'waves/wave0.png');
            ola.play('anim-ola');
        }
    }
}