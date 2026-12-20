//========================================================================================
//=========================== HUD DE ÁUREAS Y VIDAS =====================================
//========================================================================================

class HUD {

    //------------------------------------------------------------------------------------
    // Construcción y escalado
    //------------------------------------------------------------------------------------

    constructor(escena, totalAureas, x, y, maxVidas) {
        this.escena = escena; // Escena actual
        this.totalAureas = totalAureas || 0; // Total áureas
        this.aureas = 0; // Recogidas
        this.x = x || 20; // Margen X
        this.y = y || 20; // Margen Y
        this.maxVidas = maxVidas || 5; // Vidas máximas
        this.vidasActuales = this.maxVidas; // Vidas actuales

        var zoom = escena.cameras.main.zoom; // Zoom cámara
        var escalaIcono = 0.25 / zoom; // Escala iconos
        var escalaTexto = 1 / zoom; // Escala texto

        var posPuntos = this.calcularPosicion(this.x, this.y + 45); // Posición marcador
        this.iconoAura = escena.add.image(posPuntos.x, posPuntos.y, 'aura').setOrigin(0, 0.5).setScrollFactor(0).setDepth(100).setScale(escalaIcono); // Icono áurea
        this.textoAureas = escena.add.text(posPuntos.x + this.iconoAura.displayWidth + (12 / zoom), posPuntos.y, this.formatearTexto(), {
            fontFamily: 'monospace', fontSize: '28px', color: '#fff3a1', stroke: '#000000', strokeThickness: 5 // Estilo marcador
        }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(100).setScale(escalaTexto); // Texto marcador

        var posCorazones = this.calcularPosicion(this.x, this.y + 90); // Fila corazones
        var separacion = (128 * escalaIcono) + (8 / zoom); // Espaciado
        this.corazones = []; // Array vidas

        for (var i = 0; i < this.maxVidas; i++) {
            this.corazones.push(escena.add.image(posCorazones.x + (i * separacion), posCorazones.y, 'corazon').setOrigin(0, 0.5).setScrollFactor(0).setDepth(100).setScale(escalaIcono)); // Crea corazón
        }
    }

    //------------------------------------------------------------------------------------
    // Coordenadas y contador
    //------------------------------------------------------------------------------------

    calcularPosicion(pantallaX, pantallaY) {
        var cam = this.escena.cameras.main; // Cámara activa
        return { x: cam.width / 2 + (pantallaX - cam.width / 2) / cam.zoom, y: cam.height / 2 + (pantallaY - cam.height / 2) / cam.zoom }; // Ajuste zoom
    }

    formatearTexto() {
        return this.aureas + '/' + this.totalAureas; // Formato contador
    }

    setTotalAureas(total) {
        this.totalAureas = total; // Fija total
        this.textoAureas.setText(this.formatearTexto()); // Refresca texto
    }

    sumarAurea(cantidad = 1) {
        this.aureas += cantidad; // Suma áureas
        this.textoAureas.setText(this.formatearTexto()); // Refresca texto
    }

    resetear() {
        this.aureas = 0; // Reinicia contador
        this.textoAureas.setText(this.formatearTexto()); // Refresca texto
    }

    actualizarVidas(vidasRestantes) {
        this.vidasActuales = Math.max(0, Math.min(this.maxVidas, vidasRestantes)); // Limita rango
        for (var i = 0; i < this.corazones.length; i++) this.corazones[i].setVisible(i < this.vidasActuales); // Muestra/oculta vidas
    }
}