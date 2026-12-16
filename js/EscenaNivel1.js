//========================================================================================
//===================PANTALLA DEL JUEGO - NIVEL 1 (ESCENANIVEL1)=========================
//========================================================================================

// Defino la clase EscenaNivel1 heredando de Phaser.Scene para tener todo lo que necesita una escena de Phaser
class EscenaNivel1 extends Phaser.Scene {

    // Constructor de la escena que se ejecuta al crear la instancia de la escena
    constructor() {
        // Registro la escena con la clave 'EscenaNivel1' para poder arrancarla desde otra escena
        super({ key: 'EscenaNivel1' });
    }

    // Método create() de Phaser: se ejecuta una vez al iniciar la escena para montar todo el nivel
    create() {

        //================================================================================
        //===================PARTE 1: MAPA Y CAPA DE SUELO================================
        //================================================================================

        // Creo el tilemap a partir del JSON cargado con clave 'ocean_map' (150x12 casillas)
        const map = this.make.tilemap({ key: 'ocean_map' });

        // Vinculo el tileset 'atlas_ground' del JSON de Tiled con la imagen cargada bajo la clave 'ground'
        const tilesetGround = map.addTilesetImage('atlas_ground', 'ground');

        // Creo la capa 'ground' usando el tileset anterior. Por defecto se coloca en X0 e Y0
        this.ground = map.createLayer('atlas_ground', tilesetGround);

        //================================================================================
        //===================PARTE 2: LÍMITES DE LA ESCENA Y DE LA CÁMARA===================
        //================================================================================

        // Calculo el ancho total del nivel en píxeles
        const anchoNivel = map.widthInPixels;

        // Calculo el alto total del nivel en píxeles
        const altoNivel = map.heightInPixels;

        this.cameras.main.setZoom(0.5); // Aquí se ajusto el ZOOM de la cámara 

        // Ajusto los límites del mundo de Arcade Physics desde (0, 0) hasta (anchoNivel, altoNivel)
        this.physics.world.setBounds(0, 0, anchoNivel, altoNivel);

        // Solo bloqueamos los bordes izquierdo, derecho y superior.El inferior queda abierto para detectar caída al vacío
        this.physics.world.setBoundsCollision(true, true, true, false);

        // Limito la cámara principal al tamaño del nivel para que no muestre zonas fuera del mapa
        this.cameras.main.setBounds(0, 0, anchoNivel, altoNivel);

        // Creo el fondo parallax controlando el parallax de cámara y el scroll automático de bg1 y bg3
        this.parallax = ParallaxFondo(this, ["bg1", "bg2", "bg3", "bg4"], {
            ancho: anchoNivel,
            alto: altoNivel,
            velocidades: [0, -1, -0.01, -1.1], // Parallax de cámara para [bg1, bg2, bg3, bg4]
            scrollBg1: 2,                   // Scroll automático de bg1 por frame (negativo = izquierda, positivo = derecha, 0 = sin scroll)
            scrollBg3: 1,                   // Scroll automático de bg3 por frame (negativo = izquierda, positivo = derecha, 0 = sin scroll)
            depth: -10
        });

        //================================================================================
        //===================PARTE 3: CREACIÓN DE LUA Y CONTROLES=========================
        //================================================================================

        // Busco el objeto 'spawnPlayer' en la capa 'spawn' de Tiled o uso (200, 100) por defecto
        const sp = map.getObjectLayer('spawn')?.objects.find(o => o.name === 'spawnPlayer') || { x: 200, y: 100 };
        // Creo el sprite físico de Lua en las coordenadas iniciales obtenidas
        this.lua = crearPlayer(this, sp.x, sp.y);

        // Instancio SpawnCheckpoints pasándole ya a this.lua para que registre el solapamiento
        this.spawnCheckpoints = new SpawnCheckpoints(this, this.lua, map, 'checkpoint', { idle: 'checkpointIdle-', end: 'checkpointEnd-' });
        // Registro y guardo las teclas de control para leerlas en update()
        this.controles = ControlesPlayer(this);

        //================================================================================
        //===================PARTE 4: CÁMARA SIGUIENDO A LUA==============================
        //================================================================================

        // Hago que la cámara siga a Lua, redondeando a píxeles (true) para evitar vibraciones y con seguimiento sin desfase (1, 1)
        this.cameras.main.startFollow(this.lua, true, 1, 1);

        //================================================================================
        //==============PARTE 5: COLISIONES EXACTAS DEL SUELO DESDE TILED=================
        //================================================================================


        // Aquí la cosa se complica, pero me pareció necesario hacerlo dado que los tiles del 'atlas_ground' son de distintos tamaños.
        // Previamente se han configurado en Tiled en 2 secciones: colisión completa (abarca todo el tile) y colisión parcial
        // (lo ajusto al tamaño del tile).

        // Recupero los datos de colisión definidos en Tiled para cada tile del tileset
        const tileData = tilesetGround.tileData;
        // Creo un grupo estático para reunir las zonas de colisión recortadas del suelo
        const hitboxesTiled = this.physics.add.staticGroup();

        // Recorro cada casilla de la capa para generar sus hitboxes exactas
        this.ground.forEachTile((tile) => {
            // Ignoro las casillas vacías
            if (tile.index <= 0) return;

            // Convierto el índice global del tile a su índice local dentro del tileset
            const localTileId = tile.index - tilesetGround.firstgid;
            // Obtengo la definición del tile si tiene datos extra en Tiled
            const datosTile = tileData ? tileData[localTileId] : null;
            // Extraigo las formas de colisión dibujadas en Tiled para este tile
            const objetos = datosTile && datosTile.objectgroup && datosTile.objectgroup.objects
                ? datosTile.objectgroup.objects
                : [];

            // Creo una Zone física estática por cada forma dibujada en el tile
            objetos.forEach((obj) => {
                // Centro en X y Y sumando la mitad del tamaño de la forma
                const posX = tile.pixelX + obj.x + obj.width / 2;
                const posY = tile.pixelY + obj.y + obj.height / 2;
                // Creo la zona invisible con el tamaño exacto del objeto de Tiled
                const zonaColision = this.add.zone(posX, posY, obj.width, obj.height);
                // Convierto la zona en cuerpo estático y la añado al grupo
                this.physics.add.existing(zonaColision, true);
                hitboxesTiled.add(zonaColision);
            });

            // Desactivo la colisión cuadrada completa del tile para usar solo las formas ajustadas
            tile.setCollision(false, false, false, false);
        });

        // Registro la colisión entre Lua y las hitboxes del suelo
        this.physics.add.collider(this.lua, hitboxesTiled);

        //================================================================================
        //===================PARTE 6: HUD (IMPULSO Y ÁUREAS)==============================
        //================================================================================

        // Instancio el sistema de vuelo con impulso y barra gráfica arriba a la izquierda de la cámara
        this.impulso = new VueloImpulso(this, this.lua, 1000, 1500, 20, 20);

        // Creo el HUD de áureas debajo de la barra de impulso, arriba a la izquierda de la cámara
        this.hud = new HUD(this, 0, 20, 68);

        //================================================================================
        //===================PARTE 7: ÁUREAS (PICKUPS) DESDE TILED========================
        //================================================================================

        // Creo la animación 'pickup_anim' con los 12 frames ('atlas_pickups-0.png' a 'atlas_pickups-11.png') del atlas 'pickup' en bucle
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

        // Creo las áureas desde la capa 'pickups' de Tiled, les aplico 'pickup_anim', recargo el impulso al 100% y sumo al HUD
        this.pickups = new Pickups(this, this.lua, map, 'pickups', 'pickup_anim', this.impulso, this.hud);

        //================================================================================
        //===================PARTE 8: ENEMIGOS DESDE TILED=================================
        //================================================================================

        // Creo la animación 'enemy_anim' con los frames ('Enemies-0.png' a 'Enemies-8.png') del atlas 'enemy' en bucle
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

        // Creo las medusas desde la capa 'enemies' de Tiled y les aplico 'enemy_anim'
        this.enemies = new Enemies(this, this.lua, map, 'enemies', 'enemy_anim', this.spawnCheckpoints);

        //================================================================================
        //===================PARTE 9: PUNTO DE VICTORIA DESDE TILED=======================
        //================================================================================

        // Creo el punto de victoria desde la capa 'win' y el objeto 'win' de Tiled
        this.victoria = new Victoria(this, this.lua, map, 'win', 'win', (props) => {
            console.log('¡Victoria! Pasa al siguiente sueño', props);
        });


        //================================================================================
        //================================================================================

        // Creo las olas decorativas desde la capa 'waves' de Tiled por delante de todo
        this.olas = new Olas(this, map, 'waves', 'waves');




    }

