// CASO PRÁCTICO 1: JUEGO DE MARIO - PLATAFORMAS
class MarioGame {
    constructor() {
        this.score = 0;
        this.gameConfig = {
            type: Phaser.AUTO,
            width: 800,
            height: 600,
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { y: 300 },
                    debug: false
                }
            },
            scene: {
                preload: this.preload.bind(this),
                create: this.create.bind(this),
                update: this.update.bind(this)
            }
        };
        this.game = null;
        this.player = null;
        this.platforms = null;
        this.coins = null;
        this.cursors = null;
        this.scoreText = null;
        this.gameActive = true;
    }

    // 1. PRELOAD: Carga de Assets (vacío porque crearemos las texturas en create)
    preload() {
        console.log('Preparando juego Mario...');
    }

    // 2. CREATE: Construcción del Entorno
    create() {
        console.log('Creando escena del juego Mario...');
        
        // Crear gráficos para plataformas (suelo y plataformas flotantes)
        this.make.graphics({ x: 0, y: 0, add: false })
            .fillStyle(0x2d5016, 1)
            .fillRect(0, 0, 800, 32)
            .generateTexture('platform-ground', 800, 32)
            .destroy();

        // Plataformas pequeñas
        this.make.graphics({ x: 0, y: 0, add: false })
            .fillStyle(0x4a7023, 1)
            .fillRect(0, 0, 200, 24)
            .generateTexture('platform-small', 200, 24)
            .destroy();

        // Personaje (sprite simple)
        this.make.graphics({ x: 0, y: 0, add: false })
            .fillStyle(0xff0000, 1)
            .fillRect(0, 0, 32, 48)
            .fillStyle(0xffcc00, 1)
            .fillRect(8, 8, 16, 16)
            .generateTexture('player', 32, 48)
            .destroy();

        // Monedas
        this.make.graphics({ x: 0, y: 0, add: false })
            .fillStyle(0xffff00, 1)
            .fillCircle(8, 8, 8)
            .generateTexture('coin', 16, 16)
            .destroy();

        // Crear grupo estático de plataformas
        this.platforms = this.physics.add.staticGroup();

        // Plataforma del suelo
        this.platforms.create(400, 568, 'platform-ground');

        // Plataformas flotantes a diferentes alturas
        this.platforms.create(600, 400, 'platform-small');
        this.platforms.create(50, 250, 'platform-small');
        this.platforms.create(750, 220, 'platform-small');
        this.platforms.create(300, 320, 'platform-small');

        // 3. CONTROL DEL HÉROE: Crear el jugador con físicas dinámicas
        this.player = this.physics.add.sprite(100, 450, 'player');
        this.player.setBounce(0.2);
        this.player.setCollideWorldBounds(true);

        // Crear animaciones del jugador
        this.createPlayerAnimations();

        // Configurar colisiones entre jugador y plataformas
        this.physics.add.collider(this.player, this.platforms);

        // Configurar controles del teclado
        this.cursors = this.input.keyboard.createCursorKeys();

        // 5. EFECTO OVERLAP Y SISTEMA DE PUNTUACIÓN: Crear monedas
        this.coins = this.physics.add.group({
            key: 'coin',
            repeat: 12,
            setXY: { x: 75, y: 0, stepX: 70 }
        });

        this.coins.children.entries.forEach((coin, index) => {
            const randomY = Phaser.Math.Between(100, 500);
            coin.y = randomY;
            coin.setBounce(Phaser.Math.FloatBetween(0.2, 0.4));
            coin.setCollideWorldBounds(true);
        });

        // Colisión entre monedas y plataformas
        this.physics.add.collider(this.coins, this.platforms);

        // Detector de overlap (colisión suave) para recoger monedas
        this.physics.add.overlap(this.player, this.coins, this.collectCoin, null, this);

        // Crear texto de puntuación
        this.scoreText = this.add.text(16, 16, 'Puntuación: 0', {
            fontSize: '32px',
            fill: '#fff',
            fontStyle: 'bold'
        });
        this.scoreText.setScrollFactor(0);
        this.scoreText.setDepth(100);

        // Fondo de color
        this.cameras.main.setBackgroundColor(0x87ceeb);
    }

    // Crear animaciones del jugador
    createPlayerAnimations() {
        // Animación de reposo (simplemente parado)
        if (!this.anims.exists('idle')) {
            this.anims.create({
                key: 'idle',
                frames: this.anims.generateFrameNumbers('player', { start: 0, end: 0 }),
                frameRate: 10,
                repeat: -1
            });
        }
    }

    // Función para recoger monedas
    collectCoin(player, coin) {
        if (!this.gameActive) return;

        // Desactivar la moneda
        coin.disableBody(true, true);

        // Sumar puntos
        this.score += 10;

        // Actualizar texto de puntuación
        this.scoreText.setText('Puntuación: ' + this.score);

        console.log('¡Moneda recolectada! Puntuación total: ' + this.score);

        // Efecto visual: crear una pequeña explosión de partículas
        this.createCoinEffect(coin.x, coin.y);

        // Verificar victoria
        if (this.coins.children.entries.length === 0) {
            this.winGame();
        }
    }

    // Efecto visual al recoger moneda
    createCoinEffect(x, y) {
        const particles = this.add.particles(0xffff00);
        const emitter = particles.createEmitter({
            speed: { min: -200, max: 200 },
            angle: { min: 240, max: 300 },
            scale: { start: 1, end: 0 },
            lifespan: 600,
            emitZone: {
                source: new Phaser.Geom.Circle(0, 0, 10)
            }
        });
        emitter.explode(10, x, y);
    }

    // Función de victoria
    winGame() {
        this.gameActive = false;
        this.physics.pause();

        const winText = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2,
            '¡GANASTE!\nPuntuación Final: ' + this.score,
            {
                fontSize: '48px',
                fill: '#ffff00',
                fontStyle: 'bold',
                align: 'center'
            }
        );
        winText.setOrigin(0.5);
        winText.setScrollFactor(0);
        winText.setDepth(200);
    }

    // 4. LÓGICA DE SALTO DINÁMICO (UPDATE)
    update() {
        if (!this.gameActive) return;

        // Movimiento horizontal
        if (this.cursors.left.isDown) {
            this.player.setVelocityX(-160);
            this.player.play('idle', true);
            this.player.flipX = true;
        } else if (this.cursors.right.isDown) {
            this.player.setVelocityX(160);
            this.player.play('idle', true);
            this.player.flipX = false;
        } else {
            this.player.setVelocityX(0);
            this.player.play('idle', true);
        }

        // Salto: Solo si está tocando el suelo
        if (this.cursors.up.isDown && this.player.body.touching.down) {
            this.player.setVelocityY(-330);
        }
    }

    // Iniciar el juego
    start(parentElement) {
        this.gameConfig.parent = parentElement;
        this.game = new Phaser.Game(this.gameConfig);
    }

    // Detener el juego
    stop() {
        if (this.game) {
            this.game.destroy(true);
        }
    }
}