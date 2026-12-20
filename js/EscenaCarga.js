//========================================================================================
//=================== PANTALLA DE CARGA (ESCENACARGA) ====================================
//========================================================================================

class EscenaCarga extends Phaser.Scene {

    constructor() {
        super({ key: 'EscenaCarga' }); // Registra la escena
    }

    preload() {
        //--------------------------------------------------------------------------------
        // Barra y textos de carga
        //--------------------------------------------------------------------------------

        var width = this.cameras.main.width; // Ancho de cámara
        var height = this.cameras.main.height; // Alto de cámara

        var progressBox = this.add.graphics(); // Caja exterior
        var progressBar = this.add.graphics(); // Relleno de progreso
        progressBox.fillStyle(0x222222, 0.8); // Color de caja
        progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50); // Dibuja caja

        var loadingText = this.make.text({ x: width / 2, y: height / 2 - 50, text: 'Cargando...', style: { font: '20px monospace', fill: '#ffffff' } }).setOrigin(0.5); // Texto estado
        var percentText = this.make.text({ x: width / 2, y: height / 2 - 5, text: '0%', style: { font: '18px monospace', fill: '#000000' } }).setOrigin(0.5); // Porcentaje
        var assetText = this.make.text({ x: width / 2, y: height / 2 + 50, text: '', style: { font: '18px monospace', fill: '#ffffff' } }).setOrigin(0.5); // Archivo actual

        //--------------------------------------------------------------------------------
        // Eventos de progreso
        //--------------------------------------------------------------------------------

        this.load.on('progress', (value) => {
            percentText.setText(parseInt(value * 100) + '%'); // Actualiza %
            progressBar.clear().fillStyle(0xffffff, 1).fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30); // Dibuja barra
        });

        this.load.on('fileprogress', (file) => assetText.setText('Loading asset: ' + file.src)); // Ruta en carga

        this.load.on('complete', () => {
            progressBar.destroy(); progressBox.destroy(); loadingText.destroy(); percentText.destroy(); assetText.destroy(); // Limpia UI de carga
        });

        //--------------------------------------------------------------------------------
        // Fondos, mapas y atlas
        //--------------------------------------------------------------------------------

        this.load.image('bg1', 'assets/img/BG/bg1.png'); // Fondo 1 nivel 1
        this.load.image('bg2', 'assets/img/BG/bg2.png'); // Fondo 2 nivel 1
        this.load.image('bg3', 'assets/img/BG/bg3.png'); // Fondo 3 nivel 1
        this.load.image('bg4', 'assets/img/BG/bg4.png'); // Fondo 4 nivel 1

        this.load.image('bg5', 'assets/img/BG_level2/sky.png'); // Fondo 1 nivel 2
        this.load.image('bg6', 'assets/img/BG_level2/far-clouds.png'); // Fondo 2 nivel 2
        this.load.image('bg7', 'assets/img/BG_level2/near-clouds.png'); // Fondo 3 nivel 2
        this.load.image('bg8', 'assets/img/BG_level2/far-mountains.png'); // Fondo 4 nivel 2
        this.load.image('bg9', 'assets/img/BG_level2/mountains.png'); // Fondo 5 nivel 2
        this.load.image('bg10', 'assets/img/BG_level2/trees.png'); // Fondo 6 nivel 2

        this.load.tilemapTiledJSON('ocean_map', 'assets/maps/Ocean.json'); // Mapa nivel 1
        this.load.tilemapTiledJSON('mountains_map', 'assets/maps/Mountains_map.json'); // Mapa nivel 2
        this.load.image('ground', 'assets/img/Ground/atlas_ground.png'); // Suelo

        this.load.image('portadaFondo', 'assets/img/BG_title/dreamFlight_title.png'); // Portada
        this.load.multiatlas('lua', 'assets/img/Player/LuaSpritesheet.json', 'assets/img/Player'); // Atlas Lua
        this.load.atlas('checkpoint', 'assets/img/Checkpoint/checkpoint_spritesheet.png', 'assets/img/Checkpoint/checkpoint_spritesheet.json'); // Atlas checkpoints
        this.load.atlas('pickupAura', 'assets/img/Pickups/pickupAura_spritesheet.png', 'assets/img/Pickups/pickupAura_spritesheet.json'); // Atlas auras
        this.load.atlas('pickupWin', 'assets/img/Pickups/pickupWin_spritesheet.png', 'assets/img/Pickups/pickupWin_spritesheet.json'); // Atlas meta
        this.load.atlas('enemy', 'assets/img/Enemies/Enemies.png', 'assets/img/Enemies/Enemies.json'); // Atlas enemigos
        this.load.atlas('waves', 'assets/img/Waves/waves_spritesheet.png', 'assets/img/Waves/waves_spritesheet.json'); // Atlas olas

        //--------------------------------------------------------------------------------
        // HUD y audio
        //--------------------------------------------------------------------------------

        this.load.image('aura', 'assets/img/HUD/aura_icon.png'); // Icono áurea
        this.load.image('corazon', 'assets/img/HUD/heart_icon.png'); // Icono vida
        this.load.image('barraVuelo', 'assets/img/HUD/vueloImpulso_bar.png'); // Barra vuelo
        this.load.audio('musicaTitulo', 'assets/audio/Free Video Game Music - HeatleyBros - Crystal Cavern.mp3'); // Música título
        this.load.audio('musicaNivel1', 'assets/audio/Free Video Game Music - HeatleyBros - Ocean Palace.m4a'); // Música niveles
    }

    create() {
        var width = this.cameras.main.width; // Ancho de cámara
        var height = this.cameras.main.height; // Alto de cámara

        var entrar = () => {
            
            this.scene.start('EscenaTitulo'); // Entra al título desbloqueando audio
        };

        var boton = this.add.text(width / 2, height / 2, 'Entra en el sueño', {
            font: '28px monospace', fill: '#d7ff74', backgroundColor: '#081426', padding: { x: 20, y: 12 } // Estilo botón
        }).setOrigin(0.5).setInteractive(); // Botón interactivo

        boton.once('pointerdown', entrar); // Clic / toque
        this.input.keyboard.once('keydown-SPACE', entrar); // Barra espaciadora
        this.input.keyboard.once('keydown-ENTER', entrar); // Enter
    }
}