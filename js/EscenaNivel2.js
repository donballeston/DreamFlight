//========================================================================================
//=================== PANTALLA DEL JUEGO - NIVEL 2 (ESCENANIVEL2) =======================
//========================================================================================

class EscenaNivel2 extends Phaser.Scene {

    //------------------------------------------------------------------------------------
    // Identificador de escena
    //------------------------------------------------------------------------------------

    constructor() {
        super({ key: 'EscenaNivel2' }); // Clave para cambiar a esta escena
    }

    //------------------------------------------------------------------------------------
    // Create: monta mapa, entidades, colisiones y música
    //------------------------------------------------------------------------------------

    create() {
        this.gameOverActivo = false; // Evita abrir GameOver o cerrar el nivel dos veces

        var mapaInfo = this.crearEscenario(); // Mapa, límites y fondo parallax del nivel 2
        this.crearJugadorYCamara(mapaInfo.map, mapaInfo.ancho, mapaInfo.alto); // Lúa, checkpoints y cámara
        this.crearColisionesTiled(mapaInfo.map, mapaInfo.tilesetGround); // Hitboxes físicas desde tiles
        this.crearEntidadesYHud(mapaInfo.map); // Impulso, HUD, vidas, victoria, pickups y enemigos
        this.iniciarMusica(); // Reutiliza o arranca la música de fondo
    }

    //------------------------------------------------------------------------------------
    // 1. Mapa, límites y parallax
    //------------------------------------------------------------------------------------

    crearEscenario() {
        var map = this.make.tilemap({ key: 'mountains_map' }); // Carga el tilemap del nivel 2
        var tilesetGround = map.addTilesetImage('atlas_ground', 'ground'); // Vincula el tileset de suelo
        this.ground = map.createLayer('atlas_ground', tilesetGround); // Crea la capa visual de suelo

        var ancho = map.widthInPixels; // Ancho total del nivel en píxeles
        var alto = map.heightInPixels; // Alto total del nivel en píxeles

        this.physics.world.setBounds(0, 0, ancho, alto).setBoundsCollision(true, true, true, false); // Deja abierta la caída inferior
        this.parallax = parallaxNivel2(this, ancho, alto); // Crea las capas de fondo del nivel 2

        return { map: map, tilesetGround: tilesetGround, ancho: ancho, alto: alto }; // Devuelve datos para el resto del nivel
    }

    //------------------------------------------------------------------------------------
    // 2. Jugador, checkpoints y cámara
    //------------------------------------------------------------------------------------

    crearJugadorYCamara(map, ancho, alto) {
        var objetosSpawn = map.getObjectLayer('spawn').objects; // Lee los puntos de aparición en Tiled
        var sp = objetosSpawn.find(function (o) { return o.name === 'spawnPlayer'; }) || objetosSpawn[0]; // Busca el spawn de Lúa

        this.lua = crearPlayer(this, sp.x, sp.y); // Crea a Lúa en su posición inicial
        this.spawnCheckpoints = new SpawnCheckpoints(this, this.lua, map, 'checkpoint', { idle: 'checkpointIdle-', end: 'checkpointEnd-' }); // Carga checkpoints
        this.controles = ControlesPlayer(this); // Configura teclado y controles táctiles
        this.velocidadLuaX = 500; // Velocidad horizontal base de Lúa

        this.cameras.main
            .setZoom(0.5) // Aleja la cámara para ver más entorno
            .setBounds(0, 0, ancho, alto) // Limita el encuadre al tamaño del mapa
            .startFollow(this.lua, false, 0.02, 0.02); // Sigue a Lúa con suavizado
    }

    //------------------------------------------------------------------------------------
    // 3. Colisiones desde objetos de Tiled
    //------------------------------------------------------------------------------------

