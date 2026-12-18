class Enemies {
    constructor(escena, jugador, map, nombreCapaEnemigos, animKey, gestorVidas, velocidadImpulso = 600, velocidadPlaneo = 35) {

        //====================================================================
        //======================== GRUPO Y CAPA TILED ========================
        //====================================================================

        // Guardamos la referencia a la escena para acceder a físicas, mundo y colisiones
        this.escena = escena;

        // Contador de muertes de Lua
        this.muertes = 0;

        // Evita contar varias muertes por un mismo contacto
        this.invulnerable = false;



        // Velocidad durante el golpe de bombeo (en px/s) y durante el planeo suave entre bombeos
        this.velocidadImpulso = velocidadImpulso;
        this.velocidadPlaneo = velocidadPlaneo;

        // Grupo físico sin gravedad y sin desplazamiento al chocar contra Lua
        this.grupo = this.escena.physics.add.group({ allowGravity: false, immovable: true });

        // Buscamos la capa de objetos de enemigos en el mapa de Tiled
        const capaEnemigos = map.getObjectLayer(nombreCapaEnemigos);

        if (capaEnemigos && capaEnemigos.objects) {
            // Desplazamientos (offset) configurados en la capa de Tiled, si existen
            const ox = capaEnemigos.offsetX || 0;
            const oy = capaEnemigos.offsetY || 0;

            capaEnemigos.objects.forEach((obj) => {
                //============================================================
                //==================== CREACIÓN Y ALINEACIÓN =================
                //============================================================

                // Creamos la medusa en el grupo aplicando el offset de la capa
                const enemy = this.grupo.create(obj.x + ox, obj.y + oy, 'enemy');

                // Alineamos el origen a (0, 1) para que coincida con los objetos tile de Tiled
                enemy.setOrigin(0, 1);

                // Reproducimos la animación de bombeo con un pequeño desfase inicial para que no bombeen todas a la vez
                enemy.play({ key: animKey, startFrame: Phaser.Math.Between(0, 5) });

                //============================================================
                //==================== PROPIEDADES Y DATOS ===================
                //============================================================

                // Guardamos el nombre del objeto y sus propiedades personalizadas de Tiled
                enemy.setData('nombre', obj.name);

                if (obj.properties) {
                    obj.properties.forEach((prop) => enemy.setData(prop.name, prop.value));
                }

                // Elegimos dirección vertical inicial al azar (-1 sube, 1 baja) y la guardamos en el sprite
                const dirY = Phaser.Math.RND.pick([-1, 1]);
                enemy.setData('dirY', dirY);

                //============================================================
                //================ HITBOX Y LÍMITES DE MUNDO ==================
                //============================================================

                if (enemy.body) {
                    // Sincronizamos el cuerpo físico tras cambiar el origen a (0, 1)
                    enemy.body.updateFromGameObject();

                    // Ajustamos el tamaño y desplazamiento de la caja de colisión
                    enemy.body.setSize(100, 170, false);
                    enemy.body.setOffset(12, 40);

                    // Colisiona con los límites activos del mundo (arriba, izq, der)
                    enemy.setCollideWorldBounds(true);
                    enemy.setVelocityY(dirY * this.velocidadPlaneo);
                }
            });
        }

        //====================================================================
        //======================= COLISIÓN CON JUGADOR =======================
        //====================================================================

        // Si Lua toca una medusa, reaparece en el spawn o último checkpoint activo
        this.escena.physics.add.overlap(jugador, this.grupo, (lua, enemy) => {
            // Comunico el impacto al gestor de vidas
            gestorVidas.recibirMuerte(lua);
        });
    }

    //========================================================================
    //====================== ACTUALIZACIÓN DE PATRULLA =======================
    //========================================================================

    actualizar() {
        // Obtenemos el límite inferior del mundo físico (el choque inferior del mundo está desactivado)
        const limiteInferior = this.escena.physics.world.bounds.bottom;

        this.grupo.getChildren().forEach((enemy) => {
            if (!enemy.body) return;

            // Recuperamos la dirección actual de patrulla (-1 sube, 1 baja)
            let dirY = enemy.getData('dirY') || 1;

            // Comprobamos rebotes en límite superior (bloqueado arriba) y límite inferior (base de la hitbox)
            if (enemy.body.blocked.up) {
                dirY = 1;
                enemy.setData('dirY', dirY);
            } else if (enemy.body.bottom >= limiteInferior) {
                enemy.y = limiteInferior;
                dirY = -1;
                enemy.setData('dirY', dirY);
            }

            // Calculamos la velocidad según el fotograma actual de la animación de bombeo
            const anim = enemy.anims.currentAnim;
            const frameActual = enemy.anims.currentFrame;
            let velocidadActual = this.velocidadPlaneo;

            if (anim && frameActual) {
                const totalFrames = anim.frames.length;
                const mitad = Math.ceil(totalFrames / 2);

                // Primera mitad del ciclo = golpe de bombeo; segunda mitad = planeo suave
                velocidadActual = frameActual.index > mitad ? this.velocidadImpulso : this.velocidadPlaneo;
            }

            // Aplicamos la velocidad modulada en la dirección vertical activa
            enemy.setVelocityY(dirY * velocidadActual);
        });
    }
}