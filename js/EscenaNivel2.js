
//========================================================================================
//===================PANTALLA DEL JUEGO - NIVEL 2 (ESCENANIVEL2)=========================
//========================================================================================

class EscenaNivel2 extends Phaser.Scene {

    //------------------------------------------------------------------------------------
    // Constructor y registro de escena
    //------------------------------------------------------------------------------------

    constructor() {
        super({ key: 'EscenaNivel2' }); // Identificador único de la escena
    }

    //------------------------------------------------------------------------------------
    // Creación de mapa, cámara, jugador, HUD y audio
    //------------------------------------------------------------------------------------

    create() {

        this.gameOverActivo = false; // Evita disparar condiciones de fin de partida más de una vez

        //--------------------------------------------------------------------------------
        // PARTE 1: MAPA, SUELO Y FONDO PARALLAX
        //--------------------------------------------------------------------------------

        var map = this.make.tilemap({ key: 'mountains_map' }); // Carga el tilemap JSON del nivel 2
        var tilesetGround = map.addTilesetImage('atlas_ground', 'ground'); // Vincula el tileset del suelo

        this.ground = map.createLayer('atlas_ground', tilesetGround); // Crea la capa visual del suelo

        this.anchoNivel = map.widthInPixels; // Ancho total del mapa en píxeles
        this.altoNivel = map.heightInPixels; // Alto total del mapa en píxeles

        this.parallax = parallaxNivel2(this, this.anchoNivel, this.altoNivel, map); // Inicializa las 6 capas de fondo

        //--------------------------------------------------------------------------------
        // PARTE 2: LÍMITES DE LA ESCENA Y DE LA CÁMARA
        //--------------------------------------------------------------------------------

        this.cameras.main.setZoom(0.5); // Aleja la cámara para mostrar más entorno del nivel

        this.physics.world.setBounds(0, 0, this.anchoNivel, this.altoNivel); // Límites físicos del mundo
        this.physics.world.setBoundsCollision(true, true, true, false); // Cierra lados y techo; deja abierta la caída inferior

        this.cameras.main.setBounds(0, 0, this.anchoNivel, this.altoNivel); // Restringe la cámara al tamaño del mapa

        //--------------------------------------------------------------------------------
        // PARTE 3: CREACIÓN DE LUA Y CONTROLES
        //--------------------------------------------------------------------------------

        var objetosSpawn = map.getObjectLayer('spawn').objects; // Objetos de aparición definidos en Tiled
        var sp = objetosSpawn[0]; // Punto de spawn por defecto

        for (var i = 0; i < objetosSpawn.length; i++) {

            if (objetosSpawn[i].name === 'spawnPlayer') { // Busca el marcador específico del jugador
                sp = objetosSpawn[i];
                break;
            }
        }

        this.lua = crearPlayer(this, sp.x, sp.y); // Crea el sprite físico y animaciones de Lua

        this.spawnCheckpoints = new SpawnCheckpoints(this, this.lua, map, 'checkpoint', {
            idle: 'checkpointIdle-', // Animación de checkpoint activo
            end: 'checkpointEnd-' // Animación de checkpoint activado
        });

        this.controles = ControlesPlayer(this); // Registra teclado (A, D, Espacio)
        this.velocidadLuaX = 750; // Velocidad horizontal máxima de Lua en este nivel

        //--------------------------------------------------------------------------------
        // PARTE 4: CÁMARA SIGUIENDO A LUA
        //--------------------------------------------------------------------------------

        this.cameras.main.startFollow(this.lua, true, 1, 1); // Seguimiento directo de la cámara a Lua

        // Sincroniza el parallax justo antes de dibujar cada cámara
        var escena = this;
        var renderer = this.game.renderer;

        var actualizarParallaxRender = function (sceneRender, cameraRender) {

            // Comprueba que pertenece a esta escena y a su cámara principal
            if (sceneRender === escena && cameraRender === escena.cameras.main) {

                escena.parallax.actualizar(); // Actualiza las capas antes de dibujar el escenario
            }
        };

        // Registra el evento de renderizado de Phaser
        renderer.on(
            Phaser.Renderer.Events.RENDER,
            actualizarParallaxRender
        );

        //--------------------------------------------------------------------------------
        // PARTE 5: COLISIONES EXACTAS DEL SUELO DESDE TILED
        //--------------------------------------------------------------------------------

        var hitboxesTiled = this.physics.add.staticGroup(); // Grupo estático para zonas de colisión
        var tileData = tilesetGround.tileData; // Metadatos de objetos por tile

        this.ground.forEachTile(function (tile) {

            if (tile.index <= 0) { // Ignora tiles vacíos
                return;
            }

            var localTileId = tile.index - tilesetGround.firstgid; // Índice local dentro del tileset
            var datosTile = tileData[localTileId]; // Datos asociados al tile

            var objetos = [];

            if (datosTile && datosTile.objectgroup && datosTile.objectgroup.objects) {
                objetos = datosTile.objectgroup.objects; // Hitboxes dibujadas en Tiled
            }

            for (var j = 0; j < objetos.length; j++) {

                var obj = objetos[j]; // Rectángulo de colisión individual

                var posX = tile.pixelX + obj.x + obj.width / 2; // Centro X en coordenadas del mundo
                var posY = tile.pixelY + obj.y + obj.height / 2; // Centro Y en coordenadas del mundo

                var zonaColision = escena.add.zone(posX, posY, obj.width, obj.height); // Zona invisible de colisión

                escena.physics.add.existing(zonaColision, true); // Convierte la zona en un cuerpo físico estático
                hitboxesTiled.add(zonaColision); // Añade la hitbox al grupo
            }

            tile.setCollision(false, false, false, false); // Desactiva colisión por tile para usar solo las zonas
        });

        this.physics.add.collider(this.lua, hitboxesTiled); // Colisión física entre Lua y el suelo

        //--------------------------------------------------------------------------------
        // PARTE 6: HUD (IMPULSO, ÁUREAS Y VIDAS)
        //--------------------------------------------------------------------------------

        this.impulso = new VueloImpulso(this, this.lua, 2000, 1500, 20, 20); // Sistema de impulso/vuelo
        this.hud = new HUD(this, 0, 20, 20, 5); // Interfaz de puntuación y vidas

        this.gestorVidas = new GestorVidas(
            this,
            this.lua,
            this.spawnCheckpoints,
            5,
            this.hud
        ); // Control de muertes, respawn y Game Over

        //--------------------------------------------------------------------------------
        // PARTE 7: ÁUREAS (PICKUPS) Y VICTORIA
        //--------------------------------------------------------------------------------

        this.victoria = new Victoria(this, this.lua, map, 'pickupWin', 'win', function (props) { // Crea la meta con cierre a GameOver
            console.log('¡Victoria! Pasa al siguiente sueño', props); // Registra la victoria en consola
            if (escena.gameOverActivo) return; // Evita lanzar GameOver dos veces
            escena.gameOverActivo = true; // Marca el fin de partida como activo
            if (escena.lua && escena.lua.body) { // Comprueba si Lua tiene cuerpo físico
                escena.lua.setVelocity(0, 0); // Detiene el movimiento de Lua
                escena.lua.body.enable = false; // Desactiva físicas en el cierre
            }
            if (typeof escena.mostrarGameOver === 'function') { // Comprueba si existe método propio
                escena.mostrarGameOver(); // Ejecuta el cierre personalizado
            } else { // Usa el flujo estándar de escenas
                escena.scene.pause(escena.scene.key); // Pausa EscenaNivel2
                escena.scene.launch('GameOver', { escenaNivel: escena.scene.key, musica: escena.musicaNivel2 }); // Pasa la referencia real de música del nivel 2
            }
        });

        this.victoria.desbloquear(); // Habilita la meta al entrar en el nivel

        this.pickups = new Pickups( // Crea el grupo de áureas coleccionables
            this, // Escena actual
            this.lua, // Jugador
            map, // Mapa de Tiled
            'pickupAura', // Capa de objetos en Tiled
            'pickupAura', // Clave de textura/animación
            this.impulso, // Sistema de vuelo
            this.hud, // Marcador y vidas
            this.victoria // Referencia a la meta
        );


        // PARTE 8: ENEMIGOS DESDE TILED

        this.enemies = new Enemies(
            this,
            this.lua,
            map,
            'enemies',
            'enemy_anim',
            this.gestorVidas
        );



        //--------------------------------------------------------------------------------
        // PARTE 9: MÚSICA Y LIMPIEZA DE ESCENA
        //--------------------------------------------------------------------------------

        this.sound.stopByKey('musicaNivel1'); // Corta cualquier instancia previa con esa clave antes de crear la nueva

        var musicaNivel2 = this.sound.add('musicaNivel1', { loop: true, volume: 0.2 }); // Crea la pista de fondo del nivel 2
        musicaNivel2.play(); // Inicia la reproducción

        this.musicaNivel2 = musicaNivel2; // Guarda la referencia con el nombre que espera GameOver
        this.musicaNivel1 = musicaNivel2; // Mantiene compatibilidad si algún gestor lee musicaNivel1

        var destruyendoNivel2 = false; // Evita ejecutar la limpieza dos veces

        var limpiarNivel2 = function () {
            if (destruyendoNivel2) return; // Sale si ya se limpió
            destruyendoNivel2 = true; // Marca limpieza en curso

            renderer.off(Phaser.Renderer.Events.RENDER, actualizarParallaxRender); // Desconecta el evento del parallax

            if (escena.musicaNivel2) { // Detiene y destruye la música del nivel 2
                escena.musicaNivel2.stop(); // Para el audio
                escena.musicaNivel2.destroy(); // Libera el recurso
                escena.musicaNivel2 = null; // Limpia referencia
            }
            escena.musicaNivel1 = null; // Limpia alias por si quedó apuntando
        };

        this.events.once('shutdown', limpiarNivel2); // Limpia al cerrar o reiniciar la escena
    }

    //------------------------------------------------------------------------------------
    // Bucle principal de actualización por fotograma
    //------------------------------------------------------------------------------------

    update(time, delta) {

        this.impulso.update(delta); // Actualiza la recarga/consumo de vuelo

        actualizarPlayer(
            this.lua,
            this.controles,
            this.impulso,
            this.velocidadLuaX
        ); // Aplica movimiento y animación a Lua

        if (this.lua.body.top > this.physics.world.bounds.bottom) {

            this.gestorVidas.recibirMuerte(this.lua); // Registra caída fuera del mapa
        }
    }
}
