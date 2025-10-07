/* ===== MELLSTROY CASINO - COUNTERS ===== */

class Counters {
  constructor() {
    this.timeCounter = document.getElementById('time-counter');
    this.profitCounter = document.getElementById('profit-counter');
    this.startTime = Date.now();
    this.isInitialized = false;
    this.profitPerSecond = 24.36;
    this.totalProfit = 122430;
    this.interval = null;

    this.init();
  }

  init() {
    if (!this.timeCounter || !this.profitCounter) {
      console.warn('Counter elements not found');
      return;
    }

    this.loadState();
    this.startCounters();
    this.isInitialized = true;
    console.log('⏱️ Counters initialized');
  }

  loadState() {
    const savedState = localStorage.getItem('counters_state');
    if (savedState) {
      const state = JSON.parse(savedState);
      this.startTime = state.startTime || Date.now();
      this.totalProfit = state.totalProfit || 122430;
    }
  }

  saveState() {
    const state = {
      startTime: this.startTime,
      totalProfit: this.totalProfit,
    };
    localStorage.setItem('counters_state', JSON.stringify(state));
  }

  startCounters() {
    this.interval = setInterval(() => {
      this.updateTimeCounter();
      this.updateProfitCounter();
    }, 1000);

    // Обновляем сразу
    this.updateTimeCounter();
    this.updateProfitCounter();
  }

  updateTimeCounter() {
    const currentTime = Date.now();
    const timeSpent = currentTime - this.startTime;
    const hours = Math.floor(timeSpent / (1000 * 60 * 60));
    const minutes = Math.floor((timeSpent % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeSpent % (1000 * 60)) / 1000);

    const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds
      .toString()
      .padStart(2, '0')}`;

    if (this.timeCounter) {
      this.timeCounter.textContent = timeString;
    }
  }

  updateProfitCounter() {
    const currentTime = Date.now();
    const timeSpent = (currentTime - this.startTime) / 1000; // в секундах
    const additionalProfit = timeSpent * this.profitPerSecond;
    const currentTotal = this.totalProfit + additionalProfit;

    const profitString = `+$${currentTotal.toFixed(2)}`;

    if (this.profitCounter) {
      this.profitCounter.textContent = profitString;
    }
  }

  // Публичные методы
  resetCounters() {
    this.startTime = Date.now();
    this.totalProfit = 122430;
    this.saveState();
  }

  setProfitPerSecond(amount) {
    this.profitPerSecond = amount;
  }

  addProfit(amount) {
    this.totalProfit += amount;
    this.saveState();
  }

  getTimeSpent() {
    return Date.now() - this.startTime;
  }

  getTotalProfit() {
    const currentTime = Date.now();
    const timeSpent = (currentTime - this.startTime) / 1000;
    return this.totalProfit + timeSpent * this.profitPerSecond;
  }

  pause() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  resume() {
    if (!this.interval) {
      this.startCounters();
    }
  }

  cleanup() {
    this.pause();
    this.saveState();
  }
}

// Инициализация счётчиков
document.addEventListener('DOMContentLoaded', () => {
  window.counters = new Counters();
});

// Экспорт для модулей
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Counters;
}
