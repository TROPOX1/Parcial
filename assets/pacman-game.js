// CASO PRÁCTICO 2: JUEGO DE PAC-MAN - LABERINTO E IA
class PacManGame {
    constructor() {
        this.score = 0;
        this.dotsRemaining = 0;
        this.gameConfig = {
            type: Phaser.AUTO,
            width: 800,
            height: 600,
            physics: {
                default: 'arcade',
                arcade: {
                    gravity: { y: 0 },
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
        this.ghost = null;
        this.dots = null;
        this.walls = null;
        this.cursors = null;
        this.scoreText = null;
        this.dotsText = null;
        this.nextDirection = null;
        this.currentDirection = null;
        this.gameActive = true;
        this.playerSpeed = 200;
        this.ghostSpeed = 150;
    }

    // PRELOAD: Carga de Assets
    preload() {
        console.log('Cargando assets del juego Pac-Man...');

        // Pac-Man (jugador)
        this.make.graphics({ x: 0, y: 0, add: false })
            .fillStyle(0xffff00, 1)
            .fillCircle(16, 16, 16)
            .generateTexture('pacman', 32, 32)
            .destroy();

        // Fantasma (enemigo)
        this.make.graphics({ x: 0, y: 0, add: false })
            .fillStyle(0xff0000, 1)
            .fillRect(0, 0, 32, 32)
            .fillCircle(8, 8, 6)
            .fillCircle(24, 8, 6)
            .generateTexture('ghost', 32, 32)
            .destroy();

        // Punto pequeño (Pac-dot)
        this.make.graphics({ x: 0, y: 0, add: false })
            .fillStyle(0xffffff, 1)
            .fillCircle(3, 3, 3)
            .generateTexture('dot', 6, 6)
            .destroy();

        // Pared
        this.make.graphics({ x: 0, y: 0, add: false })
            .fillStyle(0x0066cc, 1)
            .fillRect(0, 0, 64, 64)
            .generateTexture('wall', 64, 64)
            .destroy();
    }

    // CREATE: Construcción del Entorno y Laberinto
    create() {
        console.log('Creando escena del juego Pac-Man...');

        // 1. MAPEO DE ESTRUCTURAS Y LÍMITES DEL LABERINTO
        // Crear grupo de paredes
        this.walls = this.physics.add.staticGroup();

        // Bordes perimetrales
        const borderThickness = 20;
        
        // Borde superior
        this.walls.create(400, borderThickness / 2, 'wall').setScale(12.5, 0.3125);
        
        // Borde inferior
        this.walls.create(400, 600 - borderThickness / 2, 'wall').setScale(12.5, 0.3125);
        
        // Borde izquierdo
        this.walls.create(borderThickness / 2, 300, 'wall').setScale(0.3125, 9.375);
        
        // Borde derecho
        this.walls.create(800 - borderThickness / 2, 300, 'wall').setScale(0.3125, 9.375);

        // Obstáculo central en forma de caja
        this.walls.create(400, 300, 'wall');

        // Obstáculos adicionales para crear laberinto
        this.walls.create(200, 150, 'wall');
        this.walls.create(600, 150, 'wall');
        this.walls.create(200, 450, 'wall');
        this.walls.create(600, 450, 'wall');

        // 2. CREAR JUGADOR PAC-MAN
        this.player = this.physics.add.sprite(100, 300, 'pacman');
        this.player.setCollideWorldBounds(true);
        this.player.setBounce(0, 0);

        // Colisiones con muros
        this.physics.add.collider(this.player, this.walls, () => {
            // Detener al jugador cuando choca
            if (this.currentDirection === 'left') this.player.setVelocityX(0);
            if (this.currentDirection === 'right') this.player.setVelocityX(0);
            if (this.currentDirection === 'up') this.player.setVelocityY(0);
            if (this.currentDirection === 'down') this.player.setVelocityY(0);
        });

        // 3. CREAR FANTASMA (ENEMIGO CON IA)
        this.ghost = this.physics.add.sprite(700, 300, 'ghost');
        this.ghost.setCollideWorldBounds(true);
        this.ghost.setBounce(0, 0);

        // Colisiones del fantasma con muros
        this.physics.add.collider(this.ghost, this.walls);

        // 4. ESTRUCTURA DE COLISIÓN MORTAL Y FIN DEL JUEGO
        this.physics.add.overlap(this.player, this.ghost, this.gameOver, null, this);

        // 5. DISTRIBUIR PAC-DOTS EN TODO EL MAPA
        this.dots = this.physics.add.group();
        this.createDots();

        // Detector de overlap para recoger dots
        this.physics.add.overlap(this.player, this.dots, this.collectDot, null, this);

        // Configurar controles del teclado
        this.cursors = this.input.keyboard.createCursorKeys();

        // Textos de información
        this.scoreText = this.add.text(16, 16, 'Puntuación: 0', {
            fontSize: '24px',
            fill: '#fff',
            fontStyle: 'bold'
        });
        this.scoreText.setScrollFactor(0);
        this.scoreText.setDepth(100);

        this.dotsText = this.add.text(16, 50, 'Puntos restantes: ' + this.dotsRemaining, {
            fontSize: '24px',
            fill: '#fff',
            fontStyle: 'bold'
        });
        this.dotsText.setScrollFactor(0);
        this.dotsText.setDepth(100);

        // Fondo
        this.cameras.main.setBackgroundColor(0x1a1a2e);
    }

    // Crear puntos distribuidos en todo el mapa
    createDots() {
        const dotPositions = [];
        
        // Generar puntos de forma regular en el mapa, evitando muros
        for (let x = 50; x < 800; x += 60) {
            for (let y = 50; y < 600; y += 60) {
                // Evitar posiciones muy cercanas a muros
                const obstacleDistance = 80;
                
                if (
                    !(x > 350 && x < 450 && y > 250 && y < 350) && // Centro
                    !(x > 150 && x < 250 && y > 100 && y < 200) && // Esquina sup-izq
                    !(x > 550 && x < 650 && y > 100 && y < 200) && // Esquina sup-der
                    !(x > 150 && x < 250 && y > 400 && y < 500) && // Esquina inf-izq
                    !(x > 550 && x < 650 && y > 400 && y < 500)    // Esquina inf-der
                ) {
                    dotPositions.push({ x, y });
                }
            }
        }

        // Crear los puntos
        dotPositions.forEach(pos => {
            const dot = this.dots.create(pos.x, pos.y, 'dot');
            dot.setData('collected', false);
        });

        this.dotsRemaining = this.dots.children.entries.length;
        console.log('Puntos creados: ' + this.dotsRemaining);
    }

    // Recoger puntos
    collectDot(player, dot) {
        if (!this.gameActive) return;

        if (!dot.getData('collected')) {
            dot.setData('collected', true);
            dot.disableBody(true, true);
            
            this.score += 5;
            this.dotsRemaining--;

            this.scoreText.setText('Puntuación: ' + this.score);
            this.dotsText.setText('Puntos restantes: ' + this.dotsRemaining);

            console.log('Punto recolectado. Puntos restantes: ' + this.dotsRemaining);

            // Verificar victoria
            if (this.dotsRemaining === 0) {
                this.winGame();
            }
        }
    }

    // Función de Game Over
    gameOver() {
        if (!this.gameActive) return;

        this.gameActive = false;
        this.physics.pause();

        // Cambiar color del jugador a rojo
        this.player.setTint(0xff0000);

        // Mostrar texto de Game Over
        const gameOverText = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2,
            'GAME OVER\nFuiste atrapado por el fantasma\nPuntuación Final: ' + this.score,
            {
                fontSize: '40px',
                fill: '#ff0000',
                fontStyle: 'bold',
                align: 'center'
            }
        );
        gameOverText.setOrigin(0.5);
        gameOverText.setScrollFactor(0);
        gameOverText.setDepth(200);

        console.log('¡GAME OVER! Puntuación final: ' + this.score);
    }

    // Función de victoria
    winGame() {
        this.gameActive = false;
        this.physics.pause();

        // Congelar el fantasma
        this.ghost.setVelocity(0, 0);

        const winText = this.add.text(
            this.cameras.main.width / 2,
            this.cameras.main.height / 2,
            '¡GANASTE!\nRecolectaste todos los puntos\nPuntuación Final: ' + this.score,
            {
                fontSize: '40px',
                fill: '#00ff00',
                fontStyle: 'bold',
                align: 'center'
            }
        );
        winText.setOrigin(0.5);
        winText.setScrollFactor(0);
        winText.setDepth(200);

        console.log('¡VICTORIA! Puntuación final: ' + this.score);
    }

    // UPDATE: Lógica de movimiento y IA
    update() {
        if (!this.gameActive) return;

        // 2. ANIMACIÓN EN CUATRO DIRECCIONES (MOVIMIENTO CONTINUO DEL JUGADOR)
        // Leer entrada del teclado
        if (this.cursors.left.isDown) {
            this.nextDirection = 'left';
        } else if (this.cursors.right.isDown) {
            this.nextDirection = 'right';
        } else if (this.cursors.up.isDown) {
            this.nextDirection = 'up';
        } else if (this.cursors.down.isDown) {
            this.nextDirection = 'down';
        }

        // Aplicar movimiento continuo
        if (this.nextDirection === 'left') {
            this.player.setVelocityX(-this.playerSpeed);
            this.player.setVelocityY(0);
            this.currentDirection = 'left';
        } else if (this.nextDirection === 'right') {
            this.player.setVelocityX(this.playerSpeed);
            this.player.setVelocityY(0);
            this.currentDirection = 'right';
        } else if (this.nextDirection === 'up') {
            this.player.setVelocityY(-this.playerSpeed);
            this.player.setVelocityX(0);
            this.currentDirection = 'up';
        } else if (this.nextDirection === 'down') {
            this.player.setVelocityY(this.playerSpeed);
            this.player.setVelocityX(0);
            this.currentDirection = 'down';
        }

        // 3. SIMULACIÓN DE INTELIGENCIA ARTIFICIAL BÁSICA PARA EL ENEMIGO
        // Algoritmo de persecución simple: comparar coordenadas X y Y
        const distX = this.player.x - this.ghost.x;
        const distY = this.player.y - this.ghost.y;

        // Velocidad horizontal del fantasma
        if (distX > 0) {
            this.ghost.setVelocityX(this.ghostSpeed);
        } else if (distX < 0) {
            this.ghost.setVelocityX(-this.ghostSpeed);
        } else {
            this.ghost.setVelocityX(0);
        }

        // Velocidad vertical del fantasma
        if (distY > 0) {
            this.ghost.setVelocityY(this.ghostSpeed);
        } else if (distY < 0) {
            this.ghost.setVelocityY(-this.ghostSpeed);
        } else {
            this.ghost.setVelocityY(0);
        }

        // Visualización simplificada: cambiar color del fantasma al perseguir
        const distance = Phaser.Math.Distance.Between(
            this.ghost.x, this.ghost.y,
            this.player.x, this.player.y
        );

        if (distance < 150) {
            this.ghost.setTint(0xff3333); // Más rojo cuando está cerca
        } else {
            this.ghost.clearTint();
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