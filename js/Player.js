//========================================================================================
//=================== MÓDULO DE LUA (CREACIÓN Y CONTROL) =================================
//========================================================================================

function crearPlayer(scene, x, y) {
    //------------------------------------------------------------------------------------
    // Sprite, física y hitbox
    //------------------------------------------------------------------------------------

    var player = scene.physics.add.sprite(x, y, 'lua', 'Lua_idle-0.png'); // Crea sprite de Lua
    player.setCollideWorldBounds(true).body.setGravityY(300); // Límites y gravedad extra
    player.body.setMaxVelocity(750, 750).setSize(70, 120, false).setOffset(30, 0); // Topes y hitbox ajustada

    //------------------------------------------------------------------------------------
    // Animaciones
    //------------------------------------------------------------------------------------

    ['idle', 'run', 'fly', 'fall'].forEach(function (estado) {
        if (scene.anims.exists(estado)) return; // Evita duplicados al reiniciar
        scene.anims.create({
            key: estado, // Clave estado
            frames: scene.anims.generateFrameNames('lua', { start: 0, end: 8, prefix: 'Lua_' + estado + '-', suffix: '.png' }), // Frames atlas
            frameRate: 10, // Velocidad FPS
            repeat: -1 // Bucle infinito
        });
    });

    player.anims.play('idle'); // Animación inicial

    return player; // Devuelve Lua
}

//----------------------------------------------------------------------------------------
// Controles
//----------------------------------------------------------------------------------------

function ControlesPlayer(scene) {
    return {
        a: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A), // Izquierda
        d: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D), // Derecha
        space: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE) // Impulso
    };
}

//----------------------------------------------------------------------------------------
// Actualización por fotograma
//----------------------------------------------------------------------------------------

function actualizarPlayer(player, controles, vuelo, velocidadX, opciones) {
    var contactoAbajo = player.body.touching.down || player.body.blocked.down; // Contacto inferior
    var enSuelo = contactoAbajo && Math.abs(player.body.velocity.y) < 1; // Apoyada sin vertical
    var puedeImpulsar = vuelo.puedeVolar; // Permiso de vuelo
    var velX = velocidadX || player.velocidadX || 500; // Velocidad horizontal

    if (controles.a.isDown) { player.setVelocityX(-velX); player.setFlipX(true); } // Mueve izquierda
    else if (controles.d.isDown) { player.setVelocityX(velX); player.setFlipX(false); } // Mueve derecha
    else player.setVelocityX(0); // Detiene horizontal

    if (puedeImpulsar) player.setVelocityY(Math.max(-500, player.body.velocity.y - 32)); // Impulso vertical acotado

    if (opciones?.soloVolar) { player.anims.play('fly', true); return; } // Modo vuelo forzado

    if (!enSuelo) player.anims.play(!puedeImpulsar && player.body.velocity.y >= player.body.maxVelocity.y ? 'fall' : 'fly', true); // Aire
    else if (Math.abs(player.body.velocity.x) > 10) player.anims.play('run', true); // Corriendo
    else player.anims.play('idle', true); // Quieta
}