//========================================================================================
//============================== CHECKPOINTS Y RESPAWN ===================================
//========================================================================================

class SpawnCheckpoints {

    //------------------------------------------------------------------------------------
    // Animaciones, creación desde Tiled y activación
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, map, keyAtlas, prefijos) {
        this.escena = escena; // Escena actual
        this.animIdle = 'checkpointIdle'; // Bucle espera
        this.animEnd = 'checkpointEnd'; // Animación activado
        this.x = jugador.x; // Respawn inicial X
        this.y = jugador.y; // Respawn inicial Y

        if (!escena.anims.exists(this.animIdle)) escena.anims.create({ key: this.animIdle, frames: escena.anims.generateFrameNames(keyAtlas, { prefix: prefijos.idle, suffix: '.png', start: 0, end: 17 }), frameRate: 10, repeat: -1 }); // Registra idle
        if (!escena.anims.exists(this.animEnd)) escena.anims.create({ key: this.animEnd, frames: escena.anims.generateFrameNames(keyAtlas, { prefix: prefijos.end, suffix: '.png', start: 0, end: 17 }), frameRate: 14, repeat: 0 }); // Registra end

        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true }); // Grupo checkpoints
        var capa = map.getObjectLayer('checkpoints'); // Capa Tiled
        var ox = capa?.offsetX || 0; // Offset X
        var oy = capa?.offsetY || 0; // Offset Y

        (capa?.objects || []).forEach(function (obj) {
            var cp = this.grupo.create(obj.x + ox, obj.y + oy, keyAtlas); // Crea checkpoint
            cp.setOrigin(0, 1).setData('activo', false).play(this.animIdle); // Ancla y anima
        }, this);

        var self = this;
        escena.physics.add.overlap(jugador, this.grupo, function (lua, cp) {
            if (cp.getData('activo')) return; // Evita repetir
            cp.setData('activo', true); // Marca activo
            self.x = cp.x + cp.displayWidth / 2; // Nuevo X
            self.y = cp.y - cp.displayHeight / 2; // Nuevo Y
            self.escena.pickups?.guardarCheckpoint(); // Consolida auras
            self.grupo.remove(cp, false, false); // Saca del grupo
            cp.once('animationcomplete-' + self.animEnd, function () { cp.destroy(); }); // Destruye al acabar
            cp.play(self.animEnd); // Reproduce activación
        });
    }

    //------------------------------------------------------------------------------------
    // Respawn
    //------------------------------------------------------------------------------------

    respawn(jugador) {
        jugador.setPosition(this.x, this.y).setVelocity(0, 0).setData('framesInicio', 0); // Devuelve a Lua
        this.escena.pickups?.restaurar(); // Restaura auras
    }
}