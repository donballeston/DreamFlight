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
            var objetos = (datosTile && datosTile.objectgroup) ? datosTile.objectgroup.objects : [];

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
        //===================PARTE 6: HUD (IMPULSO Y ÁUREAS)==============================
        //================================================================================

        // Creo la barra de impulso y el HUD de áureas
        this.impulso = new VueloImpulso(this, this.lua, 1000, 1500, 20, 20);
        this.hud = new HUD(this, 0, 20, 68);

        //================================================================================
        //===================PARTE 7: ÁUREAS (PICKUPS) DESDE TILED========================
        //================================================================================

        // Creo la animación y los pickups desde Tiled
        this.anims.create({
            key: 'pickup_anim',
            frames: this.anims.generateFrameNames('pickup', {
                prefix: 'atlas_pickups-',
                suffix: '.png',
                start: 0,
                end: 11
            }),
            frameRate: 10,
            repeat: -1
        });
        this.pickups = new Pickups(this, this.lua, map, 'pickups', 'pickup_anim', this.impulso, this.hud);

        //================================================================================
        //===================PARTE 8: ENEMIGOS DESDE TILED=================================
        //================================================================================

        // Creo la animación y los enemigos desde Tiled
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
        this.enemies = new Enemies(this, this.lua, map, 'enemies', 'enemy_anim', this.spawnCheckpoints);

        //================================================================================
        //===================PARTE 9: PUNTO DE VICTORIA DESDE TILED=======================
        //================================================================================

        // Creo la zona de victoria desde Tiled
        this.victoria = new Victoria(this, this.lua, map, 'win', 'win', function (props) {
            console.log('¡Victoria! Pasa al siguiente sueño', props);
        });

        //================================================================================
        //===================PARTE 10: OLAS DECORATIVAS DESDE TILED=======================
        //================================================================================

        // Creo las olas desde Tiled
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

        // Si Lua cae por debajo del límite inferior, reaparece
        if (this.lua.body.top > this.physics.world.bounds.bottom) {
            this.spawnCheckpoints.respawn(this.lua);
        }

        // Actualizo patrulla de enemigos
        this.enemies.actualizar();
    }
}