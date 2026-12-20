//======================================================================================== // Cabecera decorativa de sección
//=========================== PUNTO DE VICTORIA (TILED) ================================== // Título de la clase/módulo
//======================================================================================== // Cierre de cabecera decorativa

class Victoria { // Define la clase que gestiona la meta del nivel

    constructor(escena, jugador, map, nombreCapa, nombreObjeto, onVictoria) { // Recibe dependencias y callback
        this.escena = escena; // Guarda referencia a la escena de Phaser
        this.jugador = jugador; // Guarda referencia al sprite/cuerpo del jugador
        this.onVictoria = onVictoria; // Guarda función opcional al ganar
        this.animKey = 'pickupWin'; // Fija la clave de textura y animación de victoria
        this.asegurarAnimacion(escena, this.animKey); // Registra la animación si no existe

        this.desbloqueada = false; // Indica si la meta ya fue instanciada
        this.completado = false; // Indica si la victoria ya se activó
        this.propiedades = {}; // Almacena propiedades personalizadas de Tiled
        this.spriteWin = null; // Referencia futura al sprite de victoria
        this.luzWin = null; // Referencia futura al halo de luz
        this.zona = null; // Referencia futura a la zona física de overlap

        var capa = map.getObjectLayer(nombreCapa); // Obtiene la capa de objetos de Tiled
        var objetos = (capa && capa.objects) || []; // Extrae objetos o array vacío si falta
        var objWin = objetos[0] || { x: 0, y: 0, width: 600, height: 600 }; // Toma fallback seguro

        for (var i = 0; i < objetos.length; i++) { // Recorre objetos de la capa
            if (objetos[i].name === nombreObjeto) { // Busca coincidencia por nombre
                objWin = objetos[i]; // Selecciona el objeto encontrado
                break; // Detiene la búsqueda
            }
        }

        this.objWin = objWin; // Guarda el objeto de victoria elegido

        if (objWin.properties) { // Comprueba si hay propiedades en Tiled
            for (var j = 0; j < objWin.properties.length; j++) { // Recorre las propiedades
                var prop = objWin.properties[j]; // Obtiene propiedad actual
                this.propiedades[prop.name] = prop.value; // Copia clave y valor al mapa
            }
        }
    }

    asegurarAnimacion(escena, claveAnim) { // Garantiza que la animación exista una vez
        var key = claveAnim || 'pickupWin'; // Usa clave recibida o por defecto
        if (!escena || !escena.anims || escena.anims.exists(key)) return; // Sale si falta manager o ya existe

        escena.anims.create({ // Registra la animación en el gestor global
            key: key, // Clave única de la animación
            frames: escena.anims.generateFrameNames(key, { // Genera nombres desde el atlas
                prefix: 'pickup_win', // Prefijo de cada frame
                suffix: '.png', // Extensión del frame
                start: 0, // Índice inicial
                end: 11 // Índice final
            }),
            frameRate: 10, // Fotogramas por segundo
            repeat: -1 // Repetición infinita
        });
    }

    desbloquear() { // Crea visuales y zona de colisión de la meta
        if (this.desbloqueada) return; // Evita duplicar si ya está activa
        this.desbloqueada = true; // Marca la meta como desbloqueada

        this.asegurarAnimacion(this.escena, this.animKey); // Revalida existencia de animación

        var ancho = this.objWin.width || 600; // Usa ancho de Tiled o 600 por defecto
        var alto = this.objWin.height || 600; // Usa alto de Tiled o 600 por defecto
        var centroX = this.objWin.x + ancho / 2; // Calcula centro X en el mundo
        var centroY = this.objWin.y + alto / 2; // Calcula centro Y en el mundo

        this.spriteWin = this.escena.add.sprite(centroX, centroY, this.animKey); // Crea sprite de meta
        if (this.escena.anims.exists(this.animKey)) this.spriteWin.play(this.animKey); // Reproduce animación

        this.luzWin = crearLuzVictoria(this.escena, centroX, centroY, 0x1d8cf8); // Añade destello radial

        this.zona = this.escena.add.zone(centroX, centroY, ancho, alto); // Crea zona invisible
        this.escena.physics.add.existing(this.zona, true); // Convierte la zona en cuerpo estático

        var meta = this; // Guarda referencia a la instancia
        this.escena.physics.add.overlap(this.jugador, this.zona, function () { // Detecta contacto del jugador
            meta.activarVictoria(); // Dispara la victoria una sola vez
        });
    }

    activarVictoria() { // Ejecuta el cierre del nivel
        if (this.completado) return; // Evita reentradas
        this.completado = true; // Marca nivel como completado

        if (this.onVictoria) { // Prioriza callback externo si existe
            this.onVictoria(this.propiedades); // Ejecuta callback con propiedades
            return; // Evita cambiar de escena dos veces
        }

        if (this.propiedades.siguienteEscena) { // Revisa destino en Tiled
            this.escena.scene.start(this.propiedades.siguienteEscena); // Cambia a la siguiente escena
        }
    }
}

function crearLuzVictoria(scene, x, y, colorHex) { // Crea textura y sprite de luz aditiva
    var radio = 19328 / 3; // Radio visual del destello
    var color = typeof colorHex === 'number' ? colorHex : 0x009896; // Valida color numérico
    var r = (color >> 16) & 255; // Extrae canal rojo
    var g = (color >> 8) & 255; // Extrae canal verde
    var b = color & 255; // Extrae canal azul

    var size = 128; // Tamaño base del canvas
    var half = size / 2; // Punto central del gradiente
    var key = 'luzWin_' + r + '_' + g + '_' + b; // Clave de caché por color

    if (!scene.textures.exists(key)) { // Crea textura solo si no existe
        var tex = scene.textures.createCanvas(key, size, size); // Genera canvas en Phaser
        var ctx = tex.getContext(); // Obtiene contexto 2D
        var grad = ctx.createRadialGradient(half, half, 0, half, half, half); // Define gradiente radial

        grad.addColorStop(0, 'rgba(' + r + ', ' + g + ', ' + b + ', 0.85)'); // Centro brillante
        grad.addColorStop(0.25, 'rgba(' + r + ', ' + g + ', ' + b + ', 0.45)'); // Halo intermedio
        grad.addColorStop(0.6, 'rgba(' + r + ', ' + g + ', ' + b + ', 0.12)'); // Difuminado suave
        grad.addColorStop(1, 'rgba(' + r + ', ' + g + ', ' + b + ', 0)'); // Borde transparente

        ctx.fillStyle = grad; // Asigna gradiente al pincel
        ctx.fillRect(0, 0, size, size); // Rellena todo el canvas
        tex.refresh(); // Sube cambios a textura GPU
    }

    var luz = scene.add.image(x, y, key); // Instancia imagen de luz
    luz.setBlendMode(Phaser.BlendModes.ADD); // Aplica mezcla aditiva
    luz.setDisplaySize(radio * 2, radio * 2); // Escala diámetro visual
    luz.setDepth(5); // Coloca por encima del fondo
    return luz; // Devuelve referencia de la luz
}