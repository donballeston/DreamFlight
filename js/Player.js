//========================================================================================
//===================MÓDULO DE LUA (CREACIÓN Y CONTROL)=================================
//========================================================================================

// Crea el sprite físico de Lua, su hitbox y sus animaciones
function crearPlayer(scene, x, y) {
    //================================================================
    //==========Player================================================
    //================================================================

    // Creo el sprite físico de Lua con su frame inicial
    var player = scene.physics.add.sprite(x, y, 'lua', 'Lua_idle-0.png');
    // Evito que salga de los límites del mundo
    player.setCollideWorldBounds(true);
    // Añado gravedad extra en el eje Y
    player.body.setGravityY(300);

    //================================================================
    //===================HITBOX / COLLIDER AJUSTADO A LUA=============
    //================================================================

    // Ajusto tamaño y posición de la caja de colisión
    player.body.setSize(70, 120, false);
    player.body.setOffset(30, 0);

    //================================================================
    //===================ANIMACIONES LUA==============================
    //================================================================

// Creo las 4 animaciones ('idle', 'run', 'fly', 'fall') con 9 frames cada una
    var estados = ['idle', 'run', 'fly', 'fall'];
    for (var i = 0; i < estados.length; i++) {
        var estado = estados[i];

        // Evito duplicar claves en el AnimationManager global al reiniciar
        if (scene.anims.exists(estado)) {
            continue;
        }

        var framesEstado = scene.anims.generateFrameNames('lua', {
            start: 0, // Frame inicial
            end: 8, // Frame final
            prefix: 'Lua_' + estado + '-', // Prefijo del frame
            suffix: '.png' // Sufijo del frame
        });

        // Registro la animación en bucle
        scene.anims.create({
            key: estado,
            frames: framesEstado,
            frameRate: 10,
            repeat: -1
        });
    }

    //================================================================
    //===================ANIMACIÓN AL INICIO=========================
    //================================================================

    // Reproduzco la animación inicial
    player.anims.play('idle');
    // Devuelvo el sprite creado
    return player;
}

//================================================================
//=====================CONTROLES LUA==============================
//================================================================

// Registra las teclas A, D y ESPACIO
function ControlesPlayer(scene) {
    return {
        a: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A), // Mover izquierda
        d: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D), // Mover derecha
        space: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE) // Impulsar/volar
    };
}

//================================================================
//=====================ACTUALIZACIÓN LUA==========================
//================================================================

// Actualiza movimiento horizontal, vuelo y animaciones de Lua
function actualizarPlayer(player, controles, vuelo) {
    // Compruebo si Lua está tocando el suelo
    var enSuelo = player.body.touching.down || player.body.blocked.down;
    // Compruebo si puede impulsar hacia arriba
    var puedeImpulsar = vuelo.puedeVolar;

    //================================================================
    //======================Movimiento Lua HORIZONTAL=================
    //================================================================

    // Movimiento horizontal y giro del sprite
    if (controles.a.isDown) {
        player.setVelocityX(-500);
        player.setFlipX(true);
    } else if (controles.d.isDown) {
        player.setVelocityX(500);
        player.setFlipX(false);
    } else {
        player.setVelocityX(0);
    }

    //================================================================
    //=====================Movimiento Lua VERTICAL (VUELO)============
    //================================================================

    // Impulso vertical con límite en -500
    if (puedeImpulsar) {
        var nuevaVelY = player.body.velocity.y - 32;
        if (nuevaVelY < -500) {
            nuevaVelY = -500;
        }
        player.setVelocityY(nuevaVelY);
    }

    //================================================================
    //==========================Animaciones de Lua====================
    //================================================================

    // Elijo la animación según aire, carrera o reposo
    if (!enSuelo) {
        if (puedeImpulsar) {
            player.anims.play('fly', true);
        } else {
            player.anims.play('fall', true);
        }
    } else if (Math.abs(player.body.velocity.x) > 10) {
        player.anims.play('run', true);
    } else {
        player.anims.play('idle', true);
    }
}