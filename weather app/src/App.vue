<template>
  <div class="app">
    <header>SKY HIGH</header>
    <center><p style="font-family: 'Lucida Sans', 'Lucida Sans Regular', 'Lucida Grande', 'Lucida Sans Unicode', Geneva, Verdana, sans-serif; font-size: 1.2rem;">THIS IS SKY HIGH COOPERATIONS</p></center>
        <center><p style="font-family: 'Lucida Sans', 'Lucida Sans Regular', 'Lucida Grande', 'Lucida Sans Unicode', Geneva, Verdana, sans-serif; font-size: 1.2rem;"><b>WELCOME!</b></p></center>
    <main>
      <div class="search">
        <input v-model="city" @keyup.enter="getWeather" placeholder="Search for a city..." />
        <button @click="getWeather">{{ loading ? '🔄' : 'SEARCH' }}</button>
      </div>

      <div v-if="loading">Loading...</div>
      <div v-if="error" class="error">{{ error }}</div>

      <div v-if="weather" class="weather">
        <h2>{{ weather.name }}, {{ weather.sys.country }}</h2>
        <p>🐦‍🔥 Temperature: {{ (weather.main.temp - 273.15).toFixed(1) }}°C</p>
        <p>💦 Humidity: {{ weather.main.humidity }}%</p>
        <p>💨 Wind Speed: {{ weather.wind.speed }} m/s</p>
        <p>🌦️ Current Weather description: {{ weather.weather[0].description }}</p>
      </div>
    </main>

    <footer>SKY HIGH.2026</footer>
  </div>
</template>

<script>
import axios from "axios";

export default {
  data() { return { city: "", weather: null, error: "", loading: false }; },
  methods: {
    async getWeather() {
      this.loading = true; this.error = ""; this.weather = null;

      try {
        const { data } = await axios.get(
          `https://api.openweathermap.org/data/2.5/weather?q=${this.city}&appid=e3dc438716e05464c3768720c3ace1e8`
        );
        this.weather = data;
      } catch {
        this.error = "City not found";
      }

      this.loading = false;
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

body {
  font-family: system-ui, sans-serif;
  background: linear-gradient(190deg, blue 25%, purple 75%);
  min-height: 100vh;
  color: white;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

header {
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(20px);
  padding: 20px;
  text-align: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 1.8rem;
  font-weight: 700;
  background: linear-gradient(45deg, blue, purple);
}

main {
  flex: 1;
  padding: 40px 20px;
  max-width: 400px;
  margin: 0 auto;
}

.search {
  display: flex;
  gap: 10px;
  margin-bottom: 30px;
  background:linear-gradient(30deg, rgba(21, 29, 30, 0.3), rgba(247, 248, 250, 0.3));
  border-radius: 25px;
  padding: 7px;
  backdrop-filter: blur(10px);
}

input {
  flex: 1;
  background: transparent;
  border: none;
  padding: 15px 20px;
  color: white;
  font-size: 1.1rem;
}

input::placeholder {
  color: #aaa;
}

button {
  background: linear-gradient(45deg, #667eea, #764ba2);
  border: none;
  padding: 15px 25px;
  border-radius: 20px;
  color: white;
  font-weight: 600;
  cursor: pointer;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

.weather {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  padding: 30px;
  backdrop-filter: blur(15px);
  text-align: center;
}

.weather h2 {
  font-size: 1.8rem;
  margin-bottom: 20px;
}

.weather p {
  margin: 12px 0;
  font-size: 1.2rem;
}

.error {
  color: #ff6b6b;
  padding: 20px;
  background: rgba(255, 0, 0, 0.1);
  border-radius: 15px;
  margin: 20px 0;
  text-align: center;
}

footer {
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(20px);
  padding: 15px;
  text-align: center;
  font-size: 0.9rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

@media (max-width: 500px) {
  .search {
    flex-direction: column;
  }

  main {
    padding: 20px 15px;
  }
}
</style>