    crearColisionesTiled(map, tilesetGround) {
        var escena = this; // Referencia de escena para el recorrido de tiles
        var hitboxesTiled = this.physics.add.staticGroup(); // Grupo estático para las zonas sólidas
        var tileData = tilesetGround.tileData; // Metadatos de cada tile del tileset

        this.ground.forEachTile(function (tile) { // Revisa todos los tiles del suelo
            if (tile.index <= 0) return; // Ignora celdas vacías

            var objetos = tileData[tile.index - tilesetGround.firstgid]?.objectgroup?.objects || []; // Hitboxes definidas en el tile
            for (var j = 0; j < objetos.length; j++) { // Crea una zona física por cada rectángulo
                var obj = objetos[j]; // Rectángulo de colisión actual
                var zona = escena.add.zone(tile.pixelX + obj.x + obj.width / 2, tile.pixelY + obj.y + obj.height / 2, obj.width, obj.height); // Centro y tamaño de la zona
                escena.physics.add.existing(zona, true); // Convierte la zona en cuerpo estático
                hitboxesTiled.add(zona); // Añade la zona al grupo de colisiones
            }

            tile.setCollision(false, false, false, false); // Desactiva colisión por tile para usar solo las zonas
        });

        this.physics.add.collider(this.lua, hitboxesTiled); // Colisión sólida entre Lúa y el suelo
    }

    //------------------------------------------------------------------------------------
    // 4. HUD, sistemas, victoria y entidades del nivel
    //------------------------------------------------------------------------------------

    crearEntidadesYHud(map) {
        var escena = this; // Referencia de escena para el callback de victoria

        this.impulso = new VueloImpulso(this, this.lua, 2000, 1500, 20, 20); // Sistema de impulso/vuelo
        this.hud = new HUD(this, 0, 20, 20, 5); // Interfaz de aura, vidas y barra
        this.gestorVidas = new GestorVidas(this, this.lua, this.spawnCheckpoints, 5, this.hud); // Controla vidas y respawn

        this.victoria = new Victoria(this, this.lua, map, 'pickupWin', 'win', function () { // Meta final del nivel 2
            escena.abrirGameOverVictoria(); // Bloquea al jugador y abre GameOver
        });

        this.pickups = new Pickups(this, this.lua, map, 'pickupAura', 'pickupAura', this.impulso, this.hud); // Auras coleccionables
        this.enemies = new Enemies(this, this.lua, map, 'enemies', 'enemy_anim', this.gestorVidas); // Medusas enemigas
    }

    abrirGameOverVictoria() {
        if (this.gameOverActivo) return; // Evita ejecutar el cierre más de una vez
        this.gameOverActivo = true; // Marca que ya se está cerrando el nivel

        if (this.lua?.body) { // Si Lúa tiene cuerpo físico activo
            this.lua.setVelocity(0, 0); // Detiene cualquier movimiento residual
            this.lua.body.enable = false; // Desactiva físicas durante la transición
        }

        this.scene.pause(this.scene.key); // Pausa EscenaNivel2
        this.scene.launch('GameOver', { escenaNivel: this.scene.key, musica: this.musicaNivel1 }); // Abre GameOver encima
    }

    //------------------------------------------------------------------------------------
    // 5. Música persistente
    //------------------------------------------------------------------------------------

    iniciarMusica() {
        var musicaNivel1 = this.sound.get('musicaNivel1'); // Busca si ya existe la pista en el gestor de audio
        if (!musicaNivel1) { // Si no está creada todavía, la inicializa
            musicaNivel1 = this.sound.add('musicaNivel1', { loop: true, volume: 0.4 }); // Pista en bucle a volumen moderado
            musicaNivel1.play(); // Empieza a sonar
        }
        this.musicaNivel1 = musicaNivel1; // Guarda la referencia para pasarla a GameOver
    }

    //------------------------------------------------------------------------------------
    // Update: bucle por fotograma
    //------------------------------------------------------------------------------------

    update(time, delta) {
        this.parallax.actualizar(); // Desplaza el fondo según la cámara
        this.impulso.update(delta); // Recarga o consume energía de impulso
        actualizarPlayer(this.lua, this.controles, this.impulso, this.velocidadLuaX); // Aplica movimiento a Lúa

        if (this.lua.body.top > this.physics.world.bounds.bottom) { // Si Lúa cae fuera del límite inferior
            this.gestorVidas.recibirMuerte(this.lua); // Dispara muerte o respawn
        }

        this.enemies.actualizar(); // Mueve y hace rebotar las medusas
    }
}