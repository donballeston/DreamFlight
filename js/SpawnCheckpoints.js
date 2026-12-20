//========================================================================================
//================================== checkpoints y respawn =============================
//========================================================================================

class SpawnCheckpoints {
    //====================================================================
    //=========================== configuración y animaciones ============
    //====================================================================

    constructor(escena, jugador, map, keyAtlas, prefijos) {
        this.escena = escena; // Guardo la escena
        this.animIdle = 'checkpointIdle'; // Animación de espera
        this.animEnd = 'checkpointEnd'; // Animación al activar
        this.x = jugador.x; // Respawn inicial en X
        this.y = jugador.y; // Respawn inicial en Y

        if (!escena.anims.exists(this.animIdle)) {
            escena.anims.create({ key: this.animIdle, frames: escena.anims.generateFrameNames(keyAtlas, { prefix: prefijos.idle, suffix: '.png', start: 0, end: 17 }), frameRate: 10, repeat: -1 }); // Creo bucle idle
        }
        if (!escena.anims.exists(this.animEnd)) {
            escena.anims.create({ key: this.animEnd, frames: escena.anims.generateFrameNames(keyAtlas, { prefix: prefijos.end, suffix: '.png', start: 0, end: 17 }), frameRate: 14, repeat: 0 }); // Creo animación final
        }

        //================================================================
        //======================= creación desde tiled ===================
        //================================================================

        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true }); // Grupo de checkpoints
        var capa = map.getObjectLayer('checkpoints'); // Leo la capa de Tiled
        var ox = capa?.offsetX || 0; // Desfase X de capa
        var oy = capa?.offsetY || 0; // Desfase Y de capa

        for (var i = 0; i < (capa?.objects.length || 0); i++) {
            var obj = capa.objects[i]; // Objeto del mapa
            var cp = this.grupo.create(obj.x + ox, obj.y + oy, keyAtlas); // Creo el checkpoint
            cp.setOrigin(0, 1).setData('activo', false).play(this.animIdle); // Anclo abajo y arranco idle
        }

        //================================================================
        //======================= activación checkpoint ==================
        //================================================================

        var self = this; // Referencia a la clase para el callback
        escena.physics.add.overlap(jugador, this.grupo, function (lua, cp) {
            if (cp.getData('activo')) return; // Si ya se activó, no repito
            cp.setData('activo', true); // Marco como activado
            self.x = cp.x + cp.displayWidth / 2; // Nuevo respawn X
            self.y = cp.y - cp.displayHeight / 2; // Nuevo respawn Y
            self.escena.pickups?.guardarCheckpoint(); // Guardo las auras recogidas hasta este punto
            self.grupo.remove(cp, false, false); // Lo saco del grupo físico
            cp.once('animationcomplete-' + self.animEnd, function () { cp.destroy(); }); // Lo borro al acabar
            cp.play(self.animEnd); // Reproduzco activación
        });
    }

    //====================================================================
    //=========================== respawn de lua =========================
    //====================================================================

    respawn(jugador) {
        jugador.setPosition(this.x, this.y).setVelocity(0, 0); // Devuelvo a Lua al checkpoint o inicio
        jugador.setData('framesInicio', 0); // Reinicio el margen de arranque al volver al checkpoint
        this.escena.pickups?.restaurar(); // Restauro auras según lo guardado
    }
}