    // El método update() de Phaser se ejecuta en cada fotograma mientras la escena está activa
    update(time, delta) {

        //================================================================================
        //===================PARTE 1: FONDO PARALLAX======================================
        //================================================================================

        // Actualizo el movimiento del fondo parallax en cada fotograma usando delta
        if (this.parallax) {
            this.parallax.actualizar(delta);
        }

        //================================================================================
        //===================PARTE 2: HUD (IMPULSO Y JUGADOR)=============================
        //================================================================================

        // Actualizo el consumo/recarga de energía del impulso y el ancho de la barra en cada fotograma
        this.impulso.update(delta);

        // Actualizo el movimiento, el vuelo y las animaciones de Lua pasando el estado del impulso
        actualizarPlayer(this.lua, this.controles, this.impulso);

        //================================================================================
        //===================PARTE 3: LÍMITES Y ENEMIGOS==================================
        //================================================================================

        // Si Lua cae por debajo del límite inferior de la escena, reaparece en el spawn o último checkpoint
        if (this.lua.body && this.lua.body.top > this.physics.world.bounds.bottom) {
            this.spawnCheckpoints.respawn(this.lua);
        }

        // Actualizo el movimiento vertical de las medusas entre los límites del mundo
        if (this.enemies) {
            this.enemies.actualizar();
        }
    }
}