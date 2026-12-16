//========================================================================================
//=========================== PUNTO DE VICTORIA (TILED) ==================================
//========================================================================================

class Victoria {
    constructor(escena, jugador, map, nombreCapa = 'win', nombreObjeto = 'win', onVictoria = null) {
        //====================================================================
        //=========================== CONFIGURACIÓN ==========================
        //====================================================================

        // Guardamos la referencia a la escena para crear el sensor físico y gestionar la victoria
        this.escena = escena;

        // Callback opcional por si quieres ejecutar lógica externa al llegar a la meta
        this.onVictoria = onVictoria;

        // Evita que la victoria se active repetidamente en fotogramas consecutivos
        this.completado = false;

        //====================================================================
        //====================== SENSOR DESDE TILED ==========================
        //====================================================================

        // Buscamos la capa de objetos indicada en Tiled (por defecto 'win')
        const capa = map.getObjectLayer(nombreCapa);
        if (!capa || !capa.objects || capa.objects.length === 0) {
            return;
        }

        // Buscamos el objeto llamado 'win' (o usamos el primero de la capa si no coincide el nombre)
        const objWin = capa.objects.find((obj) => obj.name === nombreObjeto) || capa.objects[0];
        if (!objWin) {
            return;
        }

        // En Tiled los objetos rectángulo tienen (x, y) en su esquina superior izquierda; si es punto sin tamaño, usamos un área base
        const ancho = objWin.width && objWin.width > 0 ? objWin.width : 64;
        const alto = objWin.height && objWin.height > 0 ? objWin.height : 64;
        const centroX = objWin.x + ancho / 2;
        const centroY = objWin.y + alto / 2;

        // Creamos una zona invisible centrada en el punto/área de victoria y le asignamos cuerpo estático
        this.zona = escena.add.zone(centroX, centroY, ancho, alto);
        escena.physics.add.existing(this.zona, true);

        // Copiamos propiedades personalizadas de Tiled al objeto por si defines siguienteEscena, mensaje, etc.
        this.propiedades = {};
        if (objWin.properties) {
            objWin.properties.forEach((prop) => {
                this.propiedades[prop.name] = prop.value;
            });
        }

        //====================================================================
        //======================== DETECCIÓN CON LUA =========================
        //====================================================================

        // Detectamos cuando Lua entra en contacto o se solapa con el punto de victoria
        escena.physics.add.overlap(jugador, this.zona, () => {
            this.activarVictoria();
        });
    }

    //========================================================================
    //======================== LÓGICA DE VICTORIA ============================
    //========================================================================

    activarVictoria() {
        // Si ya se activó antes, salimos para no repetirlo
        if (this.completado) {
            return;
        }

        this.completado = true;

        // Si se pasó una función personalizada al instanciar Victoria, la ejecutamos
        if (typeof this.onVictoria === 'function') {
            this.onVictoria(this.propiedades);
            return;
        }

        // Comportamiento por defecto: si Tiled trae propiedad 'siguienteEscena', saltamos a ella; si no, lo dejamos registrado
        if (this.propiedades.siguienteEscena) {
            this.escena.scene.start(this.propiedades.siguienteEscena);
        }
    }
}