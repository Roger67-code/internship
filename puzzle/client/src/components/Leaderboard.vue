<template>
  <div class="leaderboard">
    <div class="leaderboard-header">
      <h2>🏆 Leaderboard</h2>
      <p>Top players ranked by score</p>
    </div>

    <div class="filters card">
      <label>Filter by Difficulty</label>
      <div class="filter-buttons">
        <button
          v-for="(config, key) in difficultyOptions"
          :key="key"
          @click="filterDifficulty = key"
          :class="['btn btn-sm', filterDifficulty === key ? 'btn-primary' : 'btn-outline']"
        >
          {{ config.label }}
        </button>
      </div>
    </div>

    <div class="leaderboard-content card">
      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        <p>Loading scores...</p>
      </div>

      <div v-else-if="error" class="error">
        <p>⚠️ {{ error }}</p>
        <button @click="fetchScores" class="btn btn-primary btn-sm">Retry</button>
      </div>

      <div v-else-if="scores.length === 0" class="empty">
        <span class="empty-icon">📊</span>
        <p>No scores yet for this difficulty</p>
        <p class="empty-hint">Be the first to submit a score!</p>
      </div>

      <table v-else class="scores-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Player</th>
            <th>Score</th>
            <th class="hide-mobile">Time</th>
            <th class="hide-mobile">Moves</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(score, index) in scores"
            :key="score._id"
            :class="['score-row', { 'top-3': index < 3 }]"
          >
            <td class="rank">
              <span v-if="index === 0" class="medal">🥇</span>
              <span v-else-if="index === 1" class="medal">🥈</span>
              <span v-else-if="index === 2" class="medal">🥉</span>
              <span v-else class="rank-number">{{ index + 1 }}</span>
            </td>
            <td class="player">{{ score.playerName }}</td>
            <td class="score">{{ score.score.toLocaleString() }}</td>
            <td class="hide-mobile">{{ formatTime(score.time) }}</td>
            <td class="hide-mobile">{{ score.moves }}</td>
            <td class="date">{{ formatDate(score.date) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useApi } from '../composables/useApi'

const difficultyOptions = {
  all: { label: 'All' },
  easy: { label: 'Easy' },
  medium: { label: 'Medium' },
  hard: { label: 'Hard' }
}

const filterDifficulty = ref('all')
const scores = ref([])

const { loading, error, getLeaderboard } = useApi()

async function fetchScores() {
  try {
    const difficulty = filterDifficulty.value === 'all' ? '' : filterDifficulty.value
    const response = await getLeaderboard(difficulty)
    scores.value = response.scores || []
  } catch (err) {
    scores.value = []
  }
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

watch(filterDifficulty, () => {
  fetchScores()
})

onMounted(() => {
  fetchScores()
})
</script>

<style scoped>
.leaderboard {
  max-width: 900px;
  margin: 0 auto;
}

.leaderboard-header {
  text-align: center;
  margin-bottom: 24px;
  color: white;
}

.leaderboard-header h2 {
  font-size: 32px;
  margin-bottom: 8px;
}

.leaderboard-header p {
  opacity: 0.9;
  font-size: 16px;
}

.filters {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.filters label {
  font-weight: 600;
  color: var(--gray);
}

.filter-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.leaderboard-content {
  overflow-x: auto;
}

.loading {
  text-align: center;
  padding: 40px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e2e8f0;
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error {
  text-align: center;
  padding: 40px;
  color: var(--danger);
}

.empty {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 16px;
}

.empty p {
  font-size: 18px;
  color: var(--dark);
  font-weight: 600;
}

.empty-hint {
  color: var(--gray) !important;
  font-size: 14px !important;
  margin-top: 8px;
}

.scores-table {
  width: 100%;
  border-collapse: collapse;
}

.scores-table th {
  text-align: left;
  padding: 16px;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--gray);
  border-bottom: 2px solid #e2e8f0;
  font-weight: 700;
}

.scores-table td {
  padding: 16px;
  border-bottom: 1px solid #f1f5f9;
}

.score-row {
  transition: background 0.2s ease;
}

.score-row:hover {
  background: #f8fafc;
}

.score-row.top-3 {
  background: linear-gradient(90deg, rgba(251, 191, 36, 0.1), transparent);
}

.rank {
  width: 60px;
}

.medal {
  font-size: 24px;
}

.rank-number {
  font-weight: 700;
  color: var(--gray);
}

.player {
  font-weight: 600;
  color: var(--dark);
}

.score {
  font-weight: 800;
  color: var(--primary);
  font-size: 16px;
}

.date {
  color: var(--gray);
  font-size: 14px;
}

@media (max-width: 768px) {
  .hide-mobile {
    display: none;
  }
  
  .scores-table th,
  .scores-table td {
    padding: 12px 8px;
  }
  
  .leaderboard-header h2 {
    font-size: 24px;
  }
}
</style>

