// Defino la clase SpawnCheckpoints para gestionar checkpoints y respawn desde Tiled
class SpawnCheckpoints {
    // Inicializo el gestor con la escena, el jugador ya creado, el mapa, el atlas y los prefijos
    constructor(escena, jugador, map, keyAtlas, prefijos = {}) {
        // Guardo la referencia a la escena
        this.escena = escena;
        // Guardo la referencia al jugador
        this.jugador = jugador;
        // Defino la clave de animación en reposo
        this.animIdle = 'checkpointIdle';
        // Defino la clave de animación al activarse
        this.animEnd = 'checkpointEnd';
        // Guardo la coordenada X inicial de respawn desde el jugador o por defecto
        this.x = jugador ? jugador.x : 200;
        // Guardo la coordenada Y inicial de respawn desde el jugador o por defecto
        this.y = jugador ? jugador.y : 100;
        // Creo las animaciones idle y end en la escena
        this._crearAnims(escena, keyAtlas, prefijos);
        // Creo los sprites físicos de los checkpoints desde Tiled
        this._crearCheckpoints(escena, map, keyAtlas);
        // Registro el solapamiento entre el jugador y los checkpoints
        this._registrarOverlap();
    }

    // Creo las animaciones de reposo y activación a partir del atlas
    _crearAnims(escena, keyAtlas, prefijos) {
        // Registro la animación en bucle de 18 frames para checkpoints activos en reposo
        escena.anims.create({ key: this.animIdle, frames: escena.anims.generateFrameNames(keyAtlas, { prefix: prefijos.idle || 'checkpointIdle-', suffix: '.png', start: 0, end: 17 }), frameRate: 10, repeat: -1 });
        // Registro la animación sin bucle de 18 frames al activar un checkpoint
        escena.anims.create({ key: this.animEnd, frames: escena.anims.generateFrameNames(keyAtlas, { prefix: prefijos.end || 'checkpointEnd-', suffix: '.png', start: 0, end: 17 }), frameRate: 14, repeat: 0 });
    }

    // Creo los checkpoints en el grupo físico desde la capa 'checkpoint' del mapa
    _crearCheckpoints(escena, map, keyAtlas) {
        // Creo el grupo físico sin gravedad y sin desplazamiento al colisionar
        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true });
        // Busco la capa de objetos 'checkpoint' en el mapa de Tiled
        const capa = map.getObjectLayer('checkpoint');
        // Salgo si la capa no existe o no tiene objetos
        if (!capa || !capa.objects) return;
        // Leo los offsets horizontal y vertical de la capa
        const ox = capa.offsetX || 0; const oy = capa.offsetY || 0;
        // Creo cada checkpoint con su offset, origen inferior izquierdo, estado y animación idle
        capa.objects.forEach((obj) => this.grupo.create(obj.x + ox, obj.y + oy, keyAtlas).setOrigin(0, 1).setData('activo', false).play(this.animIdle));
    }

    // Registro el solapamiento entre el jugador y el grupo de checkpoints
    _registrarOverlap() {
        // Salgo si falta el jugador o el grupo físico
        if (!this.jugador || !this.grupo) return;
        // Detecto cuándo el jugador toca un checkpoint del grupo
        this.escena.physics.add.overlap(this.jugador, this.grupo, (_lua, cp) => {
            // Ignoro si el checkpoint ya fue activado
            if (cp.getData('activo')) return;
            // Marco el checkpoint como activado
            cp.setData('activo', true);
            // Actualizo X e Y de respawn al centro del checkpoint
            this.x = cp.x + cp.displayWidth / 2; this.y = cp.y - cp.displayHeight / 2;
            // Quito el checkpoint del grupo para evitar nuevas colisiones
            this.grupo.remove(cp, false, false);
            // Destruyo el sprite al acabar y reproduzco la animación final
            cp.once(`animationcomplete-${this.animEnd}`, () => cp.destroy()); cp.play(this.animEnd);
        });
    }

    // Devuelvo al jugador al último punto guardado y detengo su velocidad
    respawn(jugador) {
        // Coloco al jugador en la posición guardada y reseteo su velocidad
        (jugador || this.jugador).setPosition(this.x, this.y); (jugador || this.jugador).setVelocity(0, 0);
    }
}