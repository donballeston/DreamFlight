//========================================================================================
//=================== PANTALLA DEL JUEGO - NIVEL 2 (ESCENANIVEL2) =======================
//========================================================================================

class EscenaNivel2 extends Phaser.Scene {

    constructor() {
        super({ key: 'EscenaNivel2' }); // Clave de escena
    }

    create() {
        var escena = this; // Referencia de escena
        this.gameOverActivo = false; // Flag de cierre

        //--------------------------------------------------------------------------------
        // Mapa, límites y parallax
        //--------------------------------------------------------------------------------

        var map = this.make.tilemap({ key: 'mountains_map' }); // Tilemap nivel 1
        var tilesetGround = map.addTilesetImage('atlas_ground', 'ground'); // Tileset suelo
        this.ground = map.createLayer('atlas_ground', tilesetGround); // Capa suelo

        var anchoNivel = map.widthInPixels; // Ancho mapa
        var altoNivel = map.heightInPixels; // Alto mapa

        this.physics.world.setBounds(0, 0, anchoNivel, altoNivel).setBoundsCollision(true, true, true, false); // Límites físicos
        this.parallax = parallaxNivel2(this, anchoNivel, altoNivel); // Fondo parallax

        //--------------------------------------------------------------------------------
        // Jugador, checkpoints y cámara
        //--------------------------------------------------------------------------------

        var objetosSpawn = map.getObjectLayer('spawn').objects; // Objetos spawn
        var sp = objetosSpawn.find((o) => o.name === 'spawnPlayer') || objetosSpawn[0]; // Spawn de Lua

        this.lua = crearPlayer(this, sp.x, sp.y); // Crea Lua
        this.spawnCheckpoints = new SpawnCheckpoints(this, this.lua, map, 'checkpoint', { idle: 'checkpointIdle-', end: 'checkpointEnd-' }); // Checkpoints
        this.controles = ControlesPlayer(this); // Controles
        this.velocidadLuaX = 500; // Velocidad horizontal

        this.cameras.main
        .setZoom(0.5)
        .setBounds(0, 0, anchoNivel, altoNivel)
        .startFollow(this.lua, false, 0.02, 0.02); // Seguimiento cámara; // Limpia render

        //--------------------------------------------------------------------------------
        // Colisiones de Tiled
        //--------------------------------------------------------------------------------

        var hitboxesTiled = this.physics.add.staticGroup(); // Grupo colisiones
        var tileData = tilesetGround.tileData; // Datos tiles

        this.ground.forEachTile((tile) => {
            if (tile.index <= 0) return; // Ignora vacíos
            var objetos = tileData[tile.index - tilesetGround.firstgid]?.objectgroup?.objects || []; // Hitboxes tile
            for (var j = 0; j < objetos.length; j++) {
                var obj = objetos[j]; // Zona actual
                var zona = escena.add.zone(tile.pixelX + obj.x + obj.width / 2, tile.pixelY + obj.y + obj.height / 2, obj.width, obj.height); // Zona física
                escena.physics.add.existing(zona, true); // Estática
                hitboxesTiled.add(zona); // Añade al grupo
            }
            tile.setCollision(false, false, false, false); // Usa solo zonas
        });

        this.physics.add.collider(this.lua, hitboxesTiled); // Colisión Lua-suelo

        //--------------------------------------------------------------------------------
        // HUD, pickups, meta a GameOver y enemigos
        //--------------------------------------------------------------------------------

        this.impulso = new VueloImpulso(this, this.lua, 2000, 1500, 20, 20); // Impulso
        this.hud = new HUD(this, 0, 20, 20, 5); // HUD
        this.gestorVidas = new GestorVidas(this, this.lua, this.spawnCheckpoints, 5, this.hud); // Vidas

        this.victoria = new Victoria(this, this.lua, map, 'pickupWin', 'win', () => {
            if (escena.gameOverActivo) return; // Evita duplicados
            escena.gameOverActivo = true; // Marca cierre
            if (escena.lua?.body) { escena.lua.setVelocity(0, 0); escena.lua.body.enable = false; } // Bloquea Lua
            escena.scene.pause(escena.scene.key); // Pausa nivel 2
            escena.scene.launch('GameOver', { escenaNivel: escena.scene.key, musica: escena.musicaNivel1 }); // Abre GameOver
        });
        this.pickups = new Pickups(this, this.lua, map, 'pickupAura', 'pickupAura', this.impulso, this.hud); // Pickups
        this.enemies = new Enemies(this, this.lua, map, 'enemies', 'enemy_anim', this.gestorVidas); // Enemigos

        //--------------------------------------------------------------------------------
        // Música persistente
        //--------------------------------------------------------------------------------

        var musicaNivel1 = this.sound.get('musicaNivel1'); // Reutiliza música
        if (!musicaNivel1) {
            musicaNivel1 = this.sound.add('musicaNivel1', { loop: true, volume: 0.4 }); // Crea pista
            musicaNivel1.play(); // Inicia reproducción
        }
        this.musicaNivel1 = musicaNivel1; // Referencia común
    }

    update(time, delta) {
        this.parallax.actualizar(); // Actualiza fondo
        this.impulso.update(delta); // Actualiza vuelo
        actualizarPlayer(this.lua, this.controles, this.impulso, this.velocidadLuaX); // Mueve Lua
        if (this.lua.body.top > this.physics.world.bounds.bottom) this.gestorVidas.recibirMuerte(this.lua); // Caída al vacío
        this.enemies.actualizar(); // Mueve enemigos
    }
}