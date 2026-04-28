import { ref } from 'vue'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export function useApi() {
  const loading = ref(false)
  const error = ref(null)

  async function submitScore(scoreData) {
    loading.value = true
    error.value = null

    try {
      const response = await fetch(`${API_URL}/api/scores`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(scoreData)
      })

      if (!response.ok) {
        throw new Error('Failed to submit score')
      }

      return await response.json()
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function getLeaderboard(difficulty = '') {
    loading.value = true
    error.value = null

    try {
      const url = new URL(`${API_URL}/api/scores`)
      if (difficulty) {
        url.searchParams.append('difficulty', difficulty)
      }
      url.searchParams.append('limit', '10')

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard')
      }

      return await response.json()
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    error,
    submitScore,
    getLeaderboard
  }
}

