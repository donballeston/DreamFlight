//========================================================================================
//=================== PANTALLA DE TÍTULO (ESCENATITULO) ================================
//========================================================================================

var EscenaTitulo = new Phaser.Scene('EscenaTitulo'); // Crea y registra la escena de portada

//----------------------------------------------------------------------------------------
// Create: monta fondo, textos, animación de Lúa y música de inicio
//----------------------------------------------------------------------------------------

EscenaTitulo.create = function () {
    var gameW = this.sys.game.config.width; // Ancho lógico configurado del juego
    var gameH = this.sys.game.config.height; // Alto lógico configurado del juego

    var fondo = this.crearFondoTitulo(gameW, gameH); // Dibuja el fondo interactivo de portada
    this.crearTextosTitulo(gameW, gameH); // Coloca título, créditos, misión y CTA
    this.crearAnimacionYSpriteLua(gameW, gameH); // Registra el vuelo de Lúa y muestra su sprite
    this.iniciarMusicaYTransicion(fondo); // Arranca la música y prepara el salto al nivel 1
};

//----------------------------------------------------------------------------------------
// 1. Fondo de portada
//----------------------------------------------------------------------------------------

EscenaTitulo.crearFondoTitulo = function (gameW, gameH) {
    var fondo; // Referencia al fondo que se usará como zona clicable

    if (this.textures.exists('portadaFondo')) { // Si la imagen de portada se cargó bien
        fondo = this.add.image(0, 0, 'portadaFondo') // Coloca la imagen desde la esquina superior izquierda
            .setOrigin(0) // Ancla en (0, 0)
            .setDisplaySize(gameW, gameH) // Ajusta al tamaño lógico de la pantalla
            .setInteractive(); // Permite iniciar el juego con clic o toque
    } else { // Si falta la textura, usa un fondo sólido de respaldo
        fondo = this.add.rectangle(gameW / 2, gameH / 2, gameW, gameH, 0x111827) // Rectángulo oscuro centrado
            .setInteractive(); // También permite iniciar con clic o toque
    }

    fondo.depth = 0; // Mantiene el fondo en la capa más baja
    return fondo; // Devuelve la referencia para enlazar el evento de inicio
};

//----------------------------------------------------------------------------------------
// 2. Textos, degradado y caja del botón
//----------------------------------------------------------------------------------------

EscenaTitulo.crearTextosTitulo = function (gameW, gameH) {
    var titulo = this.add.text(gameW / 2, gameH / 2 - 115, 'DREAM\nFLIGHT', { // Título principal en dos líneas
        fontFamily: '"Press Start 2P", monospace', // Tipografía retro pixelada
        fontSize: '64px', // Tamaño grande para cabecera
        align: 'center' // Centra ambas líneas entre sí
    }).setOrigin(0.5); // Centra el texto en su coordenada

    var grad = titulo.context.createLinearGradient(0, 0, 0, titulo.height); // Degradado vertical sobre el canvas del texto
    grad.addColorStop(0, '#e6ffff'); // Color superior claro
    grad.addColorStop(0.5, '#5ce1e6'); // Cian intermedio
    grad.addColorStop(1, '#7c6bff'); // Violeta en la base
    titulo.setFill(grad).setStroke('#081426', 5).setDepth(2); // Aplica degradado, borde oscuro y capa frontal

    this.add.text(gameW / 2 - 450, gameH / 2 - 250, 'IOC A3D EAF_1090\nBallesta_O\n26/27', { // Datos del módulo y autoría
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '11px',
        fill: '#D6FA79' // Verde amarillento de contraste
    }).setOrigin(0).setStroke('#000000', 1).setDepth(2);

    this.add.text(gameW / 2 + 350, gameH / 2 + 220, 'Mover - [A/D]\nVolar - [SPACE]', { // Recordatorio rápido de controles
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        fill: '#dddddd'
    }).setOrigin(0.5).setStroke('#000000', 2).setDepth(2);

    this.add.text(gameW / 2, gameH / 2 + 175, 'Recupera los fragmentos de luz que mantienen vivos los sueños', { // Sinopsis / objetivo del juego
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        fill: '#8a79fa'
    }).setOrigin(0.5).setStroke('#000000', 4).setDepth(2);

    var textoIniciar = this.add.text(gameW / 2, gameH / 2 + 220, 'Pulsa [ESPACIO] o haz clic para jugar', { // Llamada a la acción (CTA)
        font: '22px Arial',
        fill: '#9361ff'
    }).setOrigin(0.5).setDepth(2);

    this.add.graphics() // Caja semitransparente detrás del texto de inicio para mejorar lectura
        .fillStyle(0x000000, 0.4)
        .fillRect(
            gameW / 2 - textoIniciar.width / 2 - 12, // Margen izquierdo de la caja
            gameH / 2 + 220 - textoIniciar.height / 2 - 10, // Margen superior de la caja
            textoIniciar.width + 24, // Ancho total con padding horizontal
            textoIniciar.height + 20 // Alto total con padding vertical
        )
        .setDepth(1); // Coloca la caja entre el fondo (0) y los textos (2)
};

//----------------------------------------------------------------------------------------
// 3. Animación y sprite de Lúa
//----------------------------------------------------------------------------------------

EscenaTitulo.crearAnimacionYSpriteLua = function (gameW, gameH) {
    if (!this.anims.exists('fly')) { // Evita registrar la animación si ya existe
        this.anims.create({
            key: 'fly', // Nombre de la animación de vuelo
            frames: this.anims.generateFrameNames('lua', { // Genera frames desde el multi-atlas de Lúa
                start: 0,
                end: 8,
                prefix: 'Lua_fly-', // Prefijo de cada frame
                suffix: '.png' // Extensión dentro del atlas
            }),
            frameRate: 8, // Velocidad de reproducción en FPS
            repeat: -1 // Repite indefinidamente en bucle
        });
    }

    this.add.sprite(gameW / 2, gameH / 2 + 85, 'lua', 'Lua_fly-0.png') // Sprite de Lúa en portada
        .setOrigin(0.5) // Centra el pivote
        .setDepth(3) // La pone por encima de textos y fondo
        .play('fly'); // Inicia la animación de vuelo
};

//----------------------------------------------------------------------------------------
// 4. Música y transición al Nivel 1
//----------------------------------------------------------------------------------------

EscenaTitulo.iniciarMusicaYTransicion = function (fondo) {
    var escena = this; // Guarda la escena para usarla dentro del callback
    var musicaTitulo = this.sound.add('musicaTitulo', { // Crea la pista musical de portada
        loop: true, // Reproduce en bucle
        volume: 1 // Volumen máximo inicial
    });

    musicaTitulo.play(); // Empieza a sonar la música del título

    var iniciarNivel1 = function () { // Limpia el audio de portada y pasa al nivel 1
        musicaTitulo.stop(); // Detiene la música actual
        musicaTitulo.destroy(); // Libera el objeto de audio
        escena.scene.start('EscenaNivel1'); // Cambia a la escena del nivel 1
    };

    fondo.once('pointerdown', iniciarNivel1); // Inicia al hacer clic o tocar en pantalla
    this.input.keyboard.once('keydown-SPACE', iniciarNivel1); // Inicia al pulsar la barra espaciadora
};