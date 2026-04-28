import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useGameStore = defineStore('game', () => {
  const difficulty = ref('easy')
  const tiles = ref([])
  const selectedTile = ref(null)
  const time = ref(0)
  const matches = ref(0)
  const gameWon = ref(false)
  const timer = ref(null)

  const layouts = {
    easy: [
      { x: 30, y: 20, z: 2 }, { x: 110, y: 20, z: 2 }, { x: 190, y: 20, z: 2 }, { x: 270, y: 20, z: 2 },
      { x: 0, y: 100, z: 1 }, { x: 80, y: 100, z: 1 }, { x: 160, y: 100, z: 1 }, { x: 240, y: 100, z: 1 }, { x: 320, y: 100, z: 1 },
      { x: 30, y: 180, z: 0 }, { x: 110, y: 180, z: 0 }, { x: 190, y: 180, z: 0 }, { x: 270, y: 180, z: 0 },
      { x: 80, y: 260, z: 1 }, { x: 160, y: 260, z: 1 }, { x: 240, y: 260, z: 1 },
      { x: 110, y: 340, z: 2 }, { x: 190, y: 340, z: 2 }
    ],
    medium: Array.from({ length: 24 }, (_, i) => ({
      x: (i % 6) * 75 + 20,
      y: Math.floor(i / 6) * 70 + 20,
      z: Math.floor(i / 8)
    })),
    hard: Array.from({ length: 36 }, (_, i) => ({
      x: (i % 8) * 62 + 15,
      y: Math.floor(i / 8) * 60 + 15,
      z: Math.floor(i / 12)
    }))
  }

  const tilePositions = computed(() => layouts[difficulty.value])
  const remainingTiles = computed(() => tiles.value.filter(tile => !tile.matched).length)
  const hasHint = computed(() => findMatchablePairs().length > 0)

  const generateTiles = () => {
    const count = tilePositions.value.length
    const pairCount = Math.floor(count / 2)
    const values = []

    for (let i = 1; i <= pairCount; i++) {
      values.push(i, i)
    }

    while (values.length < count) {
      values.push(1)
    }

    values.sort(() => Math.random() - 0.5)

    return values.slice(0, count).map(type => ({
      type,
      matched: false,
      isFree: false
    }))
  }

  const hasBlockingTile = (index) => {
    const pos = tilePositions.value[index]

    return tiles.value.some((tile, otherIndex) => {
      if (index === otherIndex || tile.matched) return false

      const other = tilePositions.value[otherIndex]

      const sameLayerLeft = other.z === pos.z && other.y === pos.y && other.x === pos.x - 80
      const sameLayerRight = other.z === pos.z && other.y === pos.y && other.x === pos.x + 80
      const above = other.z > pos.z && Math.abs(other.x - pos.x) < 70 && Math.abs(other.y - pos.y) < 70

      return sameLayerLeft || sameLayerRight || above
    })
  }

  const updateFreeTiles = () => {
    tiles.value.forEach((tile, index) => {
      tile.isFree = !tile.matched && !hasBlockingTile(index)
    })
  }

  const selectTile = (index) => {
    const tile = tiles.value[index]
    if (!tile || !tile.isFree || tile.matched || gameWon.value) return

    if (selectedTile.value === null) {
      selectedTile.value = index
      return
    }

    if (selectedTile.value === index) {
      selectedTile.value = null
      return
    }

    const first = tiles.value[selectedTile.value]
    const second = tile

    if (first.type === second.type) {
      first.matched = true
      second.matched = true
      selectedTile.value = null
      matches.value++
      updateFreeTiles()

      if (remainingTiles.value === 0) {
        gameWon.value = true
        stopTimer()
      }
    } else {
      selectedTile.value = index
    }
  }

  const findMatchablePairs = () => {
    const freeTiles = tiles.value
      .map((tile, index) => (tile.isFree && !tile.matched ? index : null))
      .filter(index => index !== null)

    const pairs = []

    for (let i = 0; i < freeTiles.length; i++) {
      for (let j = i + 1; j < freeTiles.length; j++) {
        if (tiles.value[freeTiles[i]].type === tiles.value[freeTiles[j]].type) {
          pairs.push([freeTiles[i], freeTiles[j]])
        }
      }
    }

    return pairs
  }

  const hint = () => {
    const pairs = findMatchablePairs()
    if (!pairs.length) return

    const [first, second] = pairs[0]
    selectedTile.value = first

    setTimeout(() => {
      selectTile(second)
    }, 400)
  }

  const shuffleBoard = () => {
    const remaining = tiles.value.filter(t => !t.matched).map(t => t.type)
    remaining.sort(() => Math.random() - 0.5)

    let i = 0
    tiles.value = tiles.value.map(tile => {
      if (tile.matched) return tile
      return {
        ...tile,
        type: remaining[i++],
        isFree: false
      }
    })

    selectedTile.value = null
    updateFreeTiles()
  }

  const startNewGame = () => {
    stopTimer()
    tiles.value = generateTiles()
    selectedTile.value = null
    time.value = 0
    matches.value = 0
    gameWon.value = false
    updateFreeTiles()
    startTimer()
  }

  const setDifficulty = (level) => {
    difficulty.value = level
    startNewGame()
  }

  const startTimer = () => {
    clearInterval(timer.value)
    timer.value = setInterval(() => {
      time.value++
    }, 1000)
  }

  const stopTimer = () => {
    clearInterval(timer.value)
    timer.value = null
  }

  const setGameWon = (value) => {
    gameWon.value = value
  }

  return {
    difficulty,
    tiles,
    selectedTile,
    time,
    matches,
    gameWon,
    remainingTiles,
    hasHint,
    tilePositions,
    setDifficulty,
    startNewGame,
    shuffleBoard,
    selectTile,
    hint,
    setGameWon
  }
})