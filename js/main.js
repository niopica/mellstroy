/* ===== MELLSTROY CASINO - MAIN CONTROLLER ===== */

class MainController {
  constructor() {
    this.isInitialized = false;
    this.components = {};
    this.isActive = true;

    this.init();
  }

  init() {
    this.bindEvents();
    this.initializeComponents();
    this.startMainLoop();
    this.isInitialized = true;

    console.log('🎰 Mellstroy Casino initialized successfully!');

    // Показываем приветственное сообщение
    setTimeout(() => {
      this.showWelcomeMessage();
    }, 2000);
  }

  bindEvents() {
    // Обработка изменения видимости страницы
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseAll();
      } else {
        this.resumeAll();
      }
    });

    // Обработка закрытия страницы
    window.addEventListener('beforeunload', () => {
      this.cleanup();
    });

    // Обработка ошибок
    window.addEventListener('error', (e) => {
      console.error('Global error:', e.error);
    });

    // Обработка клавиатурных shortcuts
    document.addEventListener('keydown', (e) => {
      this.handleKeyboardShortcuts(e);
    });
  }

  initializeComponents() {
    // Инициализируем компоненты
    this.components = {
      musicPlayer: window.musicPlayer,
      counters: window.counters,
      donations: window.donations,
      events: window.events,
      navigation: window.navigation,
      casinoBanner: window.casinoBanner,
    };

    // Проверяем инициализацию компонентов
    Object.keys(this.components).forEach((key) => {
      if (this.components[key] && this.components[key].isInitialized) {
        console.log(`✅ ${key} initialized`);
      } else {
        console.warn(`⚠️ ${key} not initialized`);
      }
    });
  }

  startMainLoop() {
    // Основной цикл обновления
    setInterval(() => {
      this.update();
    }, 1000);
  }

  update() {
    if (!this.isActive) return;

    // Обновляем компоненты
    this.updateComponents();

    // Проверяем производительность
    this.checkPerformance();
  }

  updateComponents() {
    // Обновляем счётчики
    if (this.components.counters) {
      // Счётчики обновляются сами
    }

    // Обновляем донаты
    if (this.components.donations) {
      // Донаты обновляются сами
    }

    // Обновляем события
    if (this.components.events) {
      // События обновляются сами
    }
  }

  checkPerformance() {
    // Проверяем производительность каждые 30 секунд
    if (Date.now() % 30000 < 1000) {
      this.cleanupMemory();
    }
  }

  cleanupMemory() {
    // Очищаем память от неиспользуемых элементов
    const elements = document.querySelectorAll('.donation-item, .event-notification');
    if (elements.length > 20) {
      // Удаляем старые элементы
      for (let i = 0; i < elements.length - 15; i++) {
        if (elements[i].parentNode) {
          elements[i].parentNode.removeChild(elements[i]);
        }
      }
    }
  }

  handleKeyboardShortcuts(e) {
    if (e.target.tagName === 'INPUT') return;

    switch (e.code) {
      case 'KeyM':
        if (this.components.musicPlayer) {
          this.components.musicPlayer.togglePlayPause();
        }
        break;
      case 'KeyD':
        if (this.components.donations) {
          this.components.donations.spawnCustomDonation(1000, '₽', 'Тестовый донат!', 'keyboard_user');
        }
        break;
      case 'KeyE':
        if (this.components.events) {
          this.components.events.triggerCustomEvent('custom', 'Тестовое событие!', 'Нажата клавиша E', '🎉', '#00ff9c');
        }
        break;
      case 'KeyG':
        window.location.href = 'pages/games.html';
        break;
      case 'KeyS':
        window.location.href = 'pages/stream.html';
        break;
    }
  }

  showWelcomeMessage() {
    if (this.components.events) {
      this.components.events.triggerCustomEvent(
        'welcome',
        'Добро пожаловать!',
        'Нажмите M для музыки, D для доната, E для события',
        '🎉',
        '#00ff9c'
      );
    }
  }

  pauseAll() {
    this.isActive = false;
    Object.values(this.components).forEach((component) => {
      if (component && typeof component.pause === 'function') {
        component.pause();
      }
    });
  }

  resumeAll() {
    this.isActive = true;
    Object.values(this.components).forEach((component) => {
      if (component && typeof component.resume === 'function') {
        component.resume();
      }
    });
  }

  cleanup() {
    this.pauseAll();
    Object.values(this.components).forEach((component) => {
      if (component && typeof component.cleanup === 'function') {
        component.cleanup();
      }
    });
  }

  // Публичные методы
  getComponent(name) {
    return this.components[name];
  }

  getAllComponents() {
    return this.components;
  }

  isComponentInitialized(name) {
    return this.components[name] && this.components[name].isInitialized;
  }

  showNotification(message, type = 'info') {
    if (this.components.events) {
      this.components.events.triggerCustomEvent(type, message, '', 'ℹ️', '#00e0ff');
    }
  }

  triggerSpecialEvent(type) {
    switch (type) {
      case 'bigWin':
        this.handleBigWin();
        break;
      case 'jackpot':
        this.handleJackpot();
        break;
      case 'celebration':
        this.handleCelebration();
        break;
    }
  }

  handleBigWin() {
    if (this.components.events) {
      this.components.events.triggerCustomEvent(
        'bigWin',
        'БОЛЬШОЙ ВЫИГРЫШ!',
        'Поздравляем с крупной победой!',
        '🎉',
        '#ffd700'
      );
    }

    if (this.components.donations) {
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          this.components.donations.spawnMoneyItem();
        }, i * 200);
      }
    }
  }

  handleJackpot() {
    if (this.components.events) {
      this.components.events.triggerCustomEvent('jackpot', 'ДЖЕКПОТ!', 'Невероятная удача!', '💰', '#ffd700');
    }

    if (this.components.casinoBanner) {
      this.components.casinoBanner.triggerSpecialEffect('fireworks');
    }
  }

  handleCelebration() {
    if (this.components.casinoBanner) {
      this.components.casinoBanner.triggerSpecialEffect('celebration');
    }

    if (this.components.donations) {
      for (let i = 0; i < 10; i++) {
        setTimeout(() => {
          this.components.donations.spawnMoneyItem();
        }, i * 100);
      }
    }
  }

  getDebugInfo() {
    return {
      isInitialized: this.isInitialized,
      isActive: this.isActive,
      components: Object.keys(this.components).map((key) => ({
        name: key,
        initialized: this.components[key]?.isInitialized || false,
      })),
      timestamp: new Date().toISOString(),
    };
  }

  logDebugInfo() {
    console.log('🎰 Mellstroy Casino Debug Info:', this.getDebugInfo());
  }
}

// Инициализация главного контроллера
document.addEventListener('DOMContentLoaded', () => {
  window.mainController = new MainController();
});

// Глобальные функции для отладки
window.debugCasino = () => {
  if (window.mainController) {
    window.mainController.logDebugInfo();
  }
};

window.testBigWin = () => {
  if (window.mainController) {
    window.mainController.triggerSpecialEvent('bigWin');
  }
};

window.testJackpot = () => {
  if (window.mainController) {
    window.mainController.triggerSpecialEvent('jackpot');
  }
};

window.testCelebration = () => {
  if (window.mainController) {
    window.mainController.triggerSpecialEvent('celebration');
  }
};

// Экспорт для модулей
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MainController;
}
