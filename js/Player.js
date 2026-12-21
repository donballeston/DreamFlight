//========================================================================================
//=================== MÓDULO DE LUA (CREACIÓN Y CONTROL) =================================
//========================================================================================

function crearPlayer(scene, x, y) {

    //------------------------------------------------------------------------------------
    // Sprite, física y hitbox
    //------------------------------------------------------------------------------------

    var player = scene.physics.add.sprite(x, y, 'lua', 'Lua_idle-0.png'); // Crea el sprite de Lúa en el nivel
    player.setCollideWorldBounds(true).body.setGravityY(300); // Limita al mundo y añade gravedad extra
    player.body.setMaxVelocity(750, 750).setSize(70, 120, false).setOffset(30, 0); // Topes de velocidad y hitbox ajustada

    //------------------------------------------------------------------------------------
    // Animaciones base
    //------------------------------------------------------------------------------------

    crearAnimacionesPlayer(scene); // Registra idle, run, fly y fall si aún no existen
    player.anims.play('idle'); // Animación inicial en reposo

    return player; // Devuelve el sprite físico de Lúa
}

//----------------------------------------------------------------------------------------
// Animaciones del jugador
//----------------------------------------------------------------------------------------

function crearAnimacionesPlayer(scene) {
    var estados = ['idle', 'run', 'fly', 'fall']; // Estados de animación del atlas

    for (var i = 0; i < estados.length; i++) {
        var estado = estados[i]; // Nombre del estado actual
        if (scene.anims.exists(estado)) continue; // Evita duplicar animaciones al reiniciar escena

        scene.anims.create({
            key: estado, // Clave de animación
            frames: scene.anims.generateFrameNames('lua', {
                start: 0,
                end: 8,
                prefix: 'Lua_' + estado + '-',
                suffix: '.png'
            }),
            frameRate: 10, // Velocidad de reproducción
            repeat: -1 // Bucle infinito
        });
    }
}

//----------------------------------------------------------------------------------------
// Controles
//----------------------------------------------------------------------------------------

function ControlesPlayer(scene) {
    return {
        a: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A), // Desplazamiento a la izquierda
        d: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D), // Desplazamiento a la derecha
        space: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE) // Tecla de impulso/vuelo
    };
}

//----------------------------------------------------------------------------------------
// Actualización por fotograma
//----------------------------------------------------------------------------------------

function actualizarPlayer(player, controles, vuelo, velocidadX, opciones) {
    var contactoAbajo = player.body.touching.down || player.body.blocked.down; // Detecta apoyo inferior
    var enSuelo = contactoAbajo && Math.abs(player.body.velocity.y) < 1; // Apoyada sin caída activa
    var puedeImpulsar = vuelo.puedeVolar; // Indica si el vuelo tiene energía disponible
    var velX = velocidadX || player.velocidadX || 500; // Velocidad horizontal efectiva

    // Movimiento horizontal y orientación
    if (controles.a.isDown) {
        player.setVelocityX(-velX); // Mueve a la izquierda
        player.setFlipX(true); // Mira a la izquierda
    } else if (controles.d.isDown) {
        player.setVelocityX(velX); // Mueve a la derecha
        player.setFlipX(false); // Mira a la derecha
    } else {
        player.setVelocityX(0); // Frena en horizontal
    }

    // Impulso vertical acotado
    if (puedeImpulsar) {
        player.setVelocityY(Math.max(-500, player.body.velocity.y - 32)); // Aplica empuje hacia arriba
    }

    // Selección de animación
    if (opciones?.soloVolar) {
        player.anims.play('fly', true); // Fuerza animación de vuelo
        return;
    }

    if (!enSuelo) {
        var cayendoRapido = !puedeImpulsar && player.body.velocity.y >= player.body.maxVelocity.y; // Caída libre máxima
        player.anims.play(cayendoRapido ? 'fall' : 'fly', true); // Elige caída o planeo
    } else if (Math.abs(player.body.velocity.x) > 10) {
        player.anims.play('run', true); // Corriendo en suelo
    } else {
        player.anims.play('idle', true); // Quieta en suelo
    }
}