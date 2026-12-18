//========================================================================================
//=========================== PUNTO DE VICTORIA (TILED) ==================================
//========================================================================================

// Clase Victoria para la meta del nivel
class Victoria {
    // Recibe escena, jugador, mapa, capa, nombre de objeto y qué hacer al ganar
    constructor(escena, jugador, map, nombreCapa, nombreObjeto, onVictoria) {
        // Guardo lo básico
        this.escena = escena;
        this.jugador = jugador;
        this.onVictoria = onVictoria;

        // Al principio no está desbloqueada ni completada
        this.desbloqueada = false;
        this.completado = false;
        this.propiedades = {};
        this.spriteWin = null;
        this.luzWin = null;
        this.zona = null;

        // Busco el objeto de victoria en la capa de Tiled
        var capa = map.getObjectLayer(nombreCapa);
        var objetos = capa.objects;
        var objWin = objetos[0];

        for (var i = 0; i < objetos.length; i++) {
            if (objetos[i].name === nombreObjeto) {
                objWin = objetos[i];
                break;
            }
        }

        // Guardo el objeto para crear el sprite y la zona cuando toque
        this.objWin = objWin;

        // Copio las propiedades que tenga el objeto en Tiled
        if (objWin.properties) {
            for (var j = 0; j < objWin.properties.length; j++) {
                var prop = objWin.properties[j];
                this.propiedades[prop.name] = prop.value;
            }
        }

        // Calculo centro inicial y activo la luz desde el principio
        var ancho = this.objWin.width || 600;
        var alto = this.objWin.height || 600;
        var centroX = this.objWin.x + ancho / 2;
        var centroY = this.objWin.y + alto / 2;

        this.luzWin = crearLuzVictoria(this.escena, centroX, centroY, 0x1d8cf8);
    }

    // Crea el sprite 'pickupWin' y activa la meta cuando se recogen todas las áureas
    desbloquear() {
        // Si ya se desbloqueó antes, no hago nada
        if (this.desbloqueada) {
            return;
        }
        this.desbloqueada = true;

        // Saco tamaño y centro del objeto de Tiled
        var ancho = this.objWin.width;
        if (!ancho) {
            ancho = 600;
        }

        var alto = this.objWin.height;
        if (!alto) {
            alto = 600;
        }

        var centroX = this.objWin.x + ancho / 2;
        var centroY = this.objWin.y + alto / 2;

        // Creo el sprite y pongo la animación 'pickupWin'
        this.spriteWin = this.escena.add.sprite(centroX, centroY, 'pickupWin');
        this.spriteWin.play('pickupWin');

        // Si por algún motivo no existía aún la luz, la creo aquí
        if (!this.luzWin) {
            this.luzWin = crearLuzVictoria(this.escena, centroX, centroY, 0x1d8cf8);
        }

        // Creo la zona física para saber cuando Lua llega
        this.zona = this.escena.add.zone(centroX, centroY, ancho, alto);
        this.escena.physics.add.existing(this.zona, true);

        // Guardo referencia a esta clase para usarla dentro de la función de choque
        var meta = this;

        // Cuando Lua toca la zona, llamo a activarVictoria
        this.escena.physics.add.overlap(this.jugador, this.zona, function () {
            meta.activarVictoria();
        });
    }

    // Ejecuta la victoria una sola vez
    activarVictoria() {
        if (this.completado) {
            return;
        }
        this.completado = true;

        // Si hay función onVictoria, la ejecuto
        if (this.onVictoria) {
            this.onVictoria(this.propiedades);
            return;
        }

        // Si en Tiled pusiste siguienteEscena, cambio a esa escena
        if (this.propiedades.siguienteEscena) {
            this.escena.scene.start(this.propiedades.siguienteEscena);
        }
    }
}

// Crea un destello radial con gradiente del color indicado
function crearLuzVictoria(scene, x, y, colorHex) {
    var radio = 19328 / 3;
    var color = typeof colorHex === 'number' ? colorHex : 0x009896;
    var r = (color >> 16) & 255;
    var g = (color >> 8) & 255;
    var b = color & 255;

    var size = 128;
    var half = size / 2;
    var key = 'luzWin_' + r + '_' + g + '_' + b;

    if (!scene.textures.exists(key)) {
        var tex = scene.textures.createCanvas(key, size, size);
        var ctx = tex.getContext();
        var grad = ctx.createRadialGradient(half, half, 0, half, half, half);

        grad.addColorStop(0, 'rgba(' + r + ', ' + g + ', ' + b + ', 0.85)'); // Intensidad inicial (centro)
        grad.addColorStop(0.25, 'rgba(' + r + ', ' + g + ', ' + b + ', 0.45)'); // Intensidad intermedia
        grad.addColorStop(0.6, 'rgba(' + r + ', ' + g + ', ' + b + ', 0.12)'); // Tramo intermedio-alto (opcional)
        grad.addColorStop(1, 'rgba(' + r + ', ' + g + ', ' + b + ', 0)');    // Intensidad final (borde = 0)

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        tex.refresh();
    }

    var luz = scene.add.image(x, y, key);
    luz.setBlendMode(Phaser.BlendModes.ADD);
    luz.setDisplaySize(radio * 2, radio * 2);
    luz.setDepth(5);
    return luz;
}