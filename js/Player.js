//========================================================================================
//===================MÓDULO DE LUA (PRECARGA, CREACIÓN Y CONTROL)=======================
//========================================================================================

function crearPlayer(scene, x, y) {
    //================================================================
    //==========Player================================================
    //================================================================
    // Crea el sprite físico de Lua en la posición inicial con su frame de reposo
    const player = scene.physics.add.sprite(x, y, 'lua', 'Lua_idle-0.png');
    // Evita que Lua salga de los límites del mundo
    player.setCollideWorldBounds(true);
    // Añade gravedad extra en el eje Y
    player.body.setGravityY(300);

    //================================================================
    //===================HITBOX / COLLIDER AJUSTADO A LUA=============
    //================================================================
    // Define tamaño y desplazamiento de la caja de colisión
    player.body.setSize(70, 120, false);
    player.body.setOffset(30, 0);

    //================================================================
    //===================ANIMACIONES LUA==============================
    //================================================================
    // Registra las animaciones cíclicas de Lua a partir de cada prefijo
    ['idle', 'run', 'fly', 'fall'].forEach((estado) => {
        // Genera los frames del 0 al 8 para el estado actual
        const frames = scene.anims.generateFrameNames('lua', {
            start: 0,
            end: 8,
            prefix: `Lua_${estado}-`,
            suffix: '.png'
        });
        // Registra la animación en bucle en la escena
        scene.anims.create({
            key: estado,
            frames,
            frameRate: 10,
            repeat: -1
        });
    });

    //================================================================
    //===================ANIMACIÓN AL INICIAL=========================
    //================================================================
    // Reproduce la animación inicial en reposo
    player.anims.play('idle');
    // Devuelve el sprite creado a la escena
    return player;
}

//================================================================
//=====================CONTROLES LUA==============================
//================================================================
function ControlesPlayer(scene) {
    // Registra y devuelve las teclas A, D y Espacio
    return {
        a: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        d: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        space: scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE)
    };
}

//================================================================
//=====================ACTUALIZACIÓN LUA==========================
//================================================================
function actualizarPlayer(player, controles, vuelo) {
    // Comprueba si Lua está apoyada en suelo o límite inferior
    const onFloor = player.body.touching.down || player.body.blocked.down;
    // Comprueba si puede volar según energía disponible o pulsación de SPACE
    const puedeImpulsar = vuelo ? vuelo.puedeVolar : controles.space.isDown;

    //================================================================
    //======================Movimiento Lua HORIZONTAL=================
    //================================================================
    // Mueve a la izquierda o derecha y orienta el sprite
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
    // Acelera hacia arriba progresivamente sin superar el tope de subida
    if (puedeImpulsar) {
        const nuevaVelY = player.body.velocity.y - 32;
        player.setVelocityY(Math.max(nuevaVelY, -500));
    }

    //================================================================
    //==========================Animaciones de Lua====================
    //================================================================
    // Selecciona fly, fall, run o idle según suelo, vuelo y velocidad horizontal
    if (!onFloor) {
        player.anims.play(puedeImpulsar ? 'fly' : 'fall', true);
    } else if (Math.abs(player.body.velocity.x) > 10) {
        player.anims.play('run', true);
    } else {
        player.anims.play('idle', true);
    }
}