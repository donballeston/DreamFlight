//========================================================================================
//=========================== PUNTO DE VICTORIA (TILED) ==================================
//========================================================================================

class Victoria {

    //------------------------------------------------------------------------------------
    // Constructor: lee objeto de Tiled, monta sprite, halo, zona y colisión
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, map, nombreCapa, nombreObjeto, onVictoria) {
        this.escena = escena; // Escena actual
        this.jugador = jugador; // Jugador (Lúa)
        this.onVictoria = onVictoria; // Callback al completar el nivel
        this.animKey = 'pickupWin'; // Clave del atlas y animación de meta
        this.completado = false; // Evita disparar la victoria dos veces
        this.propiedades = {}; // Propiedades personalizadas de Tiled

        this.asegurarAnimacion(escena, this.animKey); // Registra la animación si no existe

        var objetos = map.getObjectLayer(nombreCapa)?.objects || []; // Objetos de la capa meta
        var objWin = objetos.find(function (obj) { return obj.name === nombreObjeto; }) || objetos[0] || { x: 0, y: 0, width: 600, height: 600 }; // Objeto objetivo o respaldo
        this.cargarPropiedades(objWin); // Copia propiedades definidas en Tiled

        var ancho = objWin.width || 600; // Ancho de la zona de meta
        var alto = objWin.height || 600; // Alto de la zona de meta
        var centroX = objWin.x + ancho / 2; // Centro horizontal
        var centroY = objWin.y + alto / 2; // Centro vertical

        this.crearVisualesYZona(escena, jugador, centroX, centroY, ancho, alto); // Sprite, halo aditivo y overlap
    }

    //------------------------------------------------------------------------------------
    // 1. Propiedades, visuales y colisión
    //------------------------------------------------------------------------------------

    cargarPropiedades(objWin) {
        var props = objWin.properties || []; // Lista de propiedades en Tiled
        for (var i = 0; i < props.length; i++) {
            this.propiedades[props[i].name] = props[i].value; // Guarda cada clave-valor
        }
    }

    crearVisualesYZona(escena, jugador, centroX, centroY, ancho, alto) {
        this.spriteWin = escena.add.sprite(centroX, centroY, this.animKey); // Sprite animado de meta
        if (escena.anims.exists(this.animKey)) this.spriteWin.play(this.animKey); // Reproduce en bucle
        this.luzWin = crearLuzVictoria(escena, centroX, centroY, 0x1d8cf8); // Halo azul aditivo

        this.zona = escena.add.zone(centroX, centroY, ancho, alto); // Zona invisible para detectar llegada
        escena.physics.add.existing(this.zona, true); // Cuerpo estático sin gravedad

        var meta = this; // Referencia a Victoria para el callback
        escena.physics.add.overlap(jugador, this.zona, function () {
            meta.activarVictoria(); // Dispara cierre o transición de nivel
        });
    }

    //------------------------------------------------------------------------------------
    // 2. Animación y activación
    //------------------------------------------------------------------------------------

    asegurarAnimacion(escena, claveAnim) {
        var key = claveAnim || 'pickupWin'; // Clave final
        if (!escena?.anims || escena.anims.exists(key)) return; // Evita duplicados

        escena.anims.create({
            key: key, // Identificador de animación
            frames: escena.anims.generateFrameNames(key, { prefix: 'pickup_win', suffix: '.png', start: 0, end: 11 }), // Frames del atlas
            frameRate: 10, // Velocidad en FPS
            repeat: -1 // Bucle infinito
        });
    }

    activarVictoria() {
        if (this.completado) return; // Bloquea reentrada
        this.completado = true; // Marca meta completada

        if (this.onVictoria) {
            this.onVictoria(this.propiedades); // Cierre definido por la escena
            return;
        }

        if (this.propiedades.siguienteEscena) {
            this.escena.scene.start(this.propiedades.siguienteEscena); // Salto por propiedad de Tiled
        }
    }
}

//----------------------------------------------------------------------------------------
// Halo de luz aditivo
//----------------------------------------------------------------------------------------

function crearLuzVictoria(scene, x, y, colorHex) {
    var radio = 19328 / 3; // Radio visual del halo
    var color = typeof colorHex === 'number' ? colorHex : 0x009896; // Color base en hexadecimal
    var r = (color >> 16) & 255; // Canal rojo
    var g = (color >> 8) & 255; // Canal verde
    var b = color & 255; // Canal azul
    var size = 128; // Tamaño del canvas temporal
    var half = size / 2; // Centro del gradiente
    var key = 'luzWin_' + r + '_' + g + '_' + b; // Clave única en caché de texturas

    if (!scene.textures.exists(key)) {
        var tex = scene.textures.createCanvas(key, size, size); // Crea textura en memoria
        var ctx = tex.getContext(); // Contexto 2D del canvas
        var grad = ctx.createRadialGradient(half, half, 0, half, half, half); // Gradiente radial suave

        grad.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',0.85)'); // Núcleo brillante
        grad.addColorStop(0.25, 'rgba(' + r + ',' + g + ',' + b + ',0.45)'); // Halo interior
        grad.addColorStop(0.6, 'rgba(' + r + ',' + g + ',' + b + ',0.12)'); // Difuminado medio
        grad.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)'); // Borde transparente

        ctx.fillStyle = grad; // Aplica el degradado
        ctx.fillRect(0, 0, size, size); // Rellena el canvas
        tex.refresh(); // Sube la textura a GPU
    }

    return scene.add.image(x, y, key)
        .setBlendMode(Phaser.BlendModes.ADD) // Suma luz sobre el fondo
        .setDisplaySize(radio * 2, radio * 2) // Escala al diámetro deseado
        .setDepth(5); // Por encima del entorno base
}