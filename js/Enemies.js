//========================================================================================
//============================== ENEMIGOS DESDE TILED ====================================
//========================================================================================

class Enemies {

    //------------------------------------------------------------------------------------
    // Grupo, animación y colisiones
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, map, capaNombre, animKey, gestorVidas, velImpulso, velPlaneo) {
        this.escena = escena; // Guarda la escena actual
        this.gestorVidas = gestorVidas; // Guarda el gestor de vidas
        this.animKey = animKey || 'enemy_anim'; // Clave de animación por defecto
        this.velImpulso = velImpulso || 600; // Velocidad vertical de impulso
        this.velPlaneo = velPlaneo || 35; // Velocidad vertical de planeo
        this.sueloMundo = escena.physics.world.bounds.bottom; // Límite inferior del mundo

        this.asegurarAnimacion(escena, this.animKey); // Registra la animación si no existe

        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true }); // Grupo físico sin gravedad

        var capa = map.getObjectLayer(capaNombre); // Capa de enemigos en Tiled
        if (capa?.objects) { // Comprueba que haya objetos
            var ox = capa.offsetX || 0; // Desplazamiento X de la capa
            var oy = capa.offsetY || 0; // Desplazamiento Y de la capa

            for (var i = 0; i < capa.objects.length; i++) { // Recorre enemigos
                var obj = capa.objects[i]; // Objeto actual
                var medusa = this.grupo.create(obj.x + ox, obj.y + oy, 'enemy'); // Crea la medusa
                medusa.setOrigin(0, 1); // Origen inferior izquierdo de Tiled
                if (escena.anims.exists(this.animKey)) medusa.play({ key: this.animKey, startFrame: Phaser.Math.Between(0, 5) }); // Animación desfasada
                medusa.dirY = Phaser.Math.RND.pick([-1, 1]); // Dirección vertical inicial
                medusa.body.updateFromGameObject(); // Sincroniza cuerpo físico
                medusa.body.setSize(100, 170, false); // Hitbox ajustada
                medusa.body.setOffset(12, 40); // Centrado de hitbox
                medusa.setCollideWorldBounds(true); // Mantiene dentro del mundo
                medusa.setVelocityY(medusa.dirY * this.velPlaneo); // Velocidad inicial
            }
        }

        escena.physics.add.overlap(jugador, this.grupo, (lua) => gestorVidas?.recibirMuerte(lua)); // Aplica daño al tocar
    }

    //------------------------------------------------------------------------------------
    // Animación
    //------------------------------------------------------------------------------------

    asegurarAnimacion(escena, claveAnim) {
        var key = claveAnim || 'enemy_anim'; // Clave final
        if (!escena?.anims || escena.anims.exists(key)) return; // Evita duplicados

        escena.anims.create({
            key: key, // Nombre de la animación
            frames: escena.anims.generateFrameNames('enemy', { prefix: 'Enemies-', suffix: '.png', start: 0, end: 8 }), // Frames del atlas
            frameRate: 10, // Velocidad en FPS
            repeat: -1 // Bucle infinito
        });
    }

    //------------------------------------------------------------------------------------
    // Movimiento por fotograma
    //------------------------------------------------------------------------------------

    actualizar() {
        var medusas = this.grupo.getChildren(); // Lista de medusas

        for (var i = 0; i < medusas.length; i++) { // Actualiza cada medusa
            var medusa = medusas[i]; // Medida actual
            if (!medusa.body) continue; // Ignora sin cuerpo físico

            if (medusa.body.blocked.up) medusa.dirY = 1; // Rebota hacia abajo
            else if (medusa.body.bottom >= this.sueloMundo) { medusa.y = this.sueloMundo; medusa.dirY = -1; } // Rebota arriba

            var anim = medusa.anims.currentAnim; // Animación activa
            var frame = medusa.anims.currentFrame; // Frame activo
            var vel = (anim && frame && frame.index > anim.frames.length / 2) ? this.velImpulso : this.velPlaneo; // Impulso o planeo
            medusa.setVelocityY(medusa.dirY * vel); // Aplica velocidad vertical
        }
    }
}