<template>
  <div class="app-shell">
    <header class="site-header">
      <div class="header-inner">
        <div class="brand">
          <span class="brand-badge">🎮</span>
          <div>
            <h1>Rock Paper Scissors</h1>
            <p>Best of the board, clean UI, fast play</p>
          </div>
        </div>

        <div class="score-pill">
          <span>P1 {{ p1Wins }}</span>
          <span class="divider">•</span>
          <span>P2 {{ p2Wins }}</span>
        </div>
      </div>
    </header>

    <main class="main-content">
      <section class="game-card">
        <div class="players">
          <div class="player p1">
            <h3>P1</h3>
            <div class="choice">{{ p1Hidden ? '❓' : p1Emoji }}</div>
            <div class="wins">{{ p1Wins }} wins</div>
          </div>

          <div class="vs">VS</div>

          <div class="player p2">
            <h3>P2</h3>
            <div class="choice">{{ p2Hidden ? '❓' : p2Emoji }}</div>
            <div class="wins">{{ p2Wins }} wins</div>
          </div>
        </div>

        <div v-if="result" class="result-panel">
          <div class="result-text">{{ result }}</div>
          <button class="action-btn" @click="newGame">New Game</button>
        </div>

        <div v-else class="turn-panel">
          <div class="turn-title">{{ playerTurn }} choose:</div>
          <div class="buttons">
            <button class="choice-btn rock" @click="play('rock')">✊</button>
            <button class="choice-btn paper" @click="play('paper')">✋</button>
            <button class="choice-btn scissors" @click="play('scissors')">✂️</button>
          </div>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <p>Made with Vue 3 • Rock, Paper, Scissors</p>
    </footer>
  </div>
</template>

<script>
export default {
  data() {
    return {
      p1Choice: null,
      p2Choice: null,
      p1Wins: 0,
      p2Wins: 0,
      playerTurn: 'P1',
      result: null
    };
  },
  computed: {
    p1Emoji() {
      return this.choiceToEmoji(this.p1Choice);
    },
    p2Emoji() {
      return this.choiceToEmoji(this.p2Choice);
    },
    p1Hidden() {
      return this.result ? false : Boolean(this.p1Choice);
    },
    p2Hidden() {
      return this.result ? false : Boolean(this.p2Choice);
    }
  },
  methods: {
    choiceToEmoji(choice) {
      if (choice === 'rock') return '✊';
      if (choice === 'paper') return '✋';
      if (choice === 'scissors') return '✂️';
      return '';
    },
    play(choice) {
      if (this.result) return;

      if (this.playerTurn === 'P1') {
        this.p1Choice = choice;
        this.playerTurn = 'P2';
      } else {
        this.p2Choice = choice;
        setTimeout(() => this.finishRound(), 900);
      }
    },
    finishRound() {
      const beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' };

      if (this.p1Choice === this.p2Choice) {
        this.result = '🟰 Tie!';
      } else if (beats[this.p1Choice] === this.p2Choice) {
        this.p1Wins++;
        this.result = '🎉 P1 wins!';
      } else {
        this.p2Wins++;
        this.result = '🎉 P2 wins!';
      }
    },
    newGame() {
      this.p1Choice = null;
      this.p2Choice = null;
      this.playerTurn = 'P1';
      this.result = null;
    }
  }
};
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --bg1: #0f172a;
  --bg2: #111827;
  --card: rgba(15, 23, 42, 0.72);
  --card-border: rgba(255, 255, 255, 0.12);
  --text: #e5e7eb;
  --muted: #94a3b8;
  --accent: #38bdf8;
  --accent-2: #8b5cf6;
  --good: #22c55e;
  --warning: #f59e0b;
}

body {
  font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
  min-height: 100vh;
  color: var(--text);
  background:
    radial-gradient(circle at top, rgba(56, 189, 248, 0.22), transparent 35%),
    radial-gradient(circle at bottom right, rgba(139, 92, 246, 0.22), transparent 35%),
    linear-gradient(135deg, var(--bg1), var(--bg2));
}

.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.site-header {
  padding: 1.5rem 1rem;
  border-bottom: 1px solid var(--card-border);
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(18px);
}

.header-inner {
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.brand {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.brand-badge {
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.18), rgba(139, 92, 246, 0.18));
  border: 1px solid var(--card-border);
  font-size: 1.5rem;
}

.brand h1 {
  font-size: clamp(1.6rem, 4vw, 2.4rem);
  line-height: 1.1;
}

.brand p {
  color: var(--muted);
  margin-top: 0.2rem;
}

.score-pill {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.8rem 1rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid var(--card-border);
  color: var(--text);
  font-weight: 700;
}

.divider {
  color: var(--muted);
}

.main-content {
  flex: 1;
  display: grid;
  place-items: center;
  padding: 2rem 1rem;
}

.game-card {
  width: min(100%, 920px);
  padding: 2rem;
  border-radius: 28px;
  background: var(--card);
  border: 1px solid var(--card-border);
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(20px);
}

.players {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.player {
  text-align: center;
  padding: 1.5rem;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--card-border);
}

.player h3 {
  color: var(--muted);
  letter-spacing: 1px;
  margin-bottom: 1rem;
}

.choice {
  width: 108px;
  height: 108px;
  margin: 0 auto 0.8rem;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.14), rgba(139, 92, 246, 0.14));
  border: 1px solid rgba(255, 255, 255, 0.18);
  font-size: 3rem;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.06);
}

.wins {
  color: var(--muted);
  font-weight: 600;
}

.vs {
  font-size: 1.75rem;
  font-weight: 900;
  color: var(--accent);
  text-shadow: 0 0 20px rgba(56, 189, 248, 0.35);
}

.turn-panel,
.result-panel {
  margin-top: 1rem;
  padding: 1.5rem;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--card-border);
  text-align: center;
}

.turn-title {
  font-size: 1.15rem;
  color: var(--accent);
  margin-bottom: 1rem;
  font-weight: 700;
}

.buttons {
  display: flex;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.choice-btn,
.action-btn {
  border: none;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.choice-btn {
  width: 76px;
  height: 76px;
  border-radius: 20px;
  font-size: 1.7rem;
  color: white;
  background: linear-gradient(135deg, rgba(56, 189, 248, 0.9), rgba(139, 92, 246, 0.9));
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.22);
}

.choice-btn:hover,
.action-btn:hover {
  transform: translateY(-3px) scale(1.02);
}

.choice-btn.rock {
  background: linear-gradient(135deg, #334155, #0f172a);
}

.choice-btn.paper {
  background: linear-gradient(135deg, #0ea5e9, #2563eb);
}

.choice-btn.scissors {
  background: linear-gradient(135deg, #a855f7, #7c3aed);
}

.result-text {
  font-size: 1.4rem;
  font-weight: 800;
  margin-bottom: 1rem;
  color: #fbbf24;
}

.action-btn {
  padding: 0.9rem 1.4rem;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: white;
  font-weight: 800;
}

.site-footer {
  padding: 1.2rem;
  text-align: center;
  color: var(--muted);
  border-top: 1px solid var(--card-border);
  background: rgba(15, 23, 42, 0.45);
}

@media (max-width: 640px) {
  .players {
    grid-template-columns: 1fr;
  }

  .vs {
    order: -1;
  }

  .game-card {
    padding: 1.25rem;
  }

  .choice {
    width: 92px;
    height: 92px;
    font-size: 2.6rem;
  }
}
</style>