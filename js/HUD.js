//========================================================================================
//=========================== HUD DE ÁUREAS Y ESTADO ===================================
//========================================================================================

// Define la clase HUD para mostrar y actualizar el contador de áureas en pantalla
class HUD {
    // Inicializa el HUD con la escena, total de áureas y posición deseada en pantalla
    constructor(escena, totalAureas = 0, pantallaX = 20, pantallaY = 64) {
        //====================================================================
        //=========================== CONFIGURACIÓN ==========================
        //====================================================================

        // Guarda la referencia a la escena para crear elementos de interfaz
        this.escena = escena;
        // Guarda la cantidad total de áureas del nivel (0 muestra solo las recogidas)
        this.totalAureas = totalAureas;
        // Inicializa el contador de áureas recogidas a cero
        this.aureas = 0;

        //====================================================================
        //======================= ELEMENTOS VISUALES =========================
        //====================================================================

        // Obtiene la cámara principal de la escena
        const cam = this.escena.cameras.main;
        // Obtiene el factor de zoom actual o 1 por defecto
        const zoom = cam.zoom || 1;
        // Calcula el centro horizontal y vertical de la cámara
        const centroX = cam.width / 2;
        const centroY = cam.height / 2;

        // Convierte la posición en pantalla a coordenadas compatibles con scrollFactor(0) y zoom
        const textoX = centroX + (pantallaX - centroX) / zoom;
        const textoY = centroY + (pantallaY - centroY) / zoom;

        // Crea el texto del contador de áureas fijo a cámara y por encima del nivel
        this.textoAureas = escena.add.text(textoX, textoY, this.formatearTexto(), {
            fontFamily: 'monospace',
            fontSize: '28px',
            color: '#fff3a1',
            stroke: '#000000',
            strokeThickness: 5
        })
            .setOrigin(0, 0.5)
            .setScale(1 / zoom)
            .setScrollFactor(0)
            .setDepth(100);
    }

    //========================================================================
    //=========================== LÓGICA DE ÁUREAS ===========================
    //========================================================================

    // Devuelve el texto formateado con o sin el total de áureas del nivel
    formatearTexto() {
        return this.totalAureas > 0 ? `${this.aureas}/${this.totalAureas}` : `${this.aureas}`;
    }

    // Suma áureas al contador actual y refresca el texto en pantalla
    sumarAurea(cantidad = 1) {
        // Incrementa el número de áureas recogidas
        this.aureas += cantidad;
        // Actualiza el contenido visual del texto
        this.textoAureas.setText(this.formatearTexto());
    }

    // Reinicia el contador de áureas a cero y actualiza el texto en pantalla
    resetear() {
        // Restablece el contador a cero
        this.aureas = 0;
        // Refresca el texto mostrado en el HUD
        this.textoAureas.setText(this.formatearTexto());
    }
}