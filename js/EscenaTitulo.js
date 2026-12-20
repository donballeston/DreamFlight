//========================================================================================
//===================PANTALLA DE TÍTULO (ESCENATITULO)===================================
//========================================================================================

var EscenaTitulo = new Phaser.Scene('EscenaTitulo');
EscenaTitulo.create = function () {
    var gameW = this.sys.game.config.width;
    var gameH = this.sys.game.config.height;

    // Si existe 'portadaFondo' (cargado en EscenaCarga), lo uso de fondo
    var bg;
    if (this.textures.exists('portadaFondo')) {
        bg = this.add.image(0, 0, 'portadaFondo').setInteractive();
        bg.setOrigin(0, 0);
        bg.setDisplaySize(gameW, gameH);
    } else {
        var bgFallback = this.add.graphics();
        bgFallback.fillStyle(0x111827, 1);
        bgFallback.fillRect(0, 0, gameW, gameH);
        bg = this.add.zone(0, 0, gameW, gameH).setOrigin(0, 0).setInteractive();
    }
    bg.depth = 0;

    // Título principal
    var titulo = this.add.text(gameW / 2, gameH / 2 - 115, 'DREAM\nFLIGHT', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '64px',
        fill: '#ffffff',
        align: 'center'
    });
    titulo.setOrigin(0.5, 0.5);
    titulo.depth = 2;
    titulo.setStroke('#000000', 6);
    var ctx = titulo.context;
    var grad = ctx.createLinearGradient(0, 0, 0, titulo.height);
    grad.addColorStop(0, '#e6ffff');
    grad.addColorStop(0.5, '#5ce1e6');
    grad.addColorStop(1, '#7c6bff');
    titulo.setFill(grad);
    titulo.setStroke('#081426', 5);

    // Bloque de controles
    var controles = this.add.text(gameW / 2 + 350, gameH / 2 + 220, 'Mover - [A/D]\nVolar - [SPACE]', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        fill: '#dddddd',
        align: 'left'
    });
    controles.setOrigin(0.5, 0.5);
    controles.depth = 2;
    controles.setStroke('#000000', 2);

    // Misión
    var mision = this.add.text(gameW / 2, gameH / 2 + 175, 'Pasa por todas las Auras antes de avanzar a otro sueño', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '14px',
        fill: '#D6FA79',
        align: 'center'
    });
    mision.setOrigin(0.5, 0.5);
    mision.depth = 2;
    mision.setStroke('#000000', 4);

    // Texto para iniciar
    var textoIniciar = this.add.text(gameW / 2, gameH / 2 + 220, 'Pulsa ESPACIO o haz clic para jugar', {
        font: '22px Arial',
        fill: '#9361ff'
    });
    textoIniciar.setOrigin(0.5, 0.5);
    textoIniciar.depth = 2;

    // Fondo semitransparente detrás del texto de inicio
    var textBg = this.add.graphics();
    textBg.fillStyle(0x000000, 0.4);
    textBg.fillRect(
        gameW / 2 - textoIniciar.width / 2 - 12,
        gameH / 2 + 220 - textoIniciar.height / 2 - 10,
        textoIniciar.width + 24,
        textoIniciar.height + 20
    );
    textBg.setDepth(1);

    // Animación 'fly' de Lua
    if (!this.anims.exists('fly')) {
        var framesFly = this.anims.generateFrameNames('lua', {
            start: 0,
            end: 8,
            prefix: 'Lua_fly-',
            suffix: '.png'
        });

        this.anims.create({
            key: 'fly',
            frames: framesFly,
            frameRate: 8,
            repeat: -1
        });
    }

    var luaVuelo = this.add.sprite(gameW / 2, gameH / 2 + 85, 'lua', 'Lua_fly-0.png');
    luaVuelo.setOrigin(0.5, 0.5);
    luaVuelo.depth = 3;
    luaVuelo.play('fly');

    // Audio y transición
    var musicaTitulo = this.sound.add('musicaTitulo', { loop: true, volume: 0.2 });
    musicaTitulo.play();

    var escena = this;
    var iniciarNivel1 = function () {
        musicaTitulo.stop();
        musicaTitulo.destroy();
        escena.scene.start('EscenaNivel1');
    };

    bg.once('pointerdown', iniciarNivel1);
    this.input.keyboard.once('keydown-SPACE', iniciarNivel1);
};