//========================================================================================
//============================== ENEMIGOS DESDE TILED ====================================
//========================================================================================

class Enemies {

    //------------------------------------------------------------------------------------
    // Creación del grupo, animación y colisiones
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, map, capaNombre, animKey, gestorVidas, velImpulso, velPlaneo) {
        this.escena = escena; // Guarda la referencia a la escena actual para reutilizar su gestor de animaciones y físicas
        this.gestorVidas = gestorVidas; // Guarda el gestor de vidas para aplicar daño cuando Lua toque una medusa
        this.animKey = animKey || 'enemy_anim'; // Usa la clave de animación indicada o cae en 'enemy_anim' por defecto
        this.velImpulso = velImpulso || 600; // Define la velocidad vertical rápida durante la fase de impulso de la medusa
        this.velPlaneo = velPlaneo || 35; // Define la velocidad vertical suave durante la fase de planeo
        this.sueloMundo = escena.physics.world.bounds.bottom; // Guarda el límite inferior del mundo para detectar rebotes en el fondo

        this.asegurarAnimacion(escena, this.animKey); // Registra la animación de enemigos una sola vez si aún no existe

        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true }); // Crea un grupo físico sin gravedad ni empuje al chocar con Lua

        var capa = map.getObjectLayer(capaNombre); // Busca la capa de objetos de enemigos dentro del tilemap de Tiled
        if (capa && capa.objects) { // Comprueba que la capa exista y tenga objetos antes de iterar
            var ox = capa.offsetX || 0; // Obtiene el desplazamiento horizontal de la capa en Tiled o 0 si no tiene
            var oy = capa.offsetY || 0; // Obtiene el desplazamiento vertical de la capa en Tiled o 0 si no tiene

            for (var i = 0; i < capa.objects.length; i++) { // Recorre todos los puntos de aparición definidos para enemigos
                var obj = capa.objects[i]; // Toma el objeto actual de la capa

                var medusa = this.grupo.create(obj.x + ox, obj.y + oy, 'enemy'); // Instancia el sprite de la medusa usando el atlas 'enemy'
                medusa.setOrigin(0, 1); // Alinea el origen a la esquina inferior izquierda para respetar la convención de Tiled
                if (escena.anims.exists(this.animKey)) medusa.play({ key: this.animKey, startFrame: Phaser.Math.Between(0, 5) }); // Inicia la animación con un frame inicial aleatorio para desincronizar medusas

                medusa.dirY = Phaser.Math.RND.pick([-1, 1]); // Asigna una dirección vertical inicial aleatoria (subiendo o bajando)
                medusa.body.updateFromGameObject(); // Sincroniza el cuerpo físico con la posición y el origen del sprite
                medusa.body.setSize(100, 170, false); // Ajusta el tamaño de la hitbox para que sea más justa que el atlas completo
                medusa.body.setOffset(12, 40); // Desplaza la hitbox dentro del sprite para centrarla en el cuerpo de la medusa
                medusa.setCollideWorldBounds(true); // Impide que las medusas salgan de los límites del mundo físico
                medusa.setVelocityY(medusa.dirY * this.velPlaneo); // Aplica la velocidad inicial de planeo en la dirección elegida
            }
        }

        escena.physics.add.overlap(jugador, this.grupo, function (lua, medusa) { // Registra la colisión por solapamiento entre Lua y las medusas
            gestorVidas?.recibirMuerte(lua); // Notifica el impacto al gestor de vidas si está disponible
        });
    }

    //------------------------------------------------------------------------------------
    // Registro de animación
    //------------------------------------------------------------------------------------

    asegurarAnimacion(escena, claveAnim) {
        var key = claveAnim || 'enemy_anim'; // Resuelve la clave final de animación a comprobar o crear
        if (!escena || !escena.anims || escena.anims.exists(key)) return; // Evita duplicar la animación o fallar si falta el gestor

        escena.anims.create({ // Registra la animación en el gestor global de Phaser
            key: key, // Identificador único de la animación
            frames: escena.anims.generateFrameNames('enemy', { prefix: 'Enemies-', suffix: '.png', start: 0, end: 8 }), // Genera los nombres de frame del atlas 'enemy'
            frameRate: 10, // Fija la velocidad de reproducción en fotogramas por segundo
            repeat: -1 // Mantiene la animación en bucle continuo
        });
    }

    //------------------------------------------------------------------------------------
    // Movimiento y rebotes por fotograma
    //------------------------------------------------------------------------------------

    actualizar() {
        var medusas = this.grupo.getChildren(); // Recupera la lista actual de sprites de medusas del grupo

        for (var i = 0; i < medusas.length; i++) { // Actualiza el comportamiento de cada medusa en el fotograma actual
            var medusa = medusas[i]; // Referencia a la medusa actual
            if (!medusa.body) continue; // Omite sprites sin cuerpo físico activo

            if (medusa.body.blocked.up) { // Comprueba si la medusa ha chocado contra el techo o límite superior
                medusa.dirY = 1; // Invierte la dirección para empezar a bajar
            } else if (medusa.body.bottom >= this.sueloMundo) { // Comprueba si alcanzó o superó el fondo del mundo
                medusa.y = this.sueloMundo; // Corrige la posición para evitar que quede hundida en el borde
                medusa.dirY = -1; // Invierte la dirección para empezar a subir
            }

            var vel = this.velPlaneo; // Parte de la velocidad lenta de planeo
            var anim = medusa.anims.currentAnim; // Obtiene la animación que está reproduciendo ahora mismo
            var frame = medusa.anims.currentFrame; // Obtiene el fotograma activo de esa animación

            if (anim && frame && frame.index > anim.frames.length / 2) { // Durante la segunda mitad del ciclo aplica el impulso
                vel = this.velImpulso; // Sustituye la velocidad por el impulso vertical más rápido
            }

            medusa.setVelocityY(medusa.dirY * vel); // Aplica la velocidad final combinando dirección y fase de animación
        }
    }
}