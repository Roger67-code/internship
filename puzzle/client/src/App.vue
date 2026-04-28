<template>
  <div class="app">
    <header class="header">
      <div class="container">
        <div class="header-content">
          <div class="logo">
            <span class="logo-icon">🧩</span>
            <h1>Sliding Puzzle</h1>
          </div>
          <nav class="nav">
            <button 
              v-for="tab in tabs" 
              :key="tab.id"
              @click="currentTab = tab.id"
              :class="['nav-btn', { active: currentTab === tab.id }]"
            >
              {{ tab.label }}
            </button>
          </nav>
        </div>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <PuzzleGame v-if="currentTab === 'game'" />
        <Leaderboard v-else-if="currentTab === 'leaderboard'" />
      </div>
    </main>

    <footer class="footer">
      <div class="container">
        <p> Sliding Puzzle Game. Built with Vue.js & Node.js</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import PuzzleGame from './components/PuzzleGame.vue'
import Leaderboard from './components/Leaderboard.vue'

const currentTab = ref('game')

const tabs = [
  { id: 'game', label: 'Play Game' },
  { id: 'leaderboard', label: 'Leaderboard' }
]
</script>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: var(--shadow);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  font-size: 32px;
}

.logo h1 {
  font-size: 24px;
  font-weight: 800;
  background: linear-gradient(135deg, var(--primary), var(--secondary));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav {
  display: flex;
  gap: 8px;
}

.nav-btn {
  padding: 10px 20px;
  border: none;
  border-radius: var(--border-radius);
  background: transparent;
  color: var(--gray);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.nav-btn:hover {
  background: rgba(99, 102, 241, 0.1);
  color: var(--primary);
}

.nav-btn.active {
  background: var(--primary);
  color: white;
}

.main {
  flex: 1;
  padding: 24px 0;
}

.footer {
  background: var(--dark);
  color: white;
  padding: 20px 0;
  text-align: center;
}

.footer p {
  opacity: 0.8;
  font-size: 14px;
}

@media (max-width: 768px) {
  .header-content {
    justify-content: center;
  }
  
  .logo h1 {
    font-size: 20px;
  }
  
  .nav-btn {
    padding: 8px 16px;
    font-size: 14px;
  }
}
</style>

