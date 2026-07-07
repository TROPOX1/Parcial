// CONTROLADOR PRINCIPAL - Gestión de juegos
class GameController {
    constructor() {
        this.currentGame = null;
        this.currentGameType = null;
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        const btnMario = document.getElementById('btn-mario');
        const btnPacman = document.getElementById('btn-pacman');

        btnMario.addEventListener('click', () => this.startGame('mario'));
        btnPacman.addEventListener('click', () => this.startGame('pacman'));
    }

    startGame(gameType) {
        // Detener juego actual si existe
        if (this.currentGame) {
            this.currentGame.stop();
            this.currentGame = null;
        }

        // Limpiar contenedor
        const gameContainer = document.getElementById('game-container');
        gameContainer.innerHTML = '';

        console.log(`Iniciando juego: ${gameType}`);

        // Crear e iniciar el nuevo juego
        if (gameType === 'mario') {
            this.currentGame = new MarioGame();
            this.currentGameType = 'mario';
        } else if (gameType === 'pacman') {
            this.currentGame = new PacManGame();
            this.currentGameType = 'pacman';
        }

        if (this.currentGame) {
            this.currentGame.start(gameContainer);
        }
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    console.log('Parcial - Casos Prácticos Phaser 3 iniciado');
    const gameController = new GameController();
});