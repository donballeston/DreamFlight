//========================================================================================
//===================PANTALLA DEL JUEGO - NIVEL 1 (ESCENANIVEL1)=========================
//========================================================================================

// Defino la escena del Nivel 1
class EscenaNivel1 extends Phaser.Scene {
    // Registro la escena con la clave 'EscenaNivel1'
    constructor() {
        super({ key: 'EscenaNivel1' });
    }

    // Monta el mapa, cámara, Lua, entidades y colisiones
    create() {

        this.gameOverActivo = false;
        //================================================================================
        //===================PARTE 1: MAPA Y CAPA DE SUELO================================
        //================================================================================

        // Creo el mapa y la capa visual del suelo
        var map = this.make.tilemap({ key: 'ocean_map' });
        var tilesetGround = map.addTilesetImage('atlas_ground', 'ground');
        this.ground = map.createLayer('atlas_ground', tilesetGround);

        //================================================================================
        //===================PARTE 2: LÍMITES DE LA ESCENA Y DE LA CÁMARA===================
        //================================================================================

        // Tamaño del nivel en píxeles
        var anchoNivel = map.widthInPixels;
        var altoNivel = map.heightInPixels;

        // Ajusto el zoom y los límites de la cámara y del mundo físico
        this.cameras.main.setZoom(0.5);
        this.physics.world.setBounds(0, 0, anchoNivel, altoNivel);
        this.physics.world.setBoundsCollision(true, true, true, false);
        this.cameras.main.setBounds(0, 0, anchoNivel, altoNivel);

        // Creo el fondo con parallax y scroll
        this.parallax = parallaxNivel(this, anchoNivel, altoNivel);

        //================================================================================
        //===================PARTE 3: CREACIÓN DE LUA Y CONTROLES=========================
        //================================================================================

        // Busco el punto 'spawnPlayer' en la capa 'spawn' de Tiled
        var objetosSpawn = map.getObjectLayer('spawn').objects;
        var sp = objetosSpawn[0];
        for (var i = 0; i < objetosSpawn.length; i++) {
            if (objetosSpawn[i].name === 'spawnPlayer') {
                sp = objetosSpawn[i];
                break;
            }
        }

        // Creo a Lua, checkpoints y controles
        this.lua = crearPlayer(this, sp.x, sp.y);
        this.spawnCheckpoints = new SpawnCheckpoints(this, this.lua, map, 'checkpoint', {
            idle: 'checkpointIdle-',
            end: 'checkpointEnd-'
        });
        this.controles = ControlesPlayer(this);

        //================================================================================
        //===================PARTE 4: CÁMARA SIGUIENDO A LUA==============================
        //================================================================================

        // La cámara sigue a Lua
        this.cameras.main.startFollow(this.lua, true, 1, 1);

        //================================================================================
        //==============PARTE 5: COLISIONES EXACTAS DEL SUELO DESDE TILED=================
        //================================================================================

        // Creo las zonas de colisión del suelo desde Tiled
        var hitboxesTiled = this.physics.add.staticGroup();
        var tileData = tilesetGround.tileData;
        var escenaActual = this;

        this.ground.forEachTile(function (tile) {
            if (tile.index <= 0) {
                return;
            }

            var localTileId = tile.index - tilesetGround.firstgid;
            var datosTile = tileData[localTileId];
            var objetos = [];
            if (datosTile && datosTile.objectgroup && datosTile.objectgroup.objects) {
                objetos = datosTile.objectgroup.objects;
            }

            for (var j = 0; j < objetos.length; j++) {
                var obj = objetos[j];
                var posX = tile.pixelX + obj.x + obj.width / 2;
                var posY = tile.pixelY + obj.y + obj.height / 2;

                var zonaColision = escenaActual.add.zone(posX, posY, obj.width, obj.height);
                escenaActual.physics.add.existing(zonaColision, true);
                hitboxesTiled.add(zonaColision);
            }

            // Desactivo la colisión cuadrada completa del tile
            tile.setCollision(false, false, false, false);
        });

        // Colisión entre Lua y el suelo
        this.physics.add.collider(this.lua, hitboxesTiled);

        //================================================================================
        //===================PARTE 6: HUD (IMPULSO, ÁUREAS Y VIDAS)=======================
        //================================================================================

        // Barra de impulso arriba, puntos en medio y 5 corazones abajo
        this.impulso = new VueloImpulso(this, this.lua, 2000, 1500, 20, 20);
        this.hud = new HUD(this, 0, 20, 20, 5);

        // Gestor de vidas conectado al HUD
        this.gestorVidas = new GestorVidas(
            this,
            this.lua,
            this.spawnCheckpoints,
            5,
            this.hud
        );

        //================================================================================
        //===================PARTE 7: ÁUREAS (PICKUPS) Y VICTORIA=========================
        //================================================================================

        // Animación de las áureas (frames 0 a 11) usando el atlas 'pickupAura'
        if (!this.anims.exists('pickupAura')) {
            this.anims.create({
                key: 'pickupAura',
                frames: this.anims.generateFrameNames('pickupAura', {
                    prefix: 'pickup_aura',
                    suffix: '.png',
                    start: 0,
                    end: 11
                }),
                frameRate: 10,
                repeat: -1
            });
        }

        // Animación de la meta final (frames 0 a 11) usando el atlas 'pickupWin'
        if (!this.anims.exists('pickupWin')) {
            this.anims.create({
                key: 'pickupWin',
                frames: this.anims.generateFrameNames('pickupWin', {
                    prefix: 'pickup_win',
                    suffix: '.png',
                    start: 0,
                    end: 11
                }),
                frameRate: 10,
                repeat: -1
            });
        }

        // Creo la meta desde la capa "pickupWin" (no sale ni se activa hasta coger todas las áureas)
        this.victoria = new Victoria(this, this.lua, map, 'pickupWin', 'win', function (props) {
            console.log('¡Victoria! Pasa al siguiente sueño', props);
        });

        // Creo los pickups desde la capa "pickupAura" y les paso el HUD y la victoria
        this.pickups = new Pickups(
            this,
            this.lua,
            map,
            'pickupAura',
            'pickupAura',
            this.impulso,
            this.hud,
            this.victoria
        );

        //================================================================================
        //===================PARTE 8: ENEMIGOS DESDE TILED=================================
        //================================================================================

        // Creo la animación y los enemigos desde Tiled
        if (!this.anims.exists('enemy_anim')) {
            this.anims.create({
                key: 'enemy_anim',
                frames: this.anims.generateFrameNames('enemy', {
                    prefix: 'Enemies-',
                    suffix: '.png',
                    start: 0,
                    end: 8
                }),
                frameRate: 10,
                repeat: -1
            });
        }
        this.enemies = new Enemies(
            this,
            this.lua,
            map,
            'enemies',
            'enemy_anim',
            this.gestorVidas
        );

        //================================================================================
        //===================PARTE 9: MÚSICA=======================
        //================================================================================

        // Creo y reproduzco la música del nivel 1
        var musicaNivel1 = this.sound.add('musicaNivel1', { loop: true, volume: 0.2 });
        musicaNivel1.play();
        this.musicaNivel1 = musicaNivel1;

        var escena = this;
        var destruyendoNivel1 = false;

        // Detiene y destruye la música cuando se apaga/sale de EscenaNivel1
        var limpiarNivel1 = function () {
            if (destruyendoNivel1) {
                return;
            }
            destruyendoNivel1 = true;

            if (escena.musicaNivel1) {
                escena.musicaNivel1.stop();
                escena.musicaNivel1.destroy();
                escena.musicaNivel1 = null;
            }
        };

        this.events.once('shutdown', limpiarNivel1);

        //================================================================================
        //===================PARTE 10: OLAS DECORATIVAS DESDE TILED=======================
        //================================================================================

        this.olas = new Olas(this, map);
    }

    // Actualiza fondo, vuelo, jugador, caída al vacío y enemigos en cada fotograma
    update(time, delta) {
        //================================================================================
        //===================PARTE 1: FONDO PARALLAX======================================
        //================================================================================

        // Actualizo parallax y scroll
        this.parallax.actualizar();

        //================================================================================
        //===================PARTE 2: HUD (IMPULSO Y JUGADOR)=============================
        //================================================================================

        // Actualizo barra de vuelo y movimiento de Lua
        this.impulso.update(delta);
        actualizarPlayer(this.lua, this.controles, this.impulso);

        //================================================================================
        //===================PARTE 3: LÍMITES Y ENEMIGOS==================================
        //================================================================================

        // Si Lua cae por debajo del límite inferior, cuenta como una muerte
        if (this.lua.body.top > this.physics.world.bounds.bottom) {
            this.gestorVidas.recibirMuerte(this.lua);
        }

        // Actualizo patrulla de enemigos
        this.enemies.actualizar();
    }
}