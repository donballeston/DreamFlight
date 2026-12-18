//========================================================================================
//===================PANTALLA DE CARGA (ESCENACARGA)======================================
//========================================================================================
class EscenaCarga extends Phaser.Scene { // Creo la escena de carga heredando de Phaser.Scene
    constructor() { // Se ejecuta al crear la escena
        super({ key: 'EscenaCarga' }); // Le pongo el nombre 'EscenaCarga' a esta escena
    }

    preload() { // Aquí se prepara la pantalla de carga y se cargan los archivos del juego

        //================================================================================
        //===================DISEÑO DE LA ESCENA (BARRA Y TEXTOS)=========================
        //================================================================================

        // Saco el ancho y el alto de la pantalla para centrar las cosas bien
        const width = this.cameras.main.width; // Ancho de la cámara (960)
        const height = this.cameras.main.height; // Alto de la cámara (540)

        // Dibujo el marco de fuera de la barra de carga
        const progressBox = this.add.graphics(); // Sirve para dibujar figuras en pantalla
        progressBox.fillStyle(0x222222, 0.8); // Color gris oscuro y un poco transparente
        progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50); // Rectángulo centrado

        // Creo el objeto que irá pintando el relleno de la barra según avanza
        const progressBar = this.add.graphics(); // Objeto gráfico para la barra que crece

        // Pongo el texto de "Loading..." encima de la barra
        const loadingText = this.make.text({ // Crea el texto en la escena
            x: width / 2, // Centrado a lo ancho
            y: height / 2 - 50, // Un poco por encima de la barra
            text: 'Loading...', // Qué pone el texto
            style: { font: '20px monospace', fill: '#ffffff' } // Tipo de letra y color blanco
        }).setOrigin(0.5, 0.5); // Centra el punto de apoyo del texto en su centro

        // Pongo el porcentaje dentro de la barra
        const percentText = this.make.text({ // Crea el texto del porcentaje
            x: width / 2, // Centrado a lo ancho
            y: height / 2, // Centrado a lo alto, justo en la barra
            text: '0%', // Empieza en 0%
            style: { font: '18px monospace', fill: '#ffffff' } // Tipo de letra y color blanco
        }).setOrigin(0.5, 0.5); // Centra el texto en su propio centro

        // Pongo un texto debajo para ir enseñando qué archivo se está cargando
        const assetText = this.make.text({ // Crea el texto del archivo actual
            x: width / 2, // Centrado a lo ancho
            y: height / 2 + 50, // Debajo de la barra
            text: '', // Al principio no muestra ningún archivo
            style: { font: '18px monospace', fill: '#ffffff' } // Tipo de letra y color blanco
        }).setOrigin(0.5, 0.5); // Centra el texto en su propio centro


        //================================================================================
        //===================FUNCIONALIDAD DE LA ESCENA (EVENTOS DE CARGA)================
        //================================================================================

        // Cada vez que avanza la carga (value va de 0 a 1), actualizo porcentaje y barra
        this.load.on('progress', (value) => { // Salta mientras se van cargando cosas
            percentText.setText(parseInt(value * 100) + '%'); // Paso de 0..1 a porcentaje entero
            progressBar.clear(); // Borro lo pintado antes para no amontonarlo
            progressBar.fillStyle(0xffffff, 1); // Color blanco sólido
            progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30); // Alargo la barra según el avance
        });

        // Cada vez que termina de cargarse un archivo, enseño su ruta abajo
        this.load.on('fileprogress', (file) => { // Salta por cada archivo
            assetText.setText(file.src); // Escribe la ruta del archivo actual
        });

        // Cuando ya se ha cargado todo, borro la barra y los textos para limpiar la pantalla
        this.load.on('complete', () => { // Salta al acabar toda la carga
            progressBar.destroy(); // Borra la barra de progreso
            progressBox.destroy(); // Borra el marco
            loadingText.destroy(); // Borra el texto de "Loading..."
            percentText.destroy(); // Borra el porcentaje
            assetText.destroy(); // Borra el texto del archivo
        });

        //================================================================================
        //===================CARGA REAL DE RECURSOS=======================================
        //================================================================================
        // Imágenes del fondo del nivel 1
        this.load.image('bg1', 'assets/img/BG/bg1.png'); // Fondo 1
        this.load.image('bg2', 'assets/img/BG/bg2.png'); // Fondo 2
        this.load.image('bg3', 'assets/img/BG/bg3.png'); // Fondo 3
        this.load.image('bg4', 'assets/img/BG/bg4.png'); // Fondo 4

        // Mapa hecho en Tiled y la imagen del suelo
        this.load.tilemapTiledJSON('ocean_map', 'assets/maps/Ocean.json'); // Mapa en JSON
        this.load.image('ground', 'assets/img/Ground/atlas_ground.png'); // Imagen del suelo

        // Hojas de sprites/atlas del personaje, checkpoints, pickups, enemigos y olas
        this.load.multiatlas('lua', 'assets/img/Player/LuaSpritesheet.json', 'assets/img/Player'); // Sprites de Lua
        this.load.atlas('checkpoint', 'assets/img/Checkpoint/checkpoint_spritesheet.png', 'assets/img/Checkpoint/checkpoint_spritesheet.json'); // Sprites de checkpoints
        this.load.atlas('pickupAura', 'assets/img/Pickups/pickupAura_spritesheet.png', 'assets/img/Pickups/pickupAura_spritesheet.json'); // Sprites de pickups
        this.load.atlas('pickupWin', 'assets/img/Pickups/pickupWin_spritesheet.png', 'assets/img/Pickups/pickupWin_spritesheet.json'); // Sprites de pickups
        this.load.atlas('enemy', 'assets/img/Enemies/Enemies.png', 'assets/img/Enemies/Enemies.json'); // Sprites de enemigos
        this.load.atlas('waves', 'assets/img/Waves/waves_spritesheet.png', 'assets/img/Waves/waves_spritesheet.json'); // Sprites de olas
        this.load.image('aura', 'assets/img/HUD/aura_icon.png')
        this.load.image('corazon', 'assets/img/HUD/heart_icon.png')
        // Imagen de la barra de impulso de vuelo
        this.load.image('barraVuelo', 'assets/img/HUD/vueloImpulso_bar.png'); // Imagen de la barra de vuelo
    }

    create() { // Se ejecuta justo cuando acaba preload()
        var escena = this;
        document.fonts.load('20px "Press Start 2P"').then(function () {
            escena.scene.start('EscenaTitulo');
        }, function () {
            escena.scene.start('EscenaTitulo');
        });
    }
}