//========================================================================================
//===================PANTALLA DE CARGA (ESCENACARGA)======================================
//========================================================================================
class EscenaCarga extends Phaser.Scene { // Declara la clase "EscenaCarga" heredando de "Phaser.Scene"
    constructor() { // Se ejecuta cuando se crea la instancia de la escena
        super({ key: 'EscenaCarga' }); // Registra la clave 'EscenaCarga' en el gestor de escenas
    }

    preload() { // Carga todos los sprites, mapas y recursos necesarios del videojuego
       
        // Carga las imágenes del Background del nivel1
        this.load.image('bg1', 'assets/img/BG/bg1.png');
        this.load.image('bg2', 'assets/img/BG/bg2.png');
        this.load.image('bg3', 'assets/img/BG/bg3.png');
        this.load.image('bg4', 'assets/img/BG/bg4.png');

        // Carga el MAPA creado en Tiled
        this.load.tilemapTiledJSON( // Carga un mapa exportado desde Tiled en formato JSON
            'ocean_map', // Clave interna del tilemap
            'assets/maps/Ocean.json' // Ruta del archivo JSON del mapa
        );

        this.load.image( // Carga una imagen simple como textura del SUELO
            'ground', // Clave interna de la imagen del tileset del suelo
            'assets/img/Ground/atlas_ground.png' // Ruta de la imagen del tileset del suelo
        );

        this.load.multiatlas( // Carga el multiatlas principal del personaje LUA
            'lua', // Clave de textura 'lua' usada por crearPlayer() y las animaciones
            'assets/img/Player/LuaSpritesheet.json', // Ruta del JSON con los fotogramas de Lua
            'assets/img/Player' // Carpeta base donde se encuentran el JSON y las imágenes del spritesheet
        );

        this.load.atlas( // Carga el atlas de CHECKPOINT combinando imagen PNG y datos JSON
            'checkpoint', // Clave interna de textura para los checkpoints
            'assets/img/Checkpoint/checkpoint_spritesheet.png', // Ruta de la imagen PNG de checkpoints
            'assets/img/Checkpoint/checkpoint_spritesheet.json'
        );

        this.load.atlas(
            'pickup',
            'assets/img/Pickups/atlas_pickups.png',
            'assets/img/Pickups/atlas_pickups.json'
        );

        this.load.atlas(
            'enemy',
            'assets/img/Enemies/Enemies.png',
            'assets/img/Enemies/Enemies.json'
        );
        
        this.load.atlas(
            'waves', //
            'assets/img/Waves/waves_spritesheet.png',
            'assets/img/Waves/waves_spritesheet.json'
        );
      
      
        this.load.image(
            'barraVuelo',
            'assets/img/vueloImpulso_bar.png');

    }

    create() { // Se ejecuta cuando termina "preload"
        this.scene.start('EscenaTitulo'); // Salta a la pantalla de título
    }
}