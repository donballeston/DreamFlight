//========================================================================================
//================================== checkpoints y respawn =============================
//========================================================================================

// defino la clase spawncheckpoints para gestionar checkpoints y respawn desde tiled
class SpawnCheckpoints {
    //====================================================================
    //=========================== configuración y animaciones ============
    //====================================================================

    // recibo escena, jugador, mapa, clave del atlas y prefijos de animación
    constructor(escena, jugador, map, keyAtlas, prefijos) {
        // guardo la escena y el jugador
        this.escena = escena;
        this.jugador = jugador;
        // nombres de las animaciones
        this.animIdle = 'checkpointIdle';
        this.animEnd = 'checkpointEnd';

        // guardo la posición inicial de respawn
        this.x = jugador.x;
        this.y = jugador.y;

        // creo la animación de espera en bucle solo si no existe ya
        if (!escena.anims.exists(this.animIdle)) {
            escena.anims.create({
                key: this.animIdle,
                frames: escena.anims.generateFrameNames(keyAtlas, {
                    prefix: prefijos.idle,
                    suffix: '.png',
                    start: 0,
                    end: 17
                }),
                frameRate: 10,
                repeat: -1
            });
        }

        // creo la animación final al activar el checkpoint solo si no existe ya
        if (!escena.anims.exists(this.animEnd)) {
            escena.anims.create({
                key: this.animEnd,
                frames: escena.anims.generateFrameNames(keyAtlas, {
                    prefix: prefijos.end,
                    suffix: '.png',
                    start: 0,
                    end: 17
                }),
                frameRate: 14,
                repeat: 0
            });
        }

        //================================================================
        //======================= creación desde tiled ===================
        //================================================================

        // creo el grupo físico de checkpoints
        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true });

        // leo la capa 'checkpoints' de tiled y creo cada checkpoint
        var capa = map.getObjectLayer('checkpoints');
        var objetos = (capa && capa.objects) ? capa.objects : [];
        var ox = (capa && capa.offsetX) ? capa.offsetX : 0;
        var oy = (capa && capa.offsetY) ? capa.offsetY : 0;
        for (var i = 0; i < objetos.length; i++) {
            var obj = objetos[i];
            var cp = this.grupo.create(obj.x + ox, obj.y + oy, keyAtlas);
            cp.setOrigin(0, 1);
            cp.setData('activo', false);
            cp.play(this.animIdle);
        }

        //================================================================
        //======================= activación checkpoint ==================
        //================================================================

        // detecto cuando lua toca un checkpoint
        var self = this;
        escena.physics.add.overlap(this.jugador, this.grupo, function (lua, cp) {
            if (cp.getData('activo')) {
                return;
            }
            cp.setData('activo', true);

            // actualizo el punto de respawn al centro del checkpoint
            self.x = cp.x + cp.displayWidth / 2;
            self.y = cp.y - cp.displayHeight / 2;

            // quito el checkpoint del grupo, reproduzco su animación final y lo destruyo
            self.grupo.remove(cp, false, false);
            cp.once('animationcomplete-' + self.animEnd, function () {
                cp.destroy();
            });
            cp.play(self.animEnd);
        });
    }

    //====================================================================
    //=========================== respawn de lua =========================
    //====================================================================

    // devuelve al jugador al último punto guardado y resetea su velocidad
    respawn(jugador) {
        jugador.setPosition(this.x, this.y);
        jugador.setVelocity(0, 0);
    }
}