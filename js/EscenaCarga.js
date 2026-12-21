//========================================================================================
//=================== PANTALLA DE CARGA (ESCENACARGA) ====================================
//========================================================================================

class EscenaCarga extends Phaser.Scene {

    //------------------------------------------------------------------------------------
    // Identificador de escena
    //------------------------------------------------------------------------------------

    constructor() {
        super({ key: 'EscenaCarga' }); // Registra la escena con su clave
    }

    //------------------------------------------------------------------------------------
    // Preload: orquesta UI, eventos y carga de recursos
    //------------------------------------------------------------------------------------

    preload() {
        var uiCarga = this.crearBarraCarga(); // Dibuja barra y textos iniciales
        this.configurarEventosCarga(uiCarga); // Conecta progreso y limpieza al terminar
        this.cargarFondosYMapas(); // Carga fondos, mapas y suelo
        this.cargarAtlas(); // Carga spritesheets y atlas de entidades
        this.cargarHudYAudio(); // Carga iconos de interfaz, música y SFX
    }

    //------------------------------------------------------------------------------------
    // 1. Interfaz y eventos de carga
    //------------------------------------------------------------------------------------

    crearBarraCarga() {
        var width = this.cameras.main.width; // Ancho visible de la cámara
        var height = this.cameras.main.height; // Alto visible de la cámara

        var progressBox = this.add.graphics().fillStyle(0x222222, 0.8).fillRect(width / 2 - 160, height / 2 - 25, 320, 50); // Caja exterior de la barra
        var progressBar = this.add.graphics(); // Gráfico donde se dibuja el relleno

        var loadingText = this.make.text({ x: width / 2, y: height / 2 - 50, text: 'Cargando...', style: { font: '20px monospace', fill: '#ffffff' } }).setOrigin(0.5); // Etiqueta de estado
        var percentText = this.make.text({ x: width / 2, y: height / 2 - 5, text: '0%', style: { font: '18px monospace', fill: '#000000' } }).setOrigin(0.5); // Porcentaje centrado sobre la barra
        var assetText = this.make.text({ x: width / 2, y: height / 2 + 50, text: '', style: { font: '18px monospace', fill: '#ffffff' } }).setOrigin(0.5); // Muestra la ruta del archivo actual

        return { width: width, height: height, progressBox: progressBox, progressBar: progressBar, loadingText: loadingText, percentText: percentText, assetText: assetText }; // Devuelve referencias para actualizar y destruir
    }

    configurarEventosCarga(ui) {
        var xBarra = ui.width / 2 - 150; // Margen izquierdo del relleno
        var yBarra = ui.height / 2 - 15; // Margen superior del relleno

        this.load.on('progress', function (value) { // Se dispara mientras avanza la carga total
            ui.percentText.setText(parseInt(value * 100) + '%'); // Actualiza el texto de porcentaje
            ui.progressBar.clear().fillStyle(0xffffff, 1).fillRect(xBarra, yBarra, 300 * value, 30); // Redibuja el ancho del relleno
        });

        this.load.on('fileprogress', function (file) { // Se dispara al cambiar de archivo
            ui.assetText.setText('Loading asset: ' + file.src); // Indica qué recurso se está descargando
        });

        this.load.on('complete', function () { // Se dispara cuando acaba toda la precarga
            ui.progressBar.destroy(); // Elimina el relleno de la barra
            ui.progressBox.destroy(); // Elimina la caja exterior
            ui.loadingText.destroy(); // Elimina el texto "Cargando..."
            ui.percentText.destroy(); // Elimina el porcentaje
            ui.assetText.destroy(); // Elimina el texto del archivo
        });
    }

    //------------------------------------------------------------------------------------
    // 2. Fondos, mapas y suelo
    //------------------------------------------------------------------------------------

