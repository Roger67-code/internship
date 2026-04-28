<template>
  <div class="modal-overlay" @click.self="$emit('close-modal')">
    <div class="score-modal">
      <h3>🎉 Mahjong Master!</h3>

      <div class="score-display">
        <p>⏱️ Time: {{ formatTime(time) }}</p>
        <p>🔗 Matches: {{ moves }}</p>
        <p>⭐ Board Cleared!</p>
      </div>

      <div class="input-group">
        <label for="playerName">Enter your name:</label>
        <input
          id="playerName"
          v-model="playerName"
          type="text"
          placeholder="Mahjong Master"
          maxlength="20"
          @keyup.enter="submitScore"
        />
      </div>

      <div class="modal-actions">
        <button class="btn btn-primary" :disabled="!playerName.trim()" @click="submitScore">
          🏆 Save Score
        </button>
        <button class="btn btn-secondary" @click="$emit('close-modal')">
          🔄 New Game
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  time: { type: Number, default: 0 },
  moves: { type: Number, default: 0 }
})

const emit = defineEmits(['submit-score', 'close-modal'])
const playerName = ref('Player')

const submitScore = () => {
  if (playerName.value.trim()) {
    emit('submit-score', playerName.value.trim())
  }
}

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
</script>