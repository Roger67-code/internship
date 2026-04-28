<template>
  <div class="puzzle-game">
    <div class="game-layout">
      <!-- Game Controls Panel -->
      <div class="control-panel card">
        <h2>Game Controls</h2>
        
        <div class="difficulty-selector">
          <label>Difficulty</label>
          <div class="difficulty-buttons">
            <button
              v-for="(config, key) in difficulties"
              :key="key"
              @click="setDifficulty(key)"
              :class="['btn btn-sm', difficulty === key ? 'btn-primary' : 'btn-outline']"
            >
              {{ config.label }} ({{ config.size }}x{{ config.size }})
            </button>
          </div>
        </div>

        <div class="stats">
          <div class="stat-item">
            <span class="stat-label">Time</span>
            <span class="stat-value">{{ formattedTime }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Moves</span>
            <span class="stat-value">{{ moves }}</span>
          </div>
          <div class="stat-item" v-if="isWon">
            <span class="stat-label">Score</span>
            <span class="stat-value score">{{ calculateScore() }}</span>
          </div>
        </div>

        <div class="actions">
          <button
            v-if="!isPlaying && !isWon"
            @click="shufflePuzzle"
            class="btn btn-primary"
          >
            Start Game
          </button>
          <button
            v-else-if="isPlaying"
            @click="initializePuzzle"
            class="btn btn-warning"
          >
            Restart
          </button>
          <button
            v-if="isWon"
            @click="shufflePuzzle"
            class="btn btn-success"
          >
            Play Again
          </button>
        </div>
      </div>

      <!-- Puzzle Board -->
      <div class="puzzle-container card">
        <div 
          class="puzzle-board"
          :style="boardStyle"
          :class="{ 'won': isWon }"
        >
          <div
            v-for="n in totalTiles"
            :key="n"
            class="tile"
            :class="{
              'empty': tiles.indexOf(n - 1) === emptyIndex,
              'movable': canMove(tiles.indexOf(n - 1)),
              'correct': tiles.indexOf(n - 1) === n - 1 && isPlaying
            }"
            :style="getTileStyle(n - 1)"
            @click="handleTileClick(tiles.indexOf(n - 1))"
          >
            <span v-if="tiles.indexOf(n - 1) !== emptyIndex" class="tile-number">
              {{ n }}
            </span>
          </div>
          
          <!-- Win Overlay -->
          <div v-if="isWon" class="win-overlay">
            <div class="win-content">
              <span class="win-icon">🎉</span>
              <h3>Puzzle Solved!</h3>
              <p>Time: {{ formattedTime }} | Moves: {{ moves }}</p>
              <p class="win-score">Score: {{ calculateScore() }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Submit Score Modal -->
    <div v-if="isWon" class="modal-overlay">
      <div class="modal card animate-slide-in">
        <h3>Submit Your Score</h3>
        <p>Congratulations! Enter your name to save your score.</p>
        
        <div class="score-summary">
          <div class="summary-item">
            <span>Difficulty</span>
            <span :class="['badge', `badge-${difficulty}`]">{{ difficulties[difficulty].label }}</span>
          </div>
          <div class="summary-item">
            <span>Time</span>
            <strong>{{ formattedTime }}</strong>
          </div>
          <div class="summary-item">
            <span>Moves</span>
            <strong>{{ moves }}</strong>
          </div>
          <div class="summary-item">
            <span>Score</span>
            <strong class="highlight">{{ calculateScore() }}</strong>
          </div>
        </div>

        <form @submit.prevent="handleSubmit">
          <div class="form-group">
            <label>Player Name</label>
            <input
              v-model="playerName"
              type="text"
              class="input"
              placeholder="Enter your name"
              maxlength="50"
              required
            />
          </div>
          
          <div class="form-actions">
            <button type="submit" class="btn btn-primary" :disabled="apiLoading">
              {{ apiLoading ? 'Submitting...' : 'Submit Score' }}
            </button>
            <button type="button" @click="skipSubmit" class="btn btn-outline">
              Skip
            </button>
          </div>
        </form>

        <div v-if="submitSuccess" class="success-message">
          Score submitted successfully!
        </div>
        <div v-if="apiError" class="error-message">
          {{ apiError }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { usePuzzle } from '../composables/usePuzzle'
import { useApi } from '../composables/useApi'

const {
  difficulty,
  gridSize,
  tiles,
  emptyIndex,
  moves,
  timer,
  isPlaying,
  isWon,
  difficulties,
  formattedTime,
  initializePuzzle,
  shufflePuzzle,
  moveTile,
  canMove,
  calculateScore,
  getTileStyle,
  setDifficulty,
  cleanup
} = usePuzzle()

const { loading: apiLoading, error: apiError, submitScore } = useApi()

const playerName = ref('')
const submitSuccess = ref(false)

const totalTiles = computed(() => gridSize.value * gridSize.value)

const boardStyle = computed(() => ({
  aspectRatio: '1 / 1',
  position: 'relative'
}))

function handleTileClick(index) {
  moveTile(index)
}

async function handleSubmit() {
  if (!playerName.value.trim()) return

  try {
    await submitScore({
      playerName: playerName.value.trim(),
      score: calculateScore(),
      time: timer.value,
      moves: moves.value,
      difficulty: difficulty.value,
      gridSize: gridSize.value
    })
    submitSuccess.value = true
    
    setTimeout(() => {
      submitSuccess.value = false
      isWon.value = false
      initializePuzzle()
    }, 2000)
  } catch (err) {
    // Error handled by composable
  }
}

function skipSubmit() {
  isWon.value = false
  initializePuzzle()
}

onMounted(() => {
  initializePuzzle()
})

onUnmounted(() => {
  cleanup()
})
</script>

<style scoped>
.puzzle-game {
  max-width: 1000px;
  margin: 0 auto;
}

.game-layout {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 24px;
  align-items: start;
}

.control-panel h2 {
  font-size: 20px;
  margin-bottom: 20px;
  color: var(--dark);
}

.difficulty-selector {
  margin-bottom: 24px;
}

.difficulty-selector label {
  display: block;
  font-weight: 600;
  margin-bottom: 10px;
  color: var(--gray);
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.difficulty-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.stat-item {
  background: #f8fafc;
  padding: 16px;
  border-radius: var(--border-radius);
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 12px;
  color: var(--gray);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: 700;
  color: var(--dark);
}

.stat-value.score {
  color: var(--success);
}

.actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.puzzle-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 500px;
}

.puzzle-board {
  width: 100%;
  max-width: 500px;
  background: #1e293b;
  border-radius: var(--border-radius);
  overflow: hidden;
  position: relative;
}

.puzzle-board.won {
  box-shadow: 0 0 30px rgba(34, 197, 94, 0.5);
}

.tile {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border: 2px solid #1e293b;
  border-radius: 8px;
  cursor: pointer;
  font-size: 24px;
  font-weight: 700;
  color: white;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.tile.empty {
  background: transparent;
  border: none;
  cursor: default;
}

.tile.movable {
  cursor: pointer;
}

.tile.movable:hover {
  filter: brightness(1.2);
}

.tile.correct {
  background: linear-gradient(135deg, #22c55e, #16a34a);
}

.tile-number {
  pointer-events: none;
}

.win-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  animation: fadeIn 0.5s ease;
}

.win-content {
  text-align: center;
  color: white;
}

.win-icon {
  font-size: 64px;
  display: block;
  margin-bottom: 16px;
  animation: bounce 1s infinite;
}

.win-content h3 {
  font-size: 28px;
  margin-bottom: 8px;
}

.win-score {
  font-size: 36px;
  font-weight: 800;
  color: #fbbf24;
  margin-top: 8px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal {
  max-width: 450px;
  width: 100%;
}

.modal h3 {
  font-size: 22px;
  margin-bottom: 8px;
}

.modal > p {
  color: var(--gray);
  margin-bottom: 20px;
}

.score-summary {
  background: #f8fafc;
  border-radius: var(--border-radius);
  padding: 16px;
  margin-bottom: 20px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #e2e8f0;
}

.summary-item:last-child {
  border-bottom: none;
}

.summary-item span {
  color: var(--gray);
}

.highlight {
  color: var(--primary);
  font-size: 18px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 8px;
  font-size: 14px;
}

.form-actions {
  display: flex;
  gap: 12px;
}

.form-actions .btn {
  flex: 1;
}

.success-message {
  margin-top: 16px;
  padding: 12px;
  background: #dcfce7;
  color: #166534;
  border-radius: var(--border-radius);
  text-align: center;
  font-weight: 600;
}

.error-message {
  margin-top: 16px;
  padding: 12px;
  background: #fee2e2;
  color: #991b1b;
  border-radius: var(--border-radius);
  text-align: center;
  font-weight: 600;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}

@media (max-width: 768px) {
  .game-layout {
    grid-template-columns: 1fr;
  }
  
  .puzzle-container {
    min-height: auto;
    order: -1;
  }
  
  .tile {
    font-size: 18px;
  }
  
  .stat-value {
    font-size: 20px;
  }
}

@media (max-width: 480px) {
  .puzzle-board {
    max-width: 100%;
  }
  
  .tile {
    font-size: 16px;
  }
}
</style>

