//========================================================================================
//===================PARALLAX Y SCROLL CON TILESPRITE===================================
//========================================================================================

// Crea los 4 fondos con parallax según la cámara y scroll continuo en bg1 y bg3
function parallaxNivel(escena, ancho, alto) {
    //====================================================================
    //======================= FONDOS TILESPRITE ==========================
    //====================================================================

    // Creo los 4 fondos detrás del nivel
    var bg1 = escena.add.tileSprite(0, 0, ancho, alto, 'bg1').setOrigin(0, 0).setDepth(-10);
    var bg2 = escena.add.tileSprite(0, 0, ancho, alto, 'bg2').setOrigin(0, 0).setDepth(-9);
    var bg3 = escena.add.tileSprite(0, 0, ancho, alto, 'bg3').setOrigin(0, 0).setDepth(-8);
    var bg4 = escena.add.tileSprite(0, 0, ancho, alto, 'bg4').setOrigin(0, 0).setDepth(-7);

    //====================================================================
    //=================== PARÁMETROS DE PARALLAX Y SCROLL ================
    //====================================================================

    // Factor de parallax ligado a la cámara para cada fondo
    var parallaxBg1 = 0;
    var parallaxBg2 = -0.9;
    var parallaxBg3 = -0.01;
    var parallaxBg4 = -1.1;

    // Velocidad de scroll continuo para bg1 y bg3
    var scrollBg1 = -0.3;
    var scrollBg3 = -0.4;

    // Acumuladores del scroll continuo
    var avanceScrollBg1 = 1;
    var avanceScrollBg3 = 2;

    //====================================================================
    //=================== ACTUALIZACIÓN POR FOTOGRAMA ====================
    //====================================================================

    // Devuelvo actualizar() para ejecutar en cada fotograma
    return {
        actualizar: function () {
            // Leo el desplazamiento horizontal de la cámara
            var camaraX = escena.cameras.main.scrollX;

            // Avanzo el scroll continuo de bg1 y bg3
            avanceScrollBg1 -= scrollBg1;
            avanceScrollBg3 -= scrollBg3;

            // Actualizo la posición horizontal de cada fondo
            bg1.tilePositionX = (camaraX * parallaxBg1) + avanceScrollBg1;
            bg2.tilePositionX = camaraX * parallaxBg2;
            bg3.tilePositionX = (camaraX * parallaxBg3) + avanceScrollBg3;
            bg4.tilePositionX = camaraX * parallaxBg4;
        }
    };
}
