/* ===== MELLSTROY CASINO - EVENTS ===== */

class Events {
  constructor() {
    this.container = document.getElementById('event-notifications');
    this.events = [];
    this.isActive = true;
    this.eventInterval = null;
    this.isInitialized = false;

    // Настройки
    this.settings = {
      minInterval: 30000, // 30 секунд
      maxInterval: 60000, // 60 секунд
      displayDuration: 5000, // 5 секунд показа
      maxEvents: 3, // максимум событий на экране
    };

    this.init();
  }

  init() {
    if (!this.container) {
      console.warn('Event notifications container not found');
      return;
    }

    this.bindEvents();
    this.startRandomEvents();
    this.isInitialized = true;
    console.log('🎉 Events initialized');
  }

  bindEvents() {
    // Пауза/возобновление при изменении видимости страницы
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pause();
      } else {
        this.resume();
      }
    });

    // Очистка при закрытии страницы
    window.addEventListener('beforeunload', () => {
      this.cleanup();
    });
  }

  startRandomEvents() {
    if (this.eventInterval) {
      clearInterval(this.eventInterval);
    }

    const scheduleNext = () => {
      const interval =
        this.settings.minInterval + Math.random() * (this.settings.maxInterval - this.settings.minInterval);

      this.eventInterval = setTimeout(() => {
        if (this.isActive && this.events.length < this.settings.maxEvents) {
          this.triggerRandomEvent();
        }
        scheduleNext();
      }, interval);
    };

    scheduleNext();
  }

  triggerRandomEvent() {
    const event = this.generateRandomEvent();
    this.showEvent(event);
  }

  generateRandomEvent() {
    const eventTypes = [
      {
        type: 'police',
        icon: '🚨',
        title: 'Вас ищет МВД!',
        message: 'Мелстрой снова в эфире!',
        color: '#ff2d55',
        sound: 'police',
      },
      {
        type: 'youtube',
        icon: '❌',
        title: 'YouTube забанил ваш канал!',
        message: 'Но мы не сдаёмся!',
        color: '#ff2d55',
        sound: 'ban',
      },
      {
        type: 'donation',
        icon: '💰',
        title: 'Новый донат от подписчика!',
        message: 'Спасибо за поддержку!',
        color: '#00ff9c',
        sound: 'donation',
      },
      {
        type: 'stream',
        icon: '🔥',
        title: 'Мелстрой снова в эфире!',
        message: 'Присоединяйтесь к стриму!',
        color: '#6c00ff',
        sound: 'stream',
      },
      {
        type: 'casino',
        icon: '🎰',
        title: 'Казино открылось!',
        message: 'Играйте и выигрывайте!',
        color: '#ffd700',
        sound: 'casino',
      },
      {
        type: 'help',
        icon: '💖',
        title: 'Помощь людям!',
        message: 'Мелстрой помогает нуждающимся!',
        color: '#ff007a',
        sound: 'help',
      },
      {
        type: 'rolls',
        icon: '🚗',
        title: 'Новый Rolls Royce!',
        message: 'Мелстрой купил новую машину!',
        color: '#00e0ff',
        sound: 'car',
      },
      {
        type: 'victory',
        icon: '🏆',
        title: 'Победа!',
        message: 'Мелстрой выиграл в казино!',
        color: '#ffd700',
        sound: 'victory',
      },
    ];

    return eventTypes[Math.floor(Math.random() * eventTypes.length)];
  }

  showEvent(event) {
    const eventElement = this.createEventElement(event);
    this.container.appendChild(eventElement);

    this.events.push({
      element: eventElement,
      data: event,
      startTime: Date.now(),
    });

    // Анимация появления
    setTimeout(() => {
      eventElement.classList.add('show');
    }, 100);

    // Воспроизведение звука
    this.playEventSound(event.sound);

    // Специальные действия для некоторых событий
    this.handleSpecialEvent(event);

    // Удаление через время
    setTimeout(() => {
      this.removeEvent(eventElement);
    }, this.settings.displayDuration);
  }

  createEventElement(event) {
    const element = document.createElement('div');
    element.className = `event-notification ${event.type}`;
    element.style.setProperty('--event-color', event.color);

    element.innerHTML = `
      <div class="event-content">
        <div class="event-icon">${event.icon}</div>
        <div class="event-text">
          <div class="event-title">${event.title}</div>
          <div class="event-message">${event.message}</div>
        </div>
        <button class="event-close" onclick="this.parentElement.parentElement.remove()">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `;

    // Обработчик клика
    element.addEventListener('click', (clickEvent) => {
      this.handleEventClick(clickEvent);
    });

    return element;
  }

  handleEventClick(event) {
    // Проверяем, что event и event.target существуют
    if (!event || !event.target) {
      console.warn('Invalid event object in handleEventClick');
      return;
    }

    // Эффект при клике
    const element = event.target.closest('.event-notification');
    if (element) {
      element.classList.add('event-clicked');
      setTimeout(() => {
        element.classList.remove('event-clicked');
      }, 300);
    }

    // Специальные действия
    switch (event.type) {
      case 'stream':
        window.location.href = 'pages/stream.html';
        break;
      case 'casino':
        window.location.href = 'pages/games.html';
        break;
      case 'donation':
        scrollToDonations();
        break;
    }
  }

  handleSpecialEvent(event) {
    switch (event.type) {
      case 'donation':
        // Спавним донат
        if (window.donations) {
          const amounts = [1000, 5000, 10000];
          const amount = amounts[Math.floor(Math.random() * amounts.length)];
          window.donations.spawnCustomDonation(amount, '₽', 'Спасибо за поддержку!', 'event_donator');
        }
        break;
      case 'casino':
        // Спавним денежные предметы
        if (window.donations) {
          for (let i = 0; i < 3; i++) {
            setTimeout(() => {
              window.donations.spawnMoneyItem();
            }, i * 500);
          }
        }
        break;
      case 'rolls':
        // Анимация машины
        this.createCarAnimation();
        break;
    }
  }

  createCarAnimation() {
    const car = document.createElement('div');
    car.className = 'car-animation';
    car.innerHTML = '🚗';
    car.style.cssText = `
      position: fixed;
      top: 50%;
      left: -100px;
      font-size: 3rem;
      z-index: 1000;
      animation: carDrive 3s ease-in-out;
      pointer-events: none;
    `;

    document.body.appendChild(car);

    setTimeout(() => {
      car.remove();
    }, 3000);
  }

  playEventSound(soundType) {
    // Здесь можно добавить воспроизведение звуков
    // Пока что просто логируем
    console.log(`Playing sound: ${soundType}`);
  }

  removeEvent(element) {
    // Анимация исчезновения
    element.classList.add('hide');

    setTimeout(() => {
      if (element.parentNode) {
        element.parentNode.removeChild(element);
      }

      // Удаляем из массива
      this.events = this.events.filter((e) => e.element !== element);
    }, 300);
  }

  pause() {
    this.isActive = false;
    if (this.eventInterval) {
      clearInterval(this.eventInterval);
    }
  }

  resume() {
    this.isActive = true;
    this.startRandomEvents();
  }

  cleanup() {
    this.pause();
    this.events.forEach((event) => {
      if (event.element.parentNode) {
        event.element.parentNode.removeChild(event.element);
      }
    });
    this.events = [];
  }

  // Публичные методы
  triggerCustomEvent(type, title, message, icon = '🎉', color = '#6c00ff') {
    const event = {
      type: type,
      icon: icon,
      title: title,
      message: message,
      color: color,
      sound: 'custom',
    };

    this.showEvent(event);
  }

  setEventInterval(min, max) {
    this.settings.minInterval = min;
    this.settings.maxInterval = max;
    if (this.isActive) {
      this.startRandomEvents();
    }
  }

  setDisplayDuration(duration) {
    this.settings.displayDuration = duration;
  }

  setMaxEvents(max) {
    this.settings.maxEvents = max;
  }

  getActiveEvents() {
    return this.events.length;
  }
}

// Функция для прокрутки к донатам
function scrollToDonations() {
  const donationsSection = document.getElementById('donations');
  if (donationsSection) {
    donationsSection.scrollIntoView({ behavior: 'smooth' });
  }
}

// Инициализация событий
document.addEventListener('DOMContentLoaded', () => {
  window.events = new Events();
});

// Экспорт для модулей
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Events;
}
