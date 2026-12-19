//========================================================================================
//===================PANTALLA DE TÍTULO (ESCENATITULO)===================================
//========================================================================================

var EscenaTitulo = new Phaser.Scene('EscenaTitulo');
EscenaTitulo.create = function () {

    //====================================================================================
    //===================FONDO Y DIMENSIONES DEL JUEGO====================================
    //====================================================================================

    // Obtengo el ancho y el alto del juego desde la configuración del proyecto
    var gameW = this.sys.game.config.width;
    var gameH = this.sys.game.config.height;

    // Si existe 'bg1' (cargado en EscenaCarga), lo uso de fondo; si no, dibujo un fondo oscuro
    var bg;
    if (this.textures.exists('portadaFondo')) {
        // Creo el sprite de fondo y lo hago interactivo para poder iniciar al hacer clic
        bg = this.add.image(0, 0, 'portadaFondo').setInteractive();
        // Coloco el origen en la esquina superior izquierda y lo ajusto a 960x540
        bg.setOrigin(0, 0);
        bg.setDisplaySize(gameW, gameH);
    } else {
        // Dibujo un fondo de respaldo interactivo si la textura aún no está disponible
        var bgFallback = this.add.graphics();
        bgFallback.fillStyle(0x111827, 1);
        bgFallback.fillRect(0, 0, gameW, gameH);
        bg = this.add.zone(0, 0, gameW, gameH).setOrigin(0, 0).setInteractive();
    }
    bg.depth = 0;

    //====================================================================================
    //===================TÍTULO, CONTROLES Y CAJA DE INICIO===============================
    //====================================================================================

    // Creo el título principal centrado en la parte superior
    var titulo = this.add.text(gameW / 2, gameH / 2 - 115, 'DREAM\nFLIGHT', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: "64px",
        fill: '#ffffff',
        align: 'center'
    });
    // Centro el texto y lo coloco por encima del fondo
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

    // Creo el bloque de controles centrado en la zona media
    var controles = this.add.text(gameW / 2, gameH / 2 + 220, 'Mover - [A/D]\nVolar - [SPACE]', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        fill: '#dddddd',
        align: 'left'
    });
    // Centro el texto de controles y lo mantengo visible sobre el fondo
    controles.setOrigin(-1.5, 0.5);
    controles.depth = 2;
    controles.setStroke('#000000', 2);


    var mision = this.add.text(gameW / 2, gameH / 2 + 175, 'Pasa por todas las Auras antes de avanzar a otro sueño', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '14px',
        fill: '#D6FA79',
        align: 'center',
    });

    mision.setOrigin(0.5, 0.5);
    mision.depth = 2
    mision.setStroke('#000000', 4);


    // Creo el texto para iniciar la partida un poco más abajo
    var textoIniciar = this.add.text(gameW / 2, gameH / 2 + 220, 'Pulsa ESPACIO o haz clic para jugar', {
        font: '22px Arial',
        fill: '#9361ff'
    });
    // Centro el texto y lo pongo por encima de su recuadro semitransparente
    textoIniciar.setOrigin(0.5, 0.5);
    textoIniciar.depth = 2;

    // Creo un rectángulo semitransparente detrás del texto de inicio
    var textBg = this.add.graphics();
    textBg.fillStyle(0x000000, 0.4);
    textBg.fillRect(
        gameW / 2 - textoIniciar.width / 2 - 12,
        gameH / 2 + 220 - textoIniciar.height / 2 - 10,
        textoIniciar.width + 24,
        textoIniciar.height + 20,

    );

    // Aseguro que exista la animación 'fly' del multiatlas 'lua'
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

    // Coloco a Lua volando en el centro (ajusta 'y' si choca con los textos)
    var luaVuelo = this.add.sprite(gameW / 2, gameH / 2 + 85, 'lua', 'Lua_fly-0.png');
    luaVuelo.setOrigin(0.5, 0.5);
    luaVuelo.depth = 3;
    luaVuelo.play('fly');

    //====================================================================================
    //===================AUDIO Y TRANSICIÓN A ESCENANIVEL1================================
    //====================================================================================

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