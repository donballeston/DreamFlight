//========================================================================================
//=================== PANTALLA DE TÍTULO (ESCENATITULO) ================================
//========================================================================================

var EscenaTitulo = new Phaser.Scene('EscenaTitulo'); // Escena de portada

EscenaTitulo.create = function () {
    var escena = this; // Referencia de escena
    var gameW = this.sys.game.config.width; // Ancho lógico
    var gameH = this.sys.game.config.height; // Alto lógico

    //--------------------------------------------------------------------------------
    // Fondo
    //--------------------------------------------------------------------------------

    var bg = this.textures.exists('portadaFondo')
        ? this.add.image(0, 0, 'portadaFondo').setOrigin(0).setDisplaySize(gameW, gameH).setInteractive() // Fondo portada
        : this.add.rectangle(gameW / 2, gameH / 2, gameW, gameH, 0x111827).setInteractive(); // Fallback oscuro
    bg.depth = 0; // Capa base

    //--------------------------------------------------------------------------------
    // Textos y caja
    //--------------------------------------------------------------------------------

    var titulo = this.add.text(gameW / 2, gameH / 2 - 115, 'DREAM\nFLIGHT',
        {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '64px',
            align: 'center'
        })
        .setOrigin(0.5); // Título1

    // Estilo título
    var grad = titulo.context.createLinearGradient(0, 0, 0, titulo.height); // Degradado título
    grad.addColorStop(0, '#e6ffff');
    grad.addColorStop(0.5, '#5ce1e6');
    grad.addColorStop(1, '#7c6bff'); // Colores título
    titulo.setFill(grad)
        .setStroke('#081426', 5)
        .setDepth(2);


    // Info
    this.add.text(gameW / 2 - 450, gameH / 2 - 250, 'IOC A3D EAF_1090\nBallesta_O\n26/27',
        {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '11px',
            fill: '#D6FA79'
        })
        .setOrigin(0)
        .setStroke('#000000', 1)
        .setDepth(2);

    // Controles
    this.add.text(gameW / 2 + 350, gameH / 2 + 220, 'Mover - [A/D]\nVolar - [SPACE]',
        {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px',
            fill: '#dddddd'
        })
        .setOrigin(0.5)
        .setStroke('#000000', 2)
        .setDepth(2);

    // Misión
    this.add.text(gameW / 2, gameH / 2 + 175, 'Recupera los fragmentos de luz que mantienen vivos los sueños',
        {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '12px', fill: '#8a79fa'
        })
        .setOrigin(0.5)
        .setStroke('#000000', 4)
        .setDepth(2);

    // Entrar
    var textoIniciar = this.add.text(gameW / 2, gameH / 2 + 220, 'Pulsa [ESPACIO] o haz clic para jugar',
        {
            font: '22px Arial',
            fill: '#9361ff'
        })
        .setOrigin(0.5)
        .setDepth(2);

    this.add.graphics()
        .fillStyle(0x000000, 0.4)
        .fillRect(
            gameW / 2 - textoIniciar.width / 2 - 12,
            gameH / 2 + 220 - textoIniciar.height / 2 - 10,
            textoIniciar.width + 24,
            textoIniciar.height + 20)
        .setDepth(1); // Fondo CTA


    //--------------------------------------------------------------------------------
    // Animación de Lua
    //--------------------------------------------------------------------------------
    if (!this.anims.exists('fly')) {
        this.anims.create
            ({
                key: 'fly',
                frames: this.anims.generateFrameNames('lua',
                    {
                        start: 0,
                        end: 8,
                        prefix: 'Lua_fly-',
                        suffix: '.png'
                    }),
                frameRate: 8,
                repeat: -1
            });
    }
    // Sprite animado
    this.add.sprite(gameW / 2, gameH / 2 + 85, 'lua', 'Lua_fly-0.png')
        .setOrigin(0.5)
        .setDepth(3)
        .play('fly');

    //--------------------------------------------------------------------------------
    // Música y transición
    //--------------------------------------------------------------------------------
    // Música portada
    var musicaTitulo = this.sound.add('musicaTitulo',
        {
            loop: true,
            volume: 1
        });

    musicaTitulo.play(); // Inicia audio

    var iniciarNivel1 = () => {
        musicaTitulo.stop(); musicaTitulo.destroy(); // Limpia música título
        escena.scene.start('EscenaNivel1'); // Entra al nivel 1
    };

    bg.once('pointerdown', iniciarNivel1); // Inicio por clic
    this.input.keyboard.once('keydown-SPACE', iniciarNivel1); // Inicio por espacio
};