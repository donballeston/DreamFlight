//========================================================================================
//===================PANTALLA DE CARGA (ESCENACARGA)======================================
//========================================================================================
class EscenaCarga extends Phaser.Scene {
    // Registra la escena con la clave 'EscenaCarga'
    constructor() {
        super({ key: 'EscenaCarga' });
    }

    // Prepara la barra de carga, escucha eventos y carga todos los assets del nivel
    preload() {
        //================================================================================
        //===================DISEÑO DE LA ESCENA (BARRA Y TEXTOS)=========================
        //================================================================================

        // Dimensiones de la cámara para centrar los elementos de carga
        var width = this.cameras.main.width;
        var height = this.cameras.main.height;

        // Marco exterior y relleno de la barra de progreso
        var progressBox = this.add.graphics();
        var progressBar = this.add.graphics();
        progressBox.fillStyle(0x222222, 0.8);
        progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);

        // Textos de estado, porcentaje y archivo actual
        var loadingText = this.make.text({
            x: width / 2,
            y: height / 2 - 50,
            text: 'Entrando en el sueño...',
            style: { font: '20px monospace', fill: '#ffffff' }
        }).setOrigin(0.5, 0.5);

        var percentText = this.make.text({
            x: width / 2,
            y: height / 2 - 5,
            text: '0%',
            style: { font: '18px monospace', fill: '#000000' }
        }).setOrigin(0.5, 0.5);

        var assetText = this.make.text({
            x: width / 2,
            y: height / 2 + 50,
            text: '',
            style: { font: '18px monospace', fill: '#ffffff' }
        }).setOrigin(0.5, 0.5);

        //================================================================================
        //===================FUNCIONALIDAD DE LA ESCENA (EVENTOS DE CARGA)================
        //================================================================================

        // Actualiza porcentaje y ancho de la barra conforme avanza la descarga
        this.load.on('progress', function (value) {
            percentText.setText(parseInt(value * 100) + '%');
            progressBar.clear();
            progressBar.fillStyle(0xffffff, 1);
            progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30);
        });

        // Muestra la ruta del archivo que se está cargando en cada momento
        this.load.on('fileprogress', function (file) {
            assetText.setText('Loading asset: ' + file.src);
        });

        // Limpia los objetos visuales de carga al terminar (no borra la caché de assets)
        this.load.on('complete', function () {
            progressBar.destroy();
            progressBox.destroy();
            loadingText.destroy();
            percentText.destroy();
            assetText.destroy();
        });

        //================================================================================
        //===================CARGA REAL DE RECURSOS=======================================
        //================================================================================
        // Imágenes del fondo del nivel 1
        this.load.image('bg1', 'assets/img/BG/bg1.png'); // Fondo 1
        this.load.image('bg2', 'assets/img/BG/bg2.png'); // Fondo 2
        this.load.image('bg3', 'assets/img/BG/bg3.png'); // Fondo 3
        this.load.image('bg4', 'assets/img/BG/bg4.png'); // Fondo 4
        // Imágenes del fondo del nivel 2
        this.load.image('bg5', 'assets/img/BG_level2/sky.png'); // Fondo 1
        this.load.image('bg6', 'assets/img/BG_level2/far-clouds.png'); // Fondo 2
        this.load.image('bg7', 'assets/img/BG_level2/near-clouds.png'); // Fondo 3
        this.load.image('bg8', 'assets/img/BG_level2/far-mountains.png'); // Fondo 4
        this.load.image('bg9', 'assets/img/BG_level2/mountains.png'); // Fondo 5
        this.load.image('bg10', 'assets/img/BG_level2/trees.png'); // Fondo 6


        // Mapa hecho en Tiled y la imagen del suelo
        this.load.tilemapTiledJSON('ocean_map', 'assets/maps/Ocean.json'); // Mapa EscenaNivel1 en JSON
        this.load.tilemapTiledJSON('mountains_map', 'assets/maps/Mountains_map.json'); // Mapa EscenaNivel2 en JSON
        this.load.image('ground', 'assets/img/Ground/atlas_ground.png'); // Imagen del suelo

        // Hojas de sprites/atlas del personaje, checkpoints, pickups, enemigos y olas
        this.load.image('portadaFondo', 'assets/img/BG_title/dreamFlight_title.png');
        this.load.multiatlas('lua', 'assets/img/Player/LuaSpritesheet.json', 'assets/img/Player'); // Sprites de Lua
        this.load.atlas('checkpoint', 'assets/img/Checkpoint/checkpoint_spritesheet.png', 'assets/img/Checkpoint/checkpoint_spritesheet.json'); // Sprites de checkpoints
        this.load.atlas('pickupAura', 'assets/img/Pickups/pickupAura_spritesheet.png', 'assets/img/Pickups/pickupAura_spritesheet.json'); // Sprites de pickups
        this.load.atlas('pickupWin', 'assets/img/Pickups/pickupWin_spritesheet.png', 'assets/img/Pickups/pickupWin_spritesheet.json'); // Sprites de pickups
        this.load.atlas('enemy', 'assets/img/Enemies/Enemies.png', 'assets/img/Enemies/Enemies.json'); // Sprites de enemigos
        this.load.atlas('waves', 'assets/img/Waves/waves_spritesheet.png', 'assets/img/Waves/waves_spritesheet.json'); // Sprites de olas
        this.load.image('aura', 'assets/img/HUD/aura_icon.png');
        this.load.image('corazon', 'assets/img/HUD/heart_icon.png');
        // Imagen de la barra de impulso de vuelo
        this.load.image('barraVuelo', 'assets/img/HUD/vueloImpulso_bar.png'); // Imagen de la barra de vuelo
        // Música del juego
        this.load.audio('musicaTitulo', 'assets/audio/Free Video Game Music - HeatleyBros - Crystal Cavern.mp3');
        this.load.audio('musicaNivel1', 'assets/audio/Free Video Game Music - HeatleyBros - Ocean Palace.m4a')
    }

    //====================================================================================
    //===================BOTÓN EMPEZAR Y TRANSICIÓN A TÍTULO============================
    //====================================================================================

    // Muestra un botón simple para desbloquear el audio con un clic y pasar a EscenaTitulo
    create() {
        var escena = this;

        // Creo el botón centrado con estilo mínimo
        var boton = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, 'empezar', {
            font: '28px monospace',
            fill: '#d7ff74',
            backgroundColor: '#081426',
            padding: { x: 20, y: 12 }
        });
        boton.setOrigin(0.5, 0.5);
        boton.setInteractive();

        // Al pulsar, entro en EscenaTitulo ya con el audio desbloqueado
        boton.once('pointerdown', function () {
            escena.scene.start('EscenaTitulo');
        });
    }
}