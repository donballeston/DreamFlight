//========================================================================================
//============================== ENEMIGOS DESDE TILED ====================================
//========================================================================================

class Enemies {

    //------------------------------------------------------------------------------------
    // Constructor y preparación general
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, map, capaNombre, animKey, gestorVidas, velImpulso, velPlaneo) {
        this.escena = escena; // Guarda la escena para físicas, animaciones y sonido
        this.gestorVidas = gestorVidas; // Guarda el gestor para aplicar daño o muerte
        this.animKey = animKey || 'enemy_anim'; // Clave de animación de las medusas
        this.velImpulso = velImpulso || 600; // Velocidad rápida del impulso vertical
        this.velPlaneo = velPlaneo || 35; // Velocidad lenta al flotar/planear
        this.sueloMundo = escena.physics.world.bounds.bottom; // Límite inferior del mapa

        this.crearAnimacion(); // Registra la animación si aún no existe
        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true }); // Grupo fijo sin gravedad
        this.crearDesdeTiled(map, capaNombre); // Coloca las medusas según el mapa
        this.configurarColision(jugador); // Conecta el golpe con Lúa
    }

    //------------------------------------------------------------------------------------
    // 1. Animación
    //------------------------------------------------------------------------------------

    crearAnimacion() {
        var anims = this.escena?.anims; // Acceso rápido al gestor de animaciones
        if (!anims || anims.exists(this.animKey)) return; // Evita crearla dos veces

        anims.create({
            key: this.animKey, // Nombre de la animación
            frames: anims.generateFrameNames('enemy', { prefix: 'Enemies-', suffix: '.png', start: 0, end: 8 }), // Frames del atlas
            frameRate: 10, // Velocidad en FPS
            repeat: -1 // Bucle infinito
        });
    }

    //------------------------------------------------------------------------------------
    // 2. Creación desde Tiled y hitbox
    //------------------------------------------------------------------------------------

    crearDesdeTiled(map, capaNombre) {
        var capa = map.getObjectLayer(capaNombre); // Busca la capa de enemigos en Tiled
        var ox = capa?.offsetX || 0; // Desplazamiento X de la capa
        var oy = capa?.offsetY || 0; // Desplazamiento Y de la capa

        for (var obj of capa?.objects || []) { // Crea una medusa por cada objeto
            var medusa = this.grupo.create(obj.x + ox, obj.y + oy, 'enemy').setOrigin(0, 1).setCollideWorldBounds(true); // Ancla abajo-izquierda y frena en bordes
            if (this.escena.anims.exists(this.animKey)) medusa.play({ key: this.animKey, startFrame: Phaser.Math.Between(0, 5) }); // Desfase inicial de animación
            medusa.dirY = Phaser.Math.RND.pick([-1, 1]); // Empieza subiendo o bajando al azar
            this.ajustarHitbox(medusa); // Calibra su caja de colisión
            medusa.setVelocityY(medusa.dirY * this.velPlaneo); // Velocidad inicial de planeo
        }
    }

    ajustarHitbox(medusa) {
        medusa.body.updateFromGameObject(); // Sincroniza el cuerpo con el sprite
        medusa.body.setSize(100, 170, false).setOffset(12, 40); // Caja más justa que el sprite completo
    }

    //------------------------------------------------------------------------------------
    // 3. Colisión y sonido de daño
    //------------------------------------------------------------------------------------

    configurarColision(jugador) {
        var escena = this.escena; // Referencia local para el callback
        var gestor = this.gestorVidas; // Referencia local al gestor de vidas

        escena.physics.add.overlap(jugador, this.grupo, function (lua) { // Detecta contacto con medusas
            if (escena.cache.audio.exists('damage')) escena.sound.play('damage', { volume: 0.7 }); // Suena el golpe si está cargado
            gestor?.recibirMuerte(lua); // Aplica el daño o respawn
        });
    }

    //------------------------------------------------------------------------------------
    // 4. Movimiento y rebotes por fotograma
    //------------------------------------------------------------------------------------

    actualizar() {
        for (var medusa of this.grupo.getChildren()) { // Revisa cada medusa en cada frame
            if (!medusa.body) continue; // Ignora si no tiene cuerpo físico
            this.actualizarDireccion(medusa); // Invierte sentido en techo o suelo
            medusa.setVelocityY(medusa.dirY * this.calcularVelocidad(medusa)); // Aplica impulso o planeo
        }
    }

    actualizarDireccion(medusa) {
        if (medusa.body.blocked.up) medusa.dirY = 1; // Rebota hacia abajo en el techo
        else if (medusa.body.bottom >= this.sueloMundo) { // Si llega al suelo
            medusa.y = this.sueloMundo; // Evita que se pase del límite
            medusa.dirY = -1; // Rebota hacia arriba
        }
    }

    calcularVelocidad(medusa) {
        var anim = medusa.anims.currentAnim; // Animación activa
        var frame = medusa.anims.currentFrame; // Frame actual
        var enImpulso = anim && frame && frame.index > anim.frames.length / 2; // Segunda mitad del ciclo = empujón
        return enImpulso ? this.velImpulso : this.velPlaneo; // Devuelve impulso o planeo
    }
}