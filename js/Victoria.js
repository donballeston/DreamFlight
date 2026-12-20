//========================================================================================
//=========================== PUNTO DE VICTORIA (TILED) ==================================
//========================================================================================

class Victoria {

    //------------------------------------------------------------------------------------
    // Meta, animación, luz y colisión
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, map, nombreCapa, nombreObjeto, onVictoria) {
        this.escena = escena; // Escena actual
        this.jugador = jugador; // Jugador
        this.onVictoria = onVictoria; // Callback cierre
        this.animKey = 'pickupWin'; // Clave atlas/anim
        this.completado = false; // Evita doble disparo
        this.propiedades = {}; // Propiedades Tiled

        this.asegurarAnimacion(escena, this.animKey); // Registra animación

        var objetos = map.getObjectLayer(nombreCapa)?.objects || []; // Capa meta
        var objWin = objetos.find(function (obj) { return obj.name === nombreObjeto; }) || objetos[0] || { x: 0, y: 0, width: 600, height: 600 }; // Objeto meta
        (objWin.properties || []).forEach(function (p) { this.propiedades[p.name] = p.value; }, this); // Copia propiedades

        var ancho = objWin.width || 600; // Ancho zona
        var alto = objWin.height || 600; // Alto zona
        var centroX = objWin.x + ancho / 2; // Centro X
        var centroY = objWin.y + alto / 2; // Centro Y

        this.spriteWin = escena.add.sprite(centroX, centroY, this.animKey); // Sprite meta
        if (escena.anims.exists(this.animKey)) this.spriteWin.play(this.animKey); // Bucle animación
        this.luzWin = crearLuzVictoria(escena, centroX, centroY, 0x1d8cf8); // Halo aditivo

        this.zona = escena.add.zone(centroX, centroY, ancho, alto); // Zona overlap
        escena.physics.add.existing(this.zona, true); // Cuerpo estático

        var meta = this;
        escena.physics.add.overlap(jugador, this.zona, function () { meta.activarVictoria(); }); // Dispara victoria
    }

    //------------------------------------------------------------------------------------
    // Animación y activación
    //------------------------------------------------------------------------------------

    asegurarAnimacion(escena, claveAnim) {
        var key = claveAnim || 'pickupWin'; // Clave final
        if (!escena?.anims || escena.anims.exists(key)) return; // Evita duplicados
        escena.anims.create({ key: key, frames: escena.anims.generateFrameNames(key, { prefix: 'pickup_win', suffix: '.png', start: 0, end: 11 }), frameRate: 10, repeat: -1 }); // Registra animación
    }

    activarVictoria() {
        if (this.completado) return; // Bloquea reentrada
        this.completado = true; // Marca completada
        if (this.onVictoria) { this.onVictoria(this.propiedades); return; } // Callback nivel
        if (this.propiedades.siguienteEscena) this.escena.scene.start(this.propiedades.siguienteEscena); // Fallback Tiled
    }
}

//----------------------------------------------------------------------------------------
// Halo de luz aditivo
//----------------------------------------------------------------------------------------

function crearLuzVictoria(scene, x, y, colorHex) {
    var radio = 19328 / 3; // Radio visual
    var color = typeof colorHex === 'number' ? colorHex : 0x009896; // Color base
    var r = (color >> 16) & 255, g = (color >> 8) & 255, b = color & 255; // Canales RGB
    var size = 128, half = size / 2; // Canvas base
    var key = 'luzWin_' + r + '_' + g + '_' + b; // Clave caché

    if (!scene.textures.exists(key)) {
        var tex = scene.textures.createCanvas(key, size, size); // Crea textura
        var grad = tex.getContext().createRadialGradient(half, half, 0, half, half, half); // Gradiente radial
        grad.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',0.85)'); // Núcleo
        grad.addColorStop(0.25, 'rgba(' + r + ',' + g + ',' + b + ',0.45)'); // Halo
        grad.addColorStop(0.6, 'rgba(' + r + ',' + g + ',' + b + ',0.12)'); // Difuminado
        grad.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)'); // Borde
        tex.getContext().fillStyle = grad; // Aplica gradiente
        tex.getContext().fillRect(0, 0, size, size); // Rellena
        tex.refresh(); // Sube a GPU
    }

    return scene.add.image(x, y, key).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(radio * 2, radio * 2).setDepth(5); // Luz activa
}