//========================================================================================
//======================================== PICKUPS =======================================
//========================================================================================

class Pickups {

    //------------------------------------------------------------------------------------
    // Constructor: prepara grupo, animación, objetos de Tiled y colisión
    //------------------------------------------------------------------------------------

    constructor(escena, jugador, map, nombreCapa, animKey, vuelo, hud) {
        this.escena = escena; // Escena actual
        this.hud = hud; // HUD de puntuación
        this.guardadas = 0; // Auras confirmadas en checkpoint
        this.grupo = escena.physics.add.group({ allowGravity: false, immovable: true }); // Grupo físico estático

        var claveAnim = animKey || 'pickupAura'; // Clave por defecto
        this.asegurarAnimacion(escena, claveAnim); // Registra animación si no existe
        this.crearObjetosTiled(escena, map, nombreCapa, claveAnim); // Instancia pickups desde Tiled
        this.configurarRecogida(escena, jugador, vuelo, hud); // Conecta overlap y sonido
    }

    //------------------------------------------------------------------------------------
    // 1. Animación y objetos desde Tiled
    //------------------------------------------------------------------------------------

    asegurarAnimacion(escena, claveAnim) {
        var key = claveAnim || 'pickupAura'; // Clave final
        if (!escena?.anims || escena.anims.exists(key)) return; // Evita duplicados

        escena.anims.create({
            key: key, // Identificador animación
            frames: escena.anims.generateFrameNames(key, { prefix: 'pickup_aura', suffix: '.png', start: 0, end: 11 }), // Frames del atlas
            frameRate: 10, // Velocidad FPS
            repeat: -1 // Bucle infinito
        });
    }

    crearObjetosTiled(escena, map, nombreCapa, claveAnim) {
        var objetos = map.getObjectLayer(nombreCapa)?.objects || []; // Objetos de Tiled
        this.hud?.setTotalAureas(objetos.length); // Sincroniza total en HUD

        for (var i = 0; i < objetos.length; i++) {
            var item = this.grupo.create(objetos[i].x, objetos[i].y, claveAnim); // Crea el pickup
            item.setData('guardada', false).setData('recogida', false); // Estados iniciales
            if (escena.anims.exists(claveAnim)) item.play(claveAnim); // Inicia animación en bucle
        }
    }

    //------------------------------------------------------------------------------------
    // 2. Recogida y audio
    //------------------------------------------------------------------------------------

    configurarRecogida(escena, jugador, vuelo, hud) {
        var self = this; // Referencia a Pickups dentro del callback

        escena.physics.add.overlap(jugador, this.grupo, function (lua, aura) {
            if (aura.getData('recogida')) return; // Evita doble conteo
            aura.setData('recogida', true); // Marca recogida

            if (self.escena.cache.audio.exists('pickup_aura')) {
                self.escena.sound.play('pickup_aura', { volume: 1 }); // Reproduce SFX
            }

            vuelo?.recargar(); // Recarga vuelo de Lua
            hud?.sumarAurea(1); // Suma al marcador
            aura.disableBody(true, true); // Oculta para restaurar en checkpoint
        });
    }

    //------------------------------------------------------------------------------------
    // 3. Checkpoints
    //------------------------------------------------------------------------------------

    guardarCheckpoint() {
        this.grupo.getChildren().forEach(function (item) {
            if (item.getData('recogida')) item.setData('guardada', true); // Consolida recogidas
        });
        this.guardadas = this.hud.aureas; // Guarda contador actual
    }

    restaurar() {
        this.grupo.getChildren().forEach(function (item) {
            var guardada = item.getData('guardada'); // Estado consolidado
            item.setData('recogida', guardada); // Restaura marca
            if (guardada) item.disableBody(true, true); // Mantiene ocultas las guardadas
            else item.enableBody(true, item.x, item.y, true, true); // Reactiva pendientes
        });
        this.hud.aureas = this.guardadas; // Restaura marcador
        if (this.hud.textoAureas) this.hud.textoAureas.setText(this.hud.aureas + '/' + this.hud.totalAureas); // Refresca texto
    }
}