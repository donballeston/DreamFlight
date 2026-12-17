//========================================================================================
//=========================== HUD DE ÁUREAS Y ESTADO ===================================
//========================================================================================

// Defino la clase HUD para mostrar las áureas en pantalla
class HUD {
    //====================================================================
    //=========================== CONFIGURACIÓN ==========================
    //====================================================================

    // Recibo la escena, el total de áureas y la posición (x, y)
    constructor(escena, totalAureas, x, y) {
        // Guardo la referencia a la escena
        this.escena = escena;
        // Guardo el total de áureas del nivel
        this.totalAureas = totalAureas;
        // Inicio el contador de áureas en 0
        this.aureas = 0;

        //================================================================
        //======================= ELEMENTOS VISUALES =====================
        //================================================================

        // Creo el texto fijo a la cámara por encima del nivel
        this.textoAureas = escena.add.text(x, y, this.formatearTexto(), {
            fontFamily: 'monospace', // Fuente monoespaciada
            fontSize: '28px', // Tamaño de texto
            color: '#fff3a1', // Color del texto
            stroke: '#000000', // Color del borde
            strokeThickness: 5 // Grosor del borde
        });
        // Coloco el origen a la izquierda y centrado en vertical
        this.textoAureas.setOrigin(0, 0.5);
        // Fijo el texto a la cámara
        this.textoAureas.setScrollFactor(0);
        // Pongo el texto por delante de los elementos del nivel
        this.textoAureas.setDepth(100);
    }

    //====================================================================
    //=========================== LÓGICA DE ÁUREAS =======================
    //====================================================================

    // Formatea el texto con o sin el total de áureas
    formatearTexto() {
        // Si hay total mayor que 0, devuelvo recogidas/total
        if (this.totalAureas > 0) {
            return this.aureas + '/' + this.totalAureas;
        }
        // Si no hay total, devuelvo solo el número de áureas
        return '' + this.aureas;
    }

    // Suma áureas al contador y actualiza el texto
    sumarAurea(cantidad) {
        // Sumo la cantidad indicada (o 1 por defecto)
        this.aureas += (cantidad || 1);
        // Actualizo el texto en pantalla
        this.textoAureas.setText(this.formatearTexto());
    }

    // Reinicia el contador a 0 y actualiza el texto
    resetear() {
        // Pongo las áureas a 0
        this.aureas = 0;
        // Actualizo el texto en pantalla
        this.textoAureas.setText(this.formatearTexto());
    }
}