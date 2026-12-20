//========================================================================================
//======================================== PICKUPS =======================================
//========================================================================================

class Pickups {

    //------------------------------------------------------------------------------------
    // Creación del grupo, animación y colisiones
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, map, nombreCapa, animKey, vuelo, hud) {
        this.escena = escena; // Guarda la escena actual
        this.hud = hud; // Guarda la referencia al HUD
        this.guardadas = 0; // Guarda el contador consolidado en el último checkpoint
        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true }); // Grupo físico sin gravedad ni empuje

        var claveAnim = animKey || 'pickupAura'; // Clave por defecto de textura y animación
        this.asegurarAnimacion(escena, claveAnim); // Registra la animación si aún no existe

        var objetos = map.getObjectLayer(nombreCapa)?.objects || []; // Lee las posiciones de pickups desde Tiled
        hud?.setTotalAureas(objetos.length); // Sincroniza el total de áureas en el HUD

        for (var i = 0; i < objetos.length; i++) {
            var item = this.grupo.create(objetos[i].x, objetos[i].y, claveAnim); // Crea cada pickup en su coordenada
            item.setData('guardada', false); // Marca si ya quedó confirmada en un checkpoint
            item.setData('recogida', false); // Marca si ya se recogió en la tirada actual
            if (escena.anims.exists(claveAnim)) item.play(claveAnim); // Inicia la animación en bucle
        }

        escena.physics.add.overlap(jugador, this.grupo, function (lua, aura) {
            if (aura.getData('recogida')) return; // Evita sumar dos veces el mismo pickup
            aura.setData('recogida', true); // Marca el pickup como recogido
            vuelo?.recargar(); // Recarga el impulso de vuelo de Lua
            hud?.sumarAurea(1); // Incrementa el marcador del HUD
            aura.disableBody(true, true); // Oculta el pickup sin destruirlo para poder restaurarlo
        });
    }

    //------------------------------------------------------------------------------------
    // Registro de animación
    //------------------------------------------------------------------------------------

    asegurarAnimacion(escena, claveAnim) {
        var key = claveAnim || 'pickupAura'; // Resuelve la clave final
        if (!escena?.anims || escena.anims.exists(key)) return; // Evita duplicados o fallos sin manager

        escena.anims.create({
            key: key, // Nombre de la animación
            frames: escena.anims.generateFrameNames(key, {
                prefix: 'pickup_aura', // Prefijo de los frames en el atlas
                suffix: '.png', // Extensión de cada frame
                start: 0, // Primer fotograma
                end: 11 // Último fotograma
            }),
            frameRate: 10, // Velocidad en FPS
            repeat: -1 // Repetición infinita
        });
    }

    //------------------------------------------------------------------------------------
    // Guardado y restauración en checkpoints
    //------------------------------------------------------------------------------------

    guardarCheckpoint() {
        var items = this.grupo.getChildren(); // Recupera todos los pickups del nivel
        for (var i = 0; i < items.length; i++) {
            if (items[i].getData('recogida')) items[i].setData('guardada', true); // Consolida los recogidos hasta el checkpoint
        }
        this.guardadas = this.hud.aureas; // Guarda el valor actual del marcador
    }

    restaurar() {
        var items = this.grupo.getChildren(); // Recupera todos los pickups del nivel
        for (var i = 0; i < items.length; i++) {
            var guardada = items[i].getData('guardada'); // Comprueba si el pickup ya estaba consolidado
            items[i].setData('recogida', guardada); // Restaura el estado de recogida
            if (guardada) items[i].disableBody(true, true); // Mantiene ocultos los ya guardados
            else items[i].enableBody(true, items[i].x, items[i].y, true, true); // Reactiva los pendientes
        }
        this.hud.aureas = this.guardadas; // Devuelve el marcador al valor guardado
        this.hud.actualizarTexto?.(); // Refresca el texto del HUD si existe
    }
}