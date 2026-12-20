//========================================================================================
//===================PANTALLA DEL JUEGO - NIVEL 1 (ESCENANIVEL1)=========================
//========================================================================================

class EscenaNivel1 extends Phaser.Scene {
    constructor() {
        super({ key: 'EscenaNivel1' });
    }

    create() {
        this.gameOverActivo = false;

        // PARTE 1: MAPA Y CAPA DE SUELO
        var map = this.make.tilemap({ key: 'ocean_map' });
        var tilesetGround = map.addTilesetImage('atlas_ground', 'ground');
        this.ground = map.createLayer('atlas_ground', tilesetGround);

        // PARTE 2: LÍMITES DE LA ESCENA Y DE LA CÁMARA
        var anchoNivel = map.widthInPixels;
        var altoNivel = map.heightInPixels;

        this.cameras.main.setZoom(0.5);
        this.physics.world.setBounds(0, 0, anchoNivel, altoNivel);
        this.physics.world.setBoundsCollision(true, true, true, false);
        this.cameras.main.setBounds(0, 0, anchoNivel, altoNivel);

        this.parallax = parallaxNivel(this, anchoNivel, altoNivel);

        // PARTE 3: CREACIÓN DE LUA Y CONTROLES
        var objetosSpawn = map.getObjectLayer('spawn').objects;
        var sp = objetosSpawn[0];
        for (var i = 0; i < objetosSpawn.length; i++) {
            if (objetosSpawn[i].name === 'spawnPlayer') {
                sp = objetosSpawn[i];
                break;
            }
        }

        this.lua = crearPlayer(this, sp.x, sp.y);
        this.spawnCheckpoints = new SpawnCheckpoints(this, this.lua, map, 'checkpoint', {
            idle: 'checkpointIdle-',
            end: 'checkpointEnd-'
        });
        this.controles = ControlesPlayer(this);
        this.velocidadLuaX = 500;

        // PARTE 4: CÁMARA SIGUIENDO A LUA

        this.cameras.main.startFollow(this.lua, true, 0.05, 0.05); // Seguimiento directo de la cámara a Lua

        // Sincroniza el parallax justo antes de dibujar cada cámara
        var escena = this;
        var renderer = this.game.renderer;

        var actualizarParallaxRender = function (sceneRender, cameraRender) {

            // Comprueba que pertenece a esta escena y a su cámara principal
            if (sceneRender === escena && cameraRender === escena.cameras.main) {

                escena.parallax.actualizar(); // Actualiza las capas antes de dibujar el escenario
            }
        };

        // PARTE 5: COLISIONES EXACTAS DEL SUELO DESDE TILED
        var hitboxesTiled = this.physics.add.staticGroup();
        var tileData = tilesetGround.tileData;
        var escena = this;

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

                var zonaColision = escena.add.zone(posX, posY, obj.width, obj.height);
                escena.physics.add.existing(zonaColision, true);
                hitboxesTiled.add(zonaColision);
            }

            tile.setCollision(false, false, false, false);
        });

        this.physics.add.collider(this.lua, hitboxesTiled);

        // PARTE 6: HUD (IMPULSO, ÁUREAS Y VIDAS)
        this.impulso = new VueloImpulso(this, this.lua, 2000, 1500, 20, 20);
        this.hud = new HUD(this, 0, 20, 20, 5);
        this.gestorVidas = new GestorVidas(
            this,
            this.lua,
            this.spawnCheckpoints,
            5,
            this.hud
        );


        //----------------------------------------------------------------------------------------
        // Parte 7 (meta siempre activa hacia Nivel 2)
        //----------------------------------------------------------------------------------------

        this.victoria = new Victoria(this, this.lua, map, 'pickupWin', 'win', () => this.scene.start('EscenaNivel2')); // Pasa al nivel 2 al tocar la meta
        this.pickups = new Pickups(this, this.lua, map, 'pickupAura', 'pickupAura', this.impulso, this.hud); // Pickups independientes del desbloqueo de la meta
        
        // PARTE 8: ENEMIGOS DESDE TILED

        this.enemies = new Enemies(
            this,
            this.lua,
            map,
            'enemies',
            'enemy_anim',
            this.gestorVidas
        );

        // PARTE 9: MÚSICA
        var musicaNivel1 = this.sound.get('musicaNivel1');
        if (!musicaNivel1) {
            musicaNivel1 = this.sound.add('musicaNivel1', { loop: true, volume: 0.2 });
            musicaNivel1.play();
        }
        this.musicaNivel1 = musicaNivel1;


        // PARTE 10: OLAS DECORATIVAS DESDE TILED
        this.olas = new Olas(this, map);
    }

    update(time, delta) {
        this.parallax.actualizar();
        this.impulso.update(delta);
        actualizarPlayer(this.lua, this.controles, this.impulso, this.velocidadLuaX);

        if (this.lua.body.top > this.physics.world.bounds.bottom) {
            this.gestorVidas.recibirMuerte(this.lua);
        }

        this.enemies.actualizar();
    }
}