//========================================================================================
//======================================== OLAS  =========================================
//========================================================================================

// Defino la clase Olas para crear olas animadas desde Tiled
class Olas {
    // Recibo la escena y el mapa de Tiled
    constructor(escena, map) {
        // Creo la animación de 16 frames en bucle a 12 FPS desde el atlas 'waves'
        escena.anims.create({
            // Nombre con el que identificaré la animación
            key: 'anim-ola',
            // Lista de los 16 frames del atlas ('waves/wave0.png' a 'waves/wave15.png')
            frames: Array.from({ length: 16 }, (_, i) => ({ key: 'waves', frame: `waves/wave${i}.png` })),
            // Velocidad de la animación en fotogramas por segundo
            frameRate: 12,
            // Repite la animación indefinidamente
            repeat: -1
        });

        // Recorro los objetos colocados en la capa 'waves' de Tiled
        map.getObjectLayer('waves').objects.forEach((obj) => {
            // Creo el sprite en (obj.x, obj.y) con el primer frame y reproduzco la animación
            escena.add.sprite(obj.x, obj.y, 'waves', 'waves/wave0.png').play('anim-ola');
        });
    }
}