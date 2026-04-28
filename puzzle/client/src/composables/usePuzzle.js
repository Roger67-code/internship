import { ref, computed } from 'vue'

const difficulties = {
  easy: { size: 3, label: 'Easy' },
  medium: { size: 4, label: 'Medium' },
  hard: { size: 5, label: 'Hard' }
}

export function usePuzzle() {
  const difficulty = ref('easy')
  const gridSize = computed(() => difficulties[difficulty.value].size)
  
  const tiles = ref([])
  const emptyIndex = ref(0)
  const moves = ref(0)
  const timer = ref(0)
  const isPlaying = ref(false)
  const isWon = ref(false)
  const timerInterval = ref(null)

  // Initialize solved puzzle
  function initializePuzzle() {
    const size = gridSize.value
    const total = size * size
    const arr = []
    
    for (let i = 0; i < total; i++) {
      arr.push(i)
    }
    
    tiles.value = arr
    emptyIndex.value = total - 1
    moves.value = 0
    timer.value = 0
    isPlaying.value = false
    isWon.value = false
    
    if (timerInterval.value) {
      clearInterval(timerInterval.value)
      timerInterval.value = null
    }
  }

  // Check if puzzle is solvable
  function isSolvable(arr, size) {
    let inversions = 0
    const flat = arr.filter(n => n !== size * size - 1)
    
    for (let i = 0; i < flat.length; i++) {
      for (let j = i + 1; j < flat.length; j++) {
        if (flat[i] > flat[j]) inversions++
      }
    }
    
    // For odd grid size, inversions must be even
    if (size % 2 === 1) {
      return inversions % 2 === 0
    }
    
    // For even grid size, check blank row from bottom
    const blankRow = Math.floor(arr.indexOf(size * size - 1) / size)
    const blankRowFromBottom = size - blankRow
    
    return (inversions + blankRowFromBottom) % 2 === 1
  }

  // Shuffle puzzle
  function shufflePuzzle() {
    const size = gridSize.value
    const total = size * size
    let arr
    
    do {
      arr = Array.from({ length: total }, (_, i) => i)
      
      // Fisher-Yates shuffle
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[arr[i], arr[j]] = [arr[j], arr[i]]
      }
    } while (!isSolvable(arr, size))
    
    tiles.value = arr
    emptyIndex.value = arr.indexOf(total - 1)
    moves.value = 0
    timer.value = 0
    isPlaying.value = true
    isWon.value = false
    
    if (timerInterval.value) {
      clearInterval(timerInterval.value)
    }
    
    timerInterval.value = setInterval(() => {
      timer.value++
    }, 1000)
  }

  // Get tile position from index
  function getPosition(index) {
    const size = gridSize.value
    return {
      row: Math.floor(index / size),
      col: index % size
    }
  }

  // Check if tile can move
  function canMove(index) {
    if (!isPlaying.value || isWon.value) return false
    
    const tilePos = getPosition(index)
    const emptyPos = getPosition(emptyIndex.value)
    
    const rowDiff = Math.abs(tilePos.row - emptyPos.row)
    const colDiff = Math.abs(tilePos.col - emptyPos.col)
    
    return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1)
  }

  // Move tile
  function moveTile(index) {
    if (!canMove(index)) return false
    
    const newTiles = [...tiles.value]
    ;[newTiles[index], newTiles[emptyIndex.value]] = [newTiles[emptyIndex.value], newTiles[index]]
    
    tiles.value = newTiles
    emptyIndex.value = index
    moves.value++
    
    checkWin()
    return true
  }

  // Check win condition
  function checkWin() {
    const isComplete = tiles.value.every((tile, index) => tile === index)
    
    if (isComplete) {
      isWon.value = true
      isPlaying.value = false
      
      if (timerInterval.value) {
        clearInterval(timerInterval.value)
        timerInterval.value = null
      }
    }
  }

  // Calculate score based on time, moves, and difficulty
  function calculateScore() {
    const size = gridSize.value
    const baseScore = size * size * 1000
    const timePenalty = timer.value * 2
    const movesPenalty = moves.value * 5
    return Math.max(0, Math.round(baseScore - timePenalty - movesPenalty))
  }

  // Format time as MM:SS
  const formattedTime = computed(() => {
    const mins = Math.floor(timer.value / 60)
    const secs = timer.value % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  })

  // Get tile styles for positioning
  function getTileStyle(index) {
    const size = gridSize.value
    const pos = getPosition(tiles.value.indexOf(index))
    const percentage = 100 / size
    
    return {
      width: `${percentage}%`,
      height: `${percentage}%`,
      transform: `translate(${pos.col * 100}%, ${pos.row * 100}%)`,
      position: 'absolute',
      top: 0,
      left: 0,
      transition: 'transform 0.2s ease'
    }
  }

  // Set difficulty
  function setDifficulty(level) {
    difficulty.value = level
    initializePuzzle()
  }

  // Cleanup
  function cleanup() {
    if (timerInterval.value) {
      clearInterval(timerInterval.value)
      timerInterval.value = null
    }
  }

  return {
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
  }
}

