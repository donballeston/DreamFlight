//========================================================================================
//======================================== PICKUPS =======================================
//========================================================================================

class Pickups {
    //====================================================================
    //=========================== creación y colisión ====================
    //====================================================================

    constructor(escena, jugador, map, nombreCapa, animKey, vuelo, hud, victoria) {
        this.escena = escena; // Guarda la escena actual
        this.hud = hud; // Guarda el HUD
        this.guardadas = 0; // Auras confirmadas en el último checkpoint
        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true }); // Grupo físico sin gravedad

        var claveAnim = animKey || 'pickupAura'; // Clave por defecto para textura y animación
        this.asegurarAnimacion(escena, claveAnim); // Registra la animación si aún no existe

        var objetos = (map.getObjectLayer(nombreCapa)?.objects) || []; // Objetos de la capa en Tiled
        hud?.setTotalAureas(objetos.length); // Muestra el total en el HUD

        for (var i = 0; i < objetos.length; i++) {
            var item = this.grupo.create(objetos[i].x, objetos[i].y, claveAnim); // Crea el aura en su posición
            item.setData('guardada', false); // Marca si ya quedó consolidada en checkpoint
            item.setData('recogida', false); // Marca si se recogió en la tirada actual
            if (escena.anims.exists(claveAnim)) item.play(claveAnim); // Reproduce la animación del pickup
        }

        escena.physics.add.overlap(jugador, this.grupo, function (lua, aura) {
            if (aura.getData('recogida')) return; // Evita contarla dos veces
            aura.setData('recogida', true); // Marca como recogida
            vuelo?.recargar(); // Recarga el vuelo de Lua
            hud?.sumarAurea(1); // Suma 1 al marcador
            aura.disableBody(true, true); // Oculta sin destruir para poder restaurar
            if (hud && hud.totalAureas > 0 && hud.aureas >= hud.totalAureas) victoria?.desbloquear(); // Desbloquea la meta al completar
        });
    }

    //====================================================================
    //=========================== animaciones ============================
    //====================================================================

    asegurarAnimacion(escena, claveAnim) {
        var key = claveAnim || 'pickupAura'; // Resuelve la clave final de animación
        if (!escena || !escena.anims || escena.anims.exists(key)) return; // Evita duplicados o fallos sin manager

        escena.anims.create({
            key: key, // Nombre de la animación
            frames: escena.anims.generateFrameNames(key, {
                prefix: 'pickup_aura', // Prefijo de frames dentro del atlas
                suffix: '.png', // Extensión de cada frame
                start: 0, // Primer frame
                end: 11 // Último frame
            }),
            frameRate: 10, // Velocidad en FPS
            repeat: -1 // Bucle infinito
        });
    }

    //====================================================================
    //=========================== guardado y restauración ================
    //====================================================================

    guardarCheckpoint() {
        var items = this.grupo.getChildren(); // Obtiene todas las auras
        for (var i = 0; i < items.length; i++) {
            if (items[i].getData('recogida')) items[i].setData('guardada', true); // Consolida lo recogido hasta aquí
        }
        this.guardadas = this.hud.aureas; // Guarda el contador actual del HUD
    }

    restaurar() {
        var items = this.grupo.getChildren(); // Obtiene todas las auras
        for (var i = 0; i < items.length; i++) {
            var guardada = items[i].getData('guardada'); // Comprueba si venía guardada
            items[i].setData('recogida', guardada); // Restaura estado de recogida
            if (guardada) items[i].disableBody(true, true); // Mantiene ocultas las ya guardadas
            else items[i].enableBody(true, items[i].x, items[i].y, true, true); // Reactiva las pendientes
        }
        this.hud.aureas = this.guardadas; // Devuelve el HUD al valor guardado
        this.hud.actualizarTexto?.(); // Refresca el texto si existe
    }
}