//========================================================================================
//=========================== HUD DE ÁUREAS Y VIDAS =====================================
//========================================================================================

class HUD {

    //------------------------------------------------------------------------------------
    // Constructor: guarda estado y crea los elementos del HUD
    //------------------------------------------------------------------------------------

    constructor(escena, totalAureas, x, y, maxVidas) {
        this.escena = escena; // Escena actual donde se dibuja el HUD
        this.totalAureas = totalAureas || 0; // Total de áureas disponibles en el nivel
        this.aureas = 0; // Áureas recogidas hasta el momento
        this.x = x || 20; // Margen horizontal base en pantalla
        this.y = y || 20; // Margen vertical base en pantalla
        this.maxVidas = maxVidas || 5; // Número máximo de vidas/corazones
        this.vidasActuales = this.maxVidas; // Vidas actuales al empezar

        this.crearMarcadorAureas(); // Crea icono y texto del contador de áureas
        this.crearCorazones(); // Crea la fila de corazones de vida
    }

    //------------------------------------------------------------------------------------
    // 1. Marcador de áureas y fila de corazones
    //------------------------------------------------------------------------------------

    crearMarcadorAureas() {
        var zoom = this.escena.cameras.main.zoom; // Zoom actual de la cámara
        var escalaIcono = 0.25 / zoom; // Compensa el zoom para mantener el tamaño visual del icono
        var escalaTexto = 1 / zoom; // Compensa el zoom para mantener el tamaño del texto
        var pos = this.calcularPosicion(this.x, this.y + 45); // Posición ajustada del marcador

        this.iconoAura = this.escena.add.image(pos.x, pos.y, 'aura') // Icono de áurea fijo en pantalla
            .setOrigin(0, 0.5)
            .setScrollFactor(0)
            .setDepth(100)
            .setScale(escalaIcono);

        this.textoAureas = this.escena.add.text( // Contador numérico junto al icono
            pos.x + this.iconoAura.displayWidth + (12 / zoom),
            pos.y,
            this.formatearTexto(),
            {
                fontFamily: 'monospace',
                fontSize: '28px',
                color: '#fff3a1',
                stroke: '#000000',
                strokeThickness: 5
            }
        ).setOrigin(0, 0.5).setScrollFactor(0).setDepth(100).setScale(escalaTexto);
    }

    crearCorazones() {
        var zoom = this.escena.cameras.main.zoom; // Zoom actual de la cámara
        var escalaIcono = 0.25 / zoom; // Misma escala que el icono de áurea
        var pos = this.calcularPosicion(this.x, this.y + 90); // Fila situada debajo del marcador
        var separacion = (128 * escalaIcono) + (8 / zoom); // Distancia entre corazones

        this.corazones = []; // Guarda las imágenes de cada vida

        for (var i = 0; i < this.maxVidas; i++) { // Crea un corazón por cada vida máxima
            var corazon = this.escena.add.image(pos.x + (i * separacion), pos.y, 'corazon')
                .setOrigin(0, 0.5)
                .setScrollFactor(0)
                .setDepth(100)
                .setScale(escalaIcono);
            this.corazones.push(corazon);
        }
    }

    //------------------------------------------------------------------------------------
    // 2. Cálculo de coordenadas con zoom
    //------------------------------------------------------------------------------------

    calcularPosicion(pantallaX, pantallaY) {
        var cam = this.escena.cameras.main; // Cámara principal de la escena
        return {
            x: cam.width / 2 + (pantallaX - cam.width / 2) / cam.zoom, // Ajusta X según el zoom
            y: cam.height / 2 + (pantallaY - cam.height / 2) / cam.zoom // Ajusta Y según el zoom
        };
    }

    //------------------------------------------------------------------------------------
    // 3. Actualización de áureas
    //------------------------------------------------------------------------------------

    formatearTexto() {
        return this.aureas + '/' + this.totalAureas; // Texto tipo "0/10"
    }

    refrescarAureas() {
        this.textoAureas.setText(this.formatearTexto()); // Redibuja el contador en pantalla
    }

    setTotalAureas(total) {
        this.totalAureas = total; // Establece el total del nivel
        this.refrescarAureas(); // Actualiza el texto mostrado
    }

    sumarAurea(cantidad) {
        var suma = (cantidad === undefined) ? 1 : cantidad; // Suma 1 por defecto si no se pasa cantidad
        this.aureas += suma; // Acumula áureas recogidas
        this.refrescarAureas(); // Actualiza el texto mostrado
    }

    resetear() {
        this.aureas = 0; // Reinicia el contador de áureas
        this.refrescarAureas(); // Actualiza el texto mostrado
    }

    //------------------------------------------------------------------------------------
    // 4. Actualización de vidas
    //------------------------------------------------------------------------------------

    actualizarVidas(vidasRestantes) {
        this.vidasActuales = Math.max(0, Math.min(this.maxVidas, vidasRestantes)); // Limita entre 0 y el máximo
        for (var i = 0; i < this.corazones.length; i++) { // Recorre todos los corazones
            this.corazones[i].setVisible(i < this.vidasActuales); // Muestra solo las vidas restantes
        }
    }
}