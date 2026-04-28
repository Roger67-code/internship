<template>
  <div class="app">
    <header class="header">
      <div class="header-inner">
        <h1>🀄 Mahjong Solitaire</h1>
        <p class="subtitle">Match only free tiles and clear the board</p>

        <div class="difficulty-selector">
          <button
            v-for="level in difficulties"
            :key="level.id"
            :class="['level-btn', { active: gameStore.difficulty === level.id }]"
            @click="gameStore.setDifficulty(level.id)"
          >
            {{ level.name }}
          </button>
        </div>
      </div>
    </header>

    <main class="main">
      <section class="game-container">
        <div class="stats">
          <div class="stat">
            <span class="stat-label">Time</span>
            <span class="stat-value">{{ formatTime(gameStore.time) }}</span>
          </div>
          <div class="stat">
            <span class="stat-label">Matches</span>
            <span class="stat-value">{{ gameStore.matches }}</span>
          </div>
          <div class="stat">
            <span class="stat-label">Remaining</span>
            <span class="stat-value">{{ gameStore.remainingTiles }}</span>
          </div>
        </div>

        <div class="board-wrap">
          <div class="mahjong-board" :class="`level-${gameStore.difficulty}`">
            <div
              v-for="(tile, index) in gameStore.tiles"
              :key="index"
              class="tile"
              :class="{
                selected: gameStore.selectedTile === index,
                free: tile.isFree && !tile.matched,
                disabled: !tile.isFree || tile.matched,
                matched: tile.matched
              }"
              :style="getTilePosition(index)"
              @click="gameStore.selectTile(index)"
            >
              <span class="tile-symbol">{{ getTileSymbol(tile.type) }}</span>
            </div>
          </div>
        </div>

        <div class="controls">
          <button class="btn btn-primary" @click="gameStore.startNewGame()">
            🔄 New Game
          </button>
          <button class="btn btn-secondary" @click="gameStore.hint()" :disabled="!gameStore.hasHint">
            💡 Hint
          </button>
          <button class="btn btn-secondary" @click="gameStore.shuffleBoard()">
            🔀 Shuffle
          </button>
        </div>
      </section>

      <section v-if="showLeaderboard" class="leaderboard">
        <h3>🏆 Top 10 - {{ currentDifficultyName }}</h3>

        <div v-if="loadingLeaderboard" class="loading">Loading scores...</div>
        <ul v-else-if="leaderboard.length" class="leaderboard-listst">
        <li v-for="(score, index) in leaderboard" :key="index">
            <span class="rank">{{ index + 1 }}.</span>
            <span class="name">{{ score.playerName }}</span>
            <span class="score">{{ formatScore(score) }}</span>
          </li>
        </ul>
        <p v-else class="no-scores">No scores yet. Be the first!</p>

        <button class="btn btn-small" @click="showLeaderboard = !showLeaderboard">
          Hide Leaderboard
        </button>
      </section>
    </main>

    <ScoreModal
      v-if="gameStore.gameWon"
      :time="gameStore.time"
      :moves="gameStore.matches"
      @submit-score="submitScore"
      @close-modal="gameStore.setGameWon(false)"
    />

    <footer class="footer">
      <p>Made with Vue 3 and MongoDB</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGameStore } from './stores/game.js'
import ScoreModal from './components/ScoreModal.vue'

const gameStore = useGameStore()
const showLeaderboard = ref(true)
const loadingLeaderboard = ref(false)
const leaderboard = ref([])

const difficulties = [
  { id: 'easy', name: 'Easy' },
  { id: 'medium', name: 'Medium' },
  { id: 'hard', name: 'Hard' }
]

const currentDifficultyName = computed(() => {
  const level = difficulties.find(d => d.id === gameStore.difficulty)
  return level ? level.name : 'Easy'
})

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001'

onMounted(async () => {
  await loadLeaderboard()
  gameStore.startNewGame()
})

const getTilePosition = (index) => {
  const pos = gameStore.tilePositions[index] || { x: 0, y: 0, z: 0 }
  return {
    left: `${pos.x}px`,
    top: `${pos.y}px`,
    zIndex: pos.z
  }
}

const getTileSymbol = (type) => {
  const symbols = {
    1: '🀇', 2: '🀈', 3: '🀉', 4: '🀊', 5: '🀋',
    6: '🀌', 7: '🀍', 8: '🀎', 9: '🀏', 10: '🀐',
    11: '🀑', 12: '🀒', 13: '🀓', 14: '🀔'
  }
  return symbols[type] || '🀄'
}

const loadLeaderboard = async () => {
  loadingLeaderboard.value = true
  try {
    const response = await fetch(`${API_BASE}/api/scores?difficulty=${gameStore.difficulty}`)
    if (response.ok) leaderboard.value = await response.json()
  } catch (error) {
    console.error('Failed to load leaderboard:', error)
  }
  loadingLeaderboard.value = false
}

const submitScore = async (playerName) => {
  try {
    await fetch(`${API_BASE}/api/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerName,
        score: gameStore.time,
        moves: gameStore.matches,
        difficulty: gameStore.difficulty,
        remaining: gameStore.remainingTiles,
        date: new Date().toISOString()
      })
    })
    await loadLeaderboard()
    gameStore.setGameWon(false)
  } catch (error) {
    alert('Failed to save score.')
  }
}

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

const formatScore = (score) => `${formatTime(score.score)} (${score.moves} matches)`

</script>