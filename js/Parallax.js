//========================================================================================
//=================== PARALLAX Y SCROLL CON TILESPRITE ===================================
//========================================================================================

function parallaxNivel(escena, ancho, alto) {
    //------------------------------------------------------------------------------------
    // Capas y parámetros
    //------------------------------------------------------------------------------------

    var bg1 = escena.add.tileSprite(0, 0, ancho, alto, 'bg1').setOrigin(0).setDepth(-10); // Capa 1
    var bg2 = escena.add.tileSprite(0, 0, ancho, alto, 'bg2').setOrigin(0).setDepth(-9); // Capa 2
    var bg3 = escena.add.tileSprite(0, 0, ancho, alto, 'bg3').setOrigin(0).setDepth(-8); // Capa 3
    var bg4 = escena.add.tileSprite(0, 0, ancho, alto, 'bg4').setOrigin(0).setDepth(-7); // Capa 4

    var avanceScrollBg1 = 1; // Acumulador bg1
    var avanceScrollBg3 = 2; // Acumulador bg3

    //------------------------------------------------------------------------------------
    // Actualización por fotograma
    //------------------------------------------------------------------------------------

    return {
        actualizar: function () {
            var camaraX = escena.cameras.main.scrollX; // Scroll cámara
            avanceScrollBg1 += 0.3; // Scroll continuo bg1
            avanceScrollBg3 += 0.4; // Scroll continuo bg3

            bg1.tilePositionX = avanceScrollBg1; // Parallax 0 + scroll
            bg2.tilePositionX = camaraX * -0.9; // Parallax bg2
            bg3.tilePositionX = (camaraX * -0.01) + avanceScrollBg3; // Parallax + scroll bg3
            bg4.tilePositionX = camaraX * -1.1; // Parallax bg4
        }
    };
}