    cargarFondosYMapas() {
        this.load.image('bg1', 'assets/img/BG/bg1.png'); // Capa 1 fondo nivel 1
        this.load.image('bg2', 'assets/img/BG/bg2.png'); // Capa 2 fondo nivel 1
        this.load.image('bg3', 'assets/img/BG/bg3.png'); // Capa 3 fondo nivel 1
        this.load.image('bg4', 'assets/img/BG/bg4.png'); // Capa 4 fondo nivel 1

        this.load.image('bg5', 'assets/img/BG_level2/sky.png'); // Cielo nivel 2
        this.load.image('bg6', 'assets/img/BG_level2/far-clouds.png'); // Nubes lejanas nivel 2
        this.load.image('bg7', 'assets/img/BG_level2/near-clouds.png'); // Nubes cercanas nivel 2
        this.load.image('bg8', 'assets/img/BG_level2/far-mountains.png'); // Montañas lejanas nivel 2
        this.load.image('bg9', 'assets/img/BG_level2/mountains.png'); // Montañas nivel 2
        this.load.image('bg10', 'assets/img/BG_level2/trees.png'); // Árboles nivel 2

        this.load.tilemapTiledJSON('ocean_map', 'assets/maps/Ocean.json'); // Mapa Tiled nivel 1
        this.load.tilemapTiledJSON('mountains_map', 'assets/maps/Mountains_map.json'); // Mapa Tiled nivel 2
        this.load.image('ground', 'assets/img/Ground/atlas_ground.png'); // Textura base de suelo
        this.load.image('portadaFondo', 'assets/img/BG_title/dreamFlight_title.png'); // Imagen de portada
    }

    //------------------------------------------------------------------------------------
    // 3. Atlas y spritesheets
    //------------------------------------------------------------------------------------

    cargarAtlas() {
        this.load.multiatlas('lua', 'assets/img/Player/LuaSpritesheet.json', 'assets/img/Player'); // Multi-atlas de Lúa
        this.load.atlas('checkpoint', 'assets/img/Checkpoint/checkpoint_spritesheet.png', 'assets/img/Checkpoint/checkpoint_spritesheet.json'); // Atlas de checkpoints
        this.load.atlas('pickupAura', 'assets/img/Pickups/pickupAura_spritesheet.png', 'assets/img/Pickups/pickupAura_spritesheet.json'); // Atlas de auras coleccionables
        this.load.atlas('pickupWin', 'assets/img/Pickups/pickupWin_spritesheet.png', 'assets/img/Pickups/pickupWin_spritesheet.json'); // Atlas de meta/victoria
        this.load.atlas('enemy', 'assets/img/Enemies/Enemies.png', 'assets/img/Enemies/Enemies.json'); // Atlas de medusas
        this.load.atlas('waves', 'assets/img/Waves/waves_spritesheet.png', 'assets/img/Waves/waves_spritesheet.json'); // Atlas de olas
    }

    //------------------------------------------------------------------------------------
    // 4. HUD y audio
    //------------------------------------------------------------------------------------

    cargarHudYAudio() {
        this.load.image('aura', 'assets/img/HUD/aura_icon.png'); // Icono del HUD para auras
        this.load.image('corazon', 'assets/img/HUD/heart_icon.png'); // Icono del HUD para vidas
        this.load.image('barraVuelo', 'assets/img/HUD/vueloImpulso_bar.png'); // Barra del HUD de impulso

        this.load.audio('musicaTitulo', 'assets/audio/Free Video Game Music - HeatleyBros - Crystal Cavern.mp3'); // Música de la pantalla de título
        this.load.audio('musicaNivel1', 'assets/audio/Free Video Game Music - HeatleyBros - Ocean Palace.m4a'); // Música de los niveles
        this.load.audio('checkpoint_collect', 'assets/audio/Checkpoint_collect.wav'); // Efecto al activar checkpoint
        this.load.audio('pickup_aura', 'assets/audio/253172__suntemple__retro-bonus-pickup-sfx_01.mp3'); // Efecto al recoger aura (versión activa)
        this.load.audio('damage', 'assets/audio/hurt1_ahh_01.mp3'); // Efecto al recibir golpe
    }

    //------------------------------------------------------------------------------------
    // Create: botón de entrada y desbloqueo de audio
    //------------------------------------------------------------------------------------

    create() {
        var width = this.cameras.main.width; // Ancho de la cámara
        var height = this.cameras.main.height; // Alto de la cámara
        var escena = this; // Guarda referencia de la escena para los callbacks

        var entrar = function () { // Inicia el título tras interacción del usuario
            escena.scene.start('EscenaTitulo'); // Desbloquea Web Audio y cambia de escena
        };

        var boton = this.add.text(width / 2, height / 2, 'Entra en el sueño', {
            font: '28px monospace',
            fill: '#d7ff74',
            backgroundColor: '#081426',
            padding: { x: 20, y: 12 } // Espacio interior del botón
        }).setOrigin(0.5).setInteractive(); // Centra y habilita toque/clic

        boton.once('pointerdown', entrar); // Entra al pulsar o tocar en móvil
        this.input.keyboard.once('keydown-SPACE', entrar); // Entra con barra espaciadora
    }
}