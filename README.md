<!-- PARCIAL - CASOS PRÁCTICOS PHASER 3 -->
# Parcial - Casos Prácticos Phaser 3

Este proyecto contiene la implementación de dos casos prácticos de desarrollo de juegos utilizando **Phaser 3**, un framework de JavaScript para crear juegos 2D. Los dos casos incluyen:

## 📋 Casos de Uso

### Caso 1: Juego de Mario - Sistema de Plataformas
**Objetivo:** Comprender los conceptos fundamentales de físicas en juegos 2D

Un juego de plataformas clásico donde el jugador debe:
- Saltar entre plataformas
- Evitar caer del mapa
- Recolectar monedas para aumentar la puntuación
- Alcanzar todas las monedas para ganar

**Conceptos Aprendidos:**
- ✅ Gravedad simulada y vectores de velocidad
- ✅ Colisiones estáticas vs dinámicas
- ✅ Detección de contacto (touching.down)
- ✅ Sistema de superposición (overlap)
- ✅ Interfaz gráfica dinámica (scores)

**Controles:**
- `←` `→` - Movimiento horizontal
- `↑` - Saltar

---

### Caso 2: Juego de Pac-Man - Laberinto e IA
**Objetivo:** Dominar la lógica de inteligencia artificial y gestión de estados

Un juego tipo Pac-Man donde:
- El jugador navega un laberinto recolectando puntos
- Un fantasma enemigo utiliza IA para perseguir al jugador
- Se deben recolectar todos los puntos para ganar
- Ser atrapado por el fantasma resulta en derrota

**Conceptos Aprendidos:**
- ✅ Comparación de vectores de posición (X1, Y1 vs X2, Y2)
- ✅ Algoritmos de persecución básica
- ✅ Movimiento continuo y dirección
- ✅ Gestión de estados de juego (Win/Loss)
- ✅ Mapeo de estructuras de laberinto

**Controles:**
- `←` `→` `↑` `↓` - Movimiento continuo en todas direcciones

---

## 🎮 Estructura del Proyecto

```
Parcial/
├── index.html           # Página principal
├── styles.css          # Estilos CSS del proyecto
├── main.js             # Controlador principal
└── assets/
    ├── mario-game.js   # Implementación del Caso 1
    └── pacman-game.js  # Implementación del Caso 2
```

---

## 🚀 Características Técnicas

### Caso 1: Mario

#### 1. Configuración Inicial (Preload)
```javascript
// Dimensiones: 800 × 600 píxeles
// Motor de físicas: Arcade con gravedad y = 300
// Carga de assets mediante this.load.image() y this.load.spritesheet()
```

#### 2. Entorno Estático (Create)
```javascript
// Grupo estático de plataformas
this.physics.add.staticGroup()

// Plataformas:
// - Suelo principal (800 × 32)
// - 4 plataformas flotantes a diferentes alturas
```

#### 3. Control del Jugador
```javascript
// Animaciones de estado: idle, derecha, izquierda
// Entrada de teclado con cursor keys
// Velocidad horizontal: ±160 px/s
```

#### 4. Sistema de Salto
```javascript
// Condición: player.body.touching.down === true
// Velocidad de salto: -330 px/s (negativa = hacia arriba)
```

#### 5. Recolección de Monedas
```javascript
// Grupo dinámico de 12 monedas
// Overlap detector para recolección
// +10 puntos por moneda
// Visualización de puntuación en tiempo real
```

### Caso 2: Pac-Man

#### 1. Mapeo del Laberinto
```javascript
// Bordes perimetrales con colisión rígida
// Obstáculo central (caja 64 × 64)
// 4 obstáculos adicionales (esquinas)
// setCollideWorldBounds(true) para límites
```

#### 2. Movimiento Continuo
```javascript
// Velocidad fija: 200 px/s (jugador), 150 px/s (fantasma)
// Entrada acumulativa de teclado
// Dirección persiste hasta cambio o colisión
```

#### 3. Inteligencia Artificial del Enemigo
```javascript
// Algoritmo de persecución simple:
if (fantasma.x < jugador.x) 
    aplicar velocidad positiva en X
else 
    aplicar velocidad negativa en X

// Repetir para eje Y
```

#### 4. Sistema de Victoria/Derrota
```javascript
// Derrota: Colisión con fantasma
//   - Physics pause
//   - Player tint a rojo
//   - Mensaje "GAME OVER"

// Victoria: Recolectar todos los puntos
//   - Physics pause
//   - Mensaje de victoria
//   - Puntuación final
```

#### 5. Sistema de Puntuación
```javascript
// Puntos distribuidos en laberinto (~30 puntos)
// +5 puntos por punto recolectado
// Contador regresivo (dotsRemaining)
// Visualización en tiempo real
```

---

## 🛠️ Tecnologías Utilizadas

- **Phaser 3.55.2** - Framework de juegos
- **HTML5** - Estructura
- **CSS3** - Estilos y animaciones
- **JavaScript (ES6)** - Lógica de juegos

---

## 📝 Cómo Ejecutar

1. Abre el archivo `index.html` en tu navegador
2. Verás dos botones para seleccionar un juego
3. Haz clic en el botón deseado para iniciar el juego
4. Sigue los controles indicados

### Alternativa: Servidor Local

```bash
# Con Python 3
python -m http.server 8000

# Con Node.js
npx http-server

# Luego abre http://localhost:8000
```

---

## 🎯 Objetivos de Aprendizaje

### Conceptos Fundamentales
- Entender la diferencia entre colisiones estáticas y dinámicas
- Aplicar vectores de velocidad y aceleración
- Implementar sistemas de detección de contacto
- Crear lógica de juego basada en estados

### Programación Orientada a Objetos
- Estructura de clases para cada juego
- Separación de responsabilidades
- Métodos de ciclo de vida (preload, create, update)

### Lógica de Juego
- Sistemas de puntuación
- Condiciones de victoria y derrota
- Inteligencia artificial básica
- Gestión de entrada del usuario

### Interfaz de Usuario
- Textos dinámicos
- Feedback visual
- Transiciones entre juegos
- Respuesta a eventos

---

## 💡 Mejoras Futuras

- [ ] Agregar sonidos y música
- [ ] Implementar niveles de dificultad progresiva
- [ ] Añadir efectos visuales avanzados (partículas, shaders)
- [ ] Guardar puntuaciones máximas
- [ ] Crear spritesheet animado completo para Mario
- [ ] Implementar patrones de persecución más complejos para el fantasma
- [ ] Agregar power-ups en Pac-Man
- [ ] Crear enemigos múltiples

---

## 📚 Recursos

- [Documentación de Phaser 3](https://photonstorm.github.io/phaser3-docs/)
- [Ejemplos de Phaser](https://labs.phaser.io/)
- [Conceptos de Físicas 2D](https://developer.mozilla.org/es/docs/Games/Techniques/Tilemaps)

---

## 👨‍💻 Autor

**TROPOX1** - Parcial de Desarrollo de Juegos

---

## 📄 Licencia

Este proyecto es de uso educativo.

---

## 🤝 Contribuciones

Las contribuciones y sugerencias de mejora son bienvenidas.

---

**Versión:** 1.0.0  
**Última actualización:** 2024  
**Estado:** Completado ✅
