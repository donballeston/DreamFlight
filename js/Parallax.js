// Defino la función ParallaxFondo para crear capas de fondo y moverlas con cámara y scroll automático
function ParallaxFondo(escena, clavesTexturas, opciones) {
    // Obtengo el ancho del escenario desde las opciones
    const anchoEscenario = opciones.ancho;
    // Obtengo el alto del escenario desde las opciones
    const altoEscenario = opciones.alto;
    // Guardo los factores de movimiento de cámara por capa
    const factoresCamara = opciones.velocidades;
    // Guardo la velocidad de scroll automático de la capa 0
    const velocidadScrollBg1 = opciones.scrollBg1 || 0;
    // Guardo la velocidad de scroll automático de la capa 2
    const velocidadScrollBg3 = opciones.scrollBg3 || 0;
    // Guardo la profundidad base de dibujo para el fondo
    const profundidadBase = opciones.depth;
    // Creo el array donde guardaré cada capa configurada
    const capas = [];
    // Recorro cada clave de textura para crear su TileSprite
    clavesTexturas.forEach((clave, indice) => {
        // Leo el alto original de la imagen cargada
        const altoOriginal = escena.textures.get(clave).getSourceImage().height;
        // Calculo la escala para ajustar la imagen al alto del escenario
        const escala = altoEscenario / altoOriginal;
        // Creo el TileSprite cubriendo todo el escenario desde (0, 0)
        const spriteFondo = escena.add.tileSprite(0, 0, anchoEscenario, altoEscenario, clave).setOrigin(0, 0);
        // Coloco la capa en su profundidad correspondiente
        spriteFondo.setDepth(profundidadBase + indice);
        // Escalo el patrón de textura de forma uniforme
        spriteFondo.setTileScale(escala, escala);
        // Guardo el sprite y sus parámetros de desplazamiento
        capas.push({ sprite: spriteFondo, indice, factorCamara: factoresCamara[indice], escala, scrollAuto: 0 });
    });
    // Devuelvo el controlador con las capas y el método actualizar
    return {
        // Expongo el array de capas
        capas,
        // Actualizo el desplazamiento de cada capa en cada fotograma
        actualizar(delta) {
            // Leo el desplazamiento horizontal actual de la cámara
            const camaraX = escena.cameras.main.scrollX;
            // Normalizo delta respecto a 60 FPS
            const factorTiempo = delta / 16.666;
            // Recorro todas las capas para actualizar tilePositionX
            capas.forEach((capa) => {
                // Calculo el desplazamiento por movimiento de cámara
                const desplazamientoCamara = (camaraX * capa.factorCamara) / capa.escala;
                // Si es la capa 0, sumo su scroll automático propio
                if (capa.indice === 0) {
                    // Acumulo el avance automático de bg1
                    capa.scrollAuto += (velocidadScrollBg1 * factorTiempo) / capa.escala;
                    // Aplico cámara más scroll automático en X
                    capa.sprite.tilePositionX = desplazamientoCamara + capa.scrollAuto;
                // Si es la capa 2, sumo su scroll automático propio
                } else if (capa.indice === 2) {
                    // Acumulo el avance automático de bg3
                    capa.scrollAuto += (velocidadScrollBg3 * factorTiempo) / capa.escala;
                    // Aplico cámara más scroll automático en X
                    capa.sprite.tilePositionX = desplazamientoCamara + capa.scrollAuto;
                // Para las demás capas, aplico solo el movimiento de cámara
                } else {
                    // Aplico el desplazamiento de cámara en X
                    capa.sprite.tilePositionX = desplazamientoCamara;
                }
            });
        }
    };
}