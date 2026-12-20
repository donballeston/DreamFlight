//========================================================================================
//=========================== PUNTO DE VICTORIA (TILED) ==================================
//========================================================================================

class Victoria {

    //------------------------------------------------------------------------------------
    // Inicialización de la meta, animación, luz y colisión
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, map, nombreCapa, nombreObjeto, onVictoria) {
        this.escena = escena; // Guarda la referencia a la escena actual
        this.jugador = jugador; // Guarda la referencia a Lua para detectar el solapamiento
        this.onVictoria = onVictoria; // Guarda el callback que decide qué pasa al completar el nivel
        this.animKey = 'pickupWin'; // Define la clave compartida de atlas y animación de meta
        this.completado = false; // Evita ejecutar el cierre más de una vez
        this.propiedades = {}; // Guarda las propiedades personalizadas definidas en Tiled

        this.asegurarAnimacion(escena, this.animKey); // Registra la animación de la meta si aún no existe

        var objetos = map.getObjectLayer(nombreCapa)?.objects || []; // Extrae los objetos de la capa de victoria en Tiled
        var objWin = objetos.find(function (obj) { return obj.name === nombreObjeto; }) || objetos[0] || { x: 0, y: 0, width: 600, height: 600 }; // Busca el objeto objetivo o usa un fallback seguro

        if (objWin.properties) { // Copia las propiedades de Tiled a un diccionario simple
            for (var i = 0; i < objWin.properties.length; i++) {
                this.propiedades[objWin.properties[i].name] = objWin.properties[i].value; // Asigna cada propiedad por nombre
            }
        }

        var ancho = objWin.width || 600; // Ancho de la zona de meta
        var alto = objWin.height || 600; // Alto de la zona de meta
        var centroX = objWin.x + ancho / 2; // Coordenada X centrada en el mundo
        var centroY = objWin.y + alto / 2; // Coordenada Y centrada en el mundo

        this.spriteWin = escena.add.sprite(centroX, centroY, this.animKey); // Instancia el sprite visual de la meta
        if (escena.anims.exists(this.animKey)) this.spriteWin.play(this.animKey); // Arranca el bucle de animación si está registrado

        this.luzWin = crearLuzVictoria(escena, centroX, centroY, 0x1d8cf8); // Crea el halo de luz aditivo siempre activo

        this.zona = escena.add.zone(centroX, centroY, ancho, alto); // Crea la zona invisible de detección
        escena.physics.add.existing(this.zona, true); // Convierte la zona en cuerpo físico estático

        var meta = this; // Conserva la instancia para el callback de overlap
        escena.physics.add.overlap(jugador, this.zona, function () {
            meta.activarVictoria(); // Dispara la transición al entrar en la meta
        });
    }

    //------------------------------------------------------------------------------------
    // Registro de animación
    //------------------------------------------------------------------------------------

    asegurarAnimacion(escena, claveAnim) {
        var key = claveAnim || 'pickupWin'; // Resuelve la clave final de animación
        if (!escena?.anims || escena.anims.exists(key)) return; // Evita duplicar la animación o fallar sin manager

        escena.anims.create({
            key: key, // Identificador de la animación en Phaser
            frames: escena.anims.generateFrameNames(key, {
                prefix: 'pickup_win', // Prefijo de los frames en el atlas
                suffix: '.png', // Extensión de cada frame
                start: 0, // Primer fotograma
                end: 11 // Último fotograma
            }),
            frameRate: 10, // Velocidad de reproducción en FPS
            repeat: -1 // Bucle continuo
        });
    }

    //------------------------------------------------------------------------------------
    // Activación y cambio de escena
    //------------------------------------------------------------------------------------

    activarVictoria() {
        if (this.completado) return; // Bloquea reentradas si ya se activó
        this.completado = true; // Marca la meta como completada

        if (this.onVictoria) { // Prioriza el callback definido por cada nivel
            this.onVictoria(this.propiedades); // Ejecuta el salto de nivel o cierre a GameOver
            return;
        }

        if (this.propiedades.siguienteEscena) { // Usa la escena configurada en Tiled como respaldo
            this.escena.scene.start(this.propiedades.siguienteEscena); // Cambia a la escena indicada
        }
    }
}

//----------------------------------------------------------------------------------------
// Halo de luz aditivo de la meta
//----------------------------------------------------------------------------------------

function crearLuzVictoria(scene, x, y, colorHex) {
    var radio = 19328 / 3; // Radio visual del destello en el nivel
    var color = typeof colorHex === 'number' ? colorHex : 0x009896; // Valida el color numérico o usa uno por defecto
    var r = (color >> 16) & 255; // Extrae el canal rojo
    var g = (color >> 8) & 255; // Extrae el canal verde
    var b = color & 255; // Extrae el canal azul

    var size = 128; // Tamaño base del canvas de textura
    var half = size / 2; // Centro del gradiente radial
    var key = 'luzWin_' + r + '_' + g + '_' + b; // Clave de caché por color

    if (!scene.textures.exists(key)) { // Genera la textura radial solo una vez
        var tex = scene.textures.createCanvas(key, size, size); // Crea el canvas en Phaser
        var ctx = tex.getContext(); // Obtiene el contexto 2D
        var grad = ctx.createRadialGradient(half, half, 0, half, half, half); // Define el degradado del halo

        grad.addColorStop(0, 'rgba(' + r + ', ' + g + ', ' + b + ', 0.85)'); // Núcleo brillante
        grad.addColorStop(0.25, 'rgba(' + r + ', ' + g + ', ' + b + ', 0.45)'); // Halo intermedio
        grad.addColorStop(0.6, 'rgba(' + r + ', ' + g + ', ' + b + ', 0.12)'); // Difuminado suave
        grad.addColorStop(1, 'rgba(' + r + ', ' + g + ', ' + b + ', 0)'); // Borde transparente

        ctx.fillStyle = grad; // Aplica el degradado al pincel
        ctx.fillRect(0, 0, size, size); // Rellena la textura completa
        tex.refresh(); // Sube la textura a GPU
    }

    var luz = scene.add.image(x, y, key); // Crea el sprite del halo
    luz.setBlendMode(Phaser.BlendModes.ADD); // Suma luminosidad sobre el escenario
    luz.setDisplaySize(radio * 2, radio * 2); // Escala el diámetro final
    luz.setDepth(5); // Coloca la luz por encima del fondo
    return luz; // Devuelve la referencia creada
}