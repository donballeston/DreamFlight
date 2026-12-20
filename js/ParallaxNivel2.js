
//========================================================================================
//======================== FONDO PARALLAX - NIVEL 2 ======================================
//========================================================================================

// Crea las 6 capas de fondo del Nivel 2 (bg5 atrás, bg10 delante), sin parallax en Y
function parallaxNivel2(scene, anchoNivel, altoNivel, map) {

    //------------------------------------------------------------------------------------
    // Referencias de cámara y dimensiones base
    //------------------------------------------------------------------------------------

    var cam = scene.cameras.main; // Cámara principal de la escena
    var altoMapa = (map && map.heightInPixels) || altoNivel || 1536; // Alto de referencia para escalar los fondos
    var anchoMapa = (map && map.widthInPixels) || anchoNivel || 4096; // Ancho de referencia del nivel

    //------------------------------------------------------------------------------------
    // Configuración, creación y escalado de las 6 capas
    //------------------------------------------------------------------------------------

    var capas = [
        ['bg5',  0.02, -60], // Cielo lejano (clave, factorX, profundidad)
        ['bg6',  0.12, -50], // Nubes lejanas
        ['bg7',  0.25, -40], // Nubes cercanas
        ['bg8',  0.45, -30], // Montañas lejanas
        ['bg9',  0.70, -20], // Montañas intermedias
        ['bg10', 0.92, -10]  // Árboles en primer plano de fondo
    ].map(function (cfg) {

        var img = scene.textures.get(cfg[0]).getSourceImage(); // Textura original cargada en caché
        var altoOrig = (img && img.height) || 540; // Alto base (540 en tus BG)
        var anchoOrig = (img && img.width) || altoOrig; // Ancho propio de cada BG

        var escala = altoMapa / altoOrig; // Factor de escala para cubrir toda la altura del mapa
        var anchoBase = Math.max(Math.ceil(anchoMapa / escala) + 128, anchoOrig); // Margen extra para no recortar derecha

        var sprite = scene.add.tileSprite(0, 0, anchoBase, altoOrig, cfg[0]) // TileSprite repetible en horizontal
            .setOrigin(0, 0) // Ancla arriba a la izquierda
            .setScale(escala) // Escala uniforme sin deformar
            .setDepth(cfg[2]); // Orden de profundidad detrás del juego

        // Fija el muestreo interno del tile para evitar deriva de UVs al escalar el sprite
        if (typeof sprite.setTileScale === 'function') {
            sprite.setTileScale(1, 1);
        }

        return {
            sprite: sprite,
            factorX: cfg[1],
            escala: escala,
            anchoOrig: anchoOrig
        }; // Datos de cada capa
    });

    //------------------------------------------------------------------------------------
    // Sincronización con la vista actual en cada frame
    //------------------------------------------------------------------------------------

    function actualizar() {

        var viewX = cam.worldView.x; // Borde izquierdo actual de la cámara en el mundo

        capas.forEach(function (c) {

            c.sprite.x = viewX; // Mantiene la cobertura completa hasta el borde derecho
            c.sprite.y = 0; // Bloquea el eje Y para evitar parallax vertical

            // Calcula el desplazamiento en espacio de textura según la profundidad
            var tileX = (viewX * c.factorX) / c.escala;

            // Actualiza continuamente el desplazamiento para evitar saltos en las capas lejanas
            c.sprite.tilePositionX = tileX;
        });
    }

    //------------------------------------------------------------------------------------
    // Arranque inicial y devolución de API
    //------------------------------------------------------------------------------------

    actualizar(); // Posiciona todas las capas en el primer fotograma

    return {
        actualizar: actualizar
    }; // Expone el método de actualización a la escena
}
