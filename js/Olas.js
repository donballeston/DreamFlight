//========================================================================================
//======================================== OLAS ==========================================
//========================================================================================

class Olas {

    constructor(escena, map) {
        var framesOla = Array.from({ length: 16 }, (_, i) => ({ key: 'waves', frame: 'waves/wave' + i + '.png' })); // Frames 0..15

        escena.anims.create({ key: 'anim-ola', frames: framesOla, frameRate: 12, repeat: -1 }); // Animación bucle

        var objetos = map.getObjectLayer('waves')?.objects || []; // Objetos de Tiled
        for (var j = 0; j < objetos.length; j++) {
            escena.add.sprite(objetos[j].x, objetos[j].y, 'waves', 'waves/wave0.png').play('anim-ola'); // Crea y anima ola
        }
    }
}