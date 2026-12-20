//========================================================================================
//======================== FONDO PARALLAX - NIVEL 2 ======================================
//========================================================================================

function parallaxNivel2(scene, anchoNivel, altoNivel, map) {

    //------------------------------------------------------------------------------------
    // Dimensiones y creación de las 6 capas
    //------------------------------------------------------------------------------------

    var cam = scene.cameras.main; // Cámara principal de la escena
    var altoMapa = map?.heightInPixels || altoNivel || 1536; // Alto de referencia para escalar
    var anchoMapa = map?.widthInPixels || anchoNivel || 4096; // Ancho de referencia del nivel

    var capas = [
        ['bg5',  0.02, -60], // Cielo lejano (clave, factorX, profundidad)
        ['bg6',  0.12, -50], // Nubes lejanas
        ['bg7',  0.25, -40], // Nubes cercanas
        ['bg8',  0.45, -30], // Montañas lejanas
        ['bg9',  0.70, -20], // Montañas intermedias
        ['bg10', 0.92, -10]  // Árboles en primer plano de fondo
    ].map(function (cfg) {
        var img = scene.textures.get(cfg[0]).getSourceImage(); // Textura base cargada
        var altoOrig = img?.height || 540; // Alto original del fondo
        var anchoOrig = img?.width || altoOrig; // Ancho original del fondo
        var escala = altoMapa / altoOrig; // Escala vertical para cubrir el mapa
        var anchoBase = Math.max(Math.ceil(anchoMapa / escala) + 128, anchoOrig); // Margen para evitar recortes

        var sprite = scene.add.tileSprite(0, 0, anchoBase, altoOrig, cfg[0]).setOrigin(0).setScale(escala).setDepth(cfg[2]); // TileSprite repetible
        sprite.setTileScale?.(1, 1); // Mantiene muestreo fijo sin deriva de UVs

        return { sprite: sprite, factorX: cfg[1], escala: escala }; // Datos de la capa
    });

    //------------------------------------------------------------------------------------
    // Sincronización por fotograma
    //------------------------------------------------------------------------------------

    function actualizar() {
        var viewX = cam.worldView.x; // Borde izquierdo de la cámara
        capas.forEach(function (c) {
            c.sprite.setPosition(viewX, 0); // Mantiene cobertura en X y bloquea Y
            c.sprite.tilePositionX = (viewX * c.factorX) / c.escala; // Desplaza textura según profundidad
        });
    }

    actualizar(); // Posiciona capas al iniciar
    return { actualizar: actualizar }; // API para la escena
}