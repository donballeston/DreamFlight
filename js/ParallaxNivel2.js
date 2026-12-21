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

    var configuracion = [
        ['bg5',  0.02, -60], // Cielo lejano
        ['bg6',  0.12, -50], // Nubes lejanas
        ['bg7',  0.25, -40], // Nubes cercanas
        ['bg8',  0.45, -30], // Montañas lejanas
        ['bg9',  0.70, -20], // Montañas intermedias
        ['bg10', 0.92, -10]  // Árboles de fondo
    ];

    var capas = []; // Sprites y factores listos para actualizar
    for (var i = 0; i < configuracion.length; i++) {
        var cfg = configuracion[i]; // [clave, factorX, depth]
        var img = scene.textures.get(cfg[0]).getSourceImage(); // Textura cargada

        var altoOrig = img?.height || 540; // Alto original
        var anchoOrig = img?.width || altoOrig; // Ancho original
        var escala = altoMapa / altoOrig; // Escala vertical al mapa
        var anchoBase = Math.max(Math.ceil(anchoMapa / escala) + 128, anchoOrig); // Margen anti-recorte

        var sprite = scene.add.tileSprite(0, 0, anchoBase, altoOrig, cfg[0])
            .setOrigin(0)
            .setScale(escala)
            .setDepth(cfg[2]);
        sprite.setTileScale?.(1, 1); // Fija muestreo sin deriva

        capas.push({ sprite: sprite, factorX: cfg[1], escala: escala });
    }

    //------------------------------------------------------------------------------------
    // Sincronización por fotograma
    //------------------------------------------------------------------------------------

    function actualizar() {
        var viewX = cam.worldView.x; // Borde izquierdo visible
        for (var i = 0; i < capas.length; i++) {
            var capa = capas[i];
            capa.sprite.setPosition(viewX, 0); // Ancla cobertura en X
            capa.sprite.tilePositionX = (viewX * capa.factorX) / capa.escala; // Desplaza según profundidad
        }
    }

    actualizar(); // Posición inicial
    return { actualizar: actualizar };
}