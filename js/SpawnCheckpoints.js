//========================================================================================
//============================== CHECKPOINTS Y RESPAWN ===================================
//========================================================================================

class SpawnCheckpoints {

    //------------------------------------------------------------------------------------
    // Constructor: registra animaciones, crea puntos en Tiled y conecta colisión
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, map, keyAtlas, prefijos) {
        this.escena = escena; // Escena actual
        this.animIdle = 'checkpointIdle'; // Animación en espera
        this.animEnd = 'checkpointEnd'; // Animación al activarse
        this.x = jugador.x; // Coordenada X inicial de respawn
        this.y = jugador.y; // Coordenada Y inicial de respawn

        this.crearAnimaciones(escena, keyAtlas, prefijos); // Registra idle y end si no existen
        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true }); // Grupo físico de checkpoints
        this.crearDesdeTiled(map, keyAtlas); // Coloca checkpoints según la capa de Tiled
        this.configurarActivacion(escena, jugador); // Conecta overlap, sonido y guardado
    }

    //------------------------------------------------------------------------------------
    // 1. Animaciones y creación desde Tiled
    //------------------------------------------------------------------------------------

    crearAnimaciones(escena, keyAtlas, prefijos) {
        if (!escena.anims.exists(this.animIdle)) {
            escena.anims.create({
                key: this.animIdle, // Clave de espera
                frames: escena.anims.generateFrameNames(keyAtlas, { prefix: prefijos.idle, suffix: '.png', start: 0, end: 17 }), // Frames idle
                frameRate: 10, // Velocidad FPS
                repeat: -1 // Bucle infinito
            });
        }

        if (!escena.anims.exists(this.animEnd)) {
            escena.anims.create({
                key: this.animEnd, // Clave de activación
                frames: escena.anims.generateFrameNames(keyAtlas, { prefix: prefijos.end, suffix: '.png', start: 0, end: 17 }), // Frames end
                frameRate: 14, // Velocidad FPS
                repeat: 0 // Una sola reproducción
            });
        }
    }

    crearDesdeTiled(map, keyAtlas) {
        var capa = map.getObjectLayer('checkpoints'); // Capa de objetos en Tiled
        var ox = capa?.offsetX || 0; // Desplazamiento X de la capa
        var oy = capa?.offsetY || 0; // Desplazamiento Y de la capa
        var objetos = capa?.objects || []; // Lista de checkpoints

        for (var i = 0; i < objetos.length; i++) {
            var obj = objetos[i]; // Punto actual
            var cp = this.grupo.create(obj.x + ox, obj.y + oy, keyAtlas); // Crea sprite físico
            cp.setOrigin(0, 1).setData('activo', false).play(this.animIdle); // Ancla base y arranca espera
        }
    }

    //------------------------------------------------------------------------------------
    // 2. Activación y respawn
    //------------------------------------------------------------------------------------

    configurarActivacion(escena, jugador) {
        var self = this; // Referencia a SpawnCheckpoints dentro del callback

        escena.physics.add.overlap(jugador, this.grupo, function (lua, cp) {
            if (cp.getData('activo')) return; // Evita activar dos veces el mismo checkpoint

            self.escena.sound.play('checkpoint_collect', { volume: 1 }); // Reproduce sonido de activación
            cp.setData('activo', true); // Marca como activado

            self.x = cp.x + cp.displayWidth / 2; // Nuevo punto X de reaparición
            self.y = cp.y - cp.displayHeight / 2; // Nuevo punto Y de reaparición

            self.escena.pickups?.guardarCheckpoint(); // Consolida auras recogidas hasta aquí
            self.grupo.remove(cp, false, false); // Retira del grupo de colisión sin destruir aún
            cp.once('animationcomplete-' + self.animEnd, function () { cp.destroy(); }); // Limpia sprite al acabar
            cp.play(self.animEnd); // Reproduce animación final
        });
    }

    respawn(jugador) {
        jugador.setPosition(this.x, this.y).setVelocity(0, 0).setData('framesInicio', 0); // Devuelve a Lúa al último checkpoint
        this.escena.pickups?.restaurar(); // Restaura auras no guardadas
    }
}