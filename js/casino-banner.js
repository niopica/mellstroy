/* ===== MELLSTROY CASINO - CASINO BANNER ===== */

class CasinoBanner {
  constructor() {
    this.banner = document.querySelector('.casino-banner');
    this.bannerContent = document.querySelector('.banner-content');
    this.bannerEffects = document.querySelector('.banner-effects');
    this.sparkles = document.querySelectorAll('.sparkle');
    this.isInitialized = false;

    this.init();
  }

  init() {
    if (!this.banner) {
      console.warn('Casino banner not found');
      return;
    }

    this.bindEvents();
    this.startAnimations();
    this.isInitialized = true;
    console.log('🎰 Casino banner initialized');
  }

  bindEvents() {
    // Обработка кликов по кнопкам
    const bannerBtns = document.querySelectorAll('.banner-btn');
    bannerBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        this.handleButtonClick(e);
      });

      btn.addEventListener('mouseenter', () => {
        this.handleButtonHover(btn);
      });

      btn.addEventListener('mouseleave', () => {
        this.handleButtonLeave(btn);
      });
    });

    // Обработка скролла для эффектов
    window.addEventListener('scroll', () => {
      this.handleScroll();
    });

    // Обработка изменения размера окна
    window.addEventListener('resize', () => {
      this.handleResize();
    });

    // Обработка видимости страницы
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pauseAnimations();
      } else {
        this.resumeAnimations();
      }
    });
  }

  handleButtonClick(e) {
    const btn = e.currentTarget;

    // Эффект клика
    btn.classList.add('btn-clicked');
    setTimeout(() => {
      btn.classList.remove('btn-clicked');
    }, 300);

    // Создаем эффект волны
    this.createRippleEffect(e);

    // Логируем действие
    const btnText = btn.textContent.trim();
    console.log(`Banner button clicked: ${btnText}`);
  }

  handleButtonHover(btn) {
    btn.classList.add('btn-hovered');

    // Создаем эффект свечения
    this.createGlowEffect(btn);
  }

  handleButtonLeave(btn) {
    btn.classList.remove('btn-hovered');
  }

  createRippleEffect(e) {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    const ripple = document.createElement('div');
    ripple.className = 'ripple-effect';
    ripple.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      left: ${x}px;
      top: ${y}px;
      background: rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      transform: scale(0);
      animation: ripple 0.6s ease-out;
      pointer-events: none;
      z-index: 1;
    `;

    btn.style.position = 'relative';
    btn.appendChild(ripple);

    setTimeout(() => {
      ripple.remove();
    }, 600);
  }

  createGlowEffect(btn) {
    const glow = document.createElement('div');
    glow.className = 'glow-effect';
    glow.style.cssText = `
      position: absolute;
      top: -5px;
      left: -5px;
      right: -5px;
      bottom: -5px;
      background: inherit;
      border-radius: inherit;
      filter: blur(10px);
      opacity: 0.5;
      z-index: -1;
      animation: glow 0.3s ease-in-out;
    `;

    btn.style.position = 'relative';
    btn.appendChild(glow);

    setTimeout(() => {
      glow.remove();
    }, 300);
  }

  startAnimations() {
    // Анимация появления контента
    if (this.bannerContent) {
      this.bannerContent.classList.add('animate-fadeIn');
    }

    // Анимация искр
    this.sparkles.forEach((sparkle, index) => {
      sparkle.style.animationDelay = `${index * 0.5}s`;
      sparkle.classList.add('animate-sparkle');
    });

    // Случайные эффекты
    this.startRandomEffects();
  }

  startRandomEffects() {
    // Случайные вспышки
    setInterval(() => {
      this.createRandomFlash();
    }, 5000 + Math.random() * 10000);

    // Случайные частицы
    setInterval(() => {
      this.createRandomParticle();
    }, 2000 + Math.random() * 3000);
  }

  createRandomFlash() {
    const flash = document.createElement('div');
    flash.className = 'random-flash';
    flash.style.cssText = `
      position: absolute;
      top: ${Math.random() * 100}%;
      left: ${Math.random() * 100}%;
      width: 100px;
      height: 100px;
      background: radial-gradient(circle, rgba(0, 224, 255, 0.3) 0%, transparent 70%);
      border-radius: 50%;
      animation: flash 1s ease-out;
      pointer-events: none;
      z-index: 1;
    `;

    this.banner.appendChild(flash);

    setTimeout(() => {
      flash.remove();
    }, 1000);
  }

  createRandomParticle() {
    const particle = document.createElement('div');
    particle.className = 'random-particle';
    particle.style.cssText = `
      position: absolute;
      top: ${Math.random() * 100}%;
      left: ${Math.random() * 100}%;
      width: 4px;
      height: 4px;
      background: ${this.getRandomColor()};
      border-radius: 50%;
      animation: particleFloat 3s ease-in-out infinite;
      pointer-events: none;
      z-index: 1;
    `;

    this.banner.appendChild(particle);

    setTimeout(() => {
      particle.remove();
    }, 3000);
  }

  getRandomColor() {
    const colors = ['#00e0ff', '#ff007a', '#c300ff', '#ffd700', '#00ff9c'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  handleScroll() {
    const scrollY = window.scrollY;
    const bannerHeight = this.banner.offsetHeight;

    // Эффект параллакса
    if (this.bannerEffects) {
      const parallaxSpeed = 0.5;
      this.bannerEffects.style.transform = `translateY(${scrollY * parallaxSpeed}px)`;
    }

    // Изменение прозрачности при скролле
    const opacity = Math.max(0, 1 - scrollY / bannerHeight);
    if (this.bannerContent) {
      this.bannerContent.style.opacity = opacity;
    }
  }

  handleResize() {
    // Пересчитываем позиции эффектов
    this.sparkles.forEach((sparkle) => {
      sparkle.style.animationDelay = `${Math.random() * 2}s`;
    });
  }

  pauseAnimations() {
    // Приостанавливаем анимации
    this.sparkles.forEach((sparkle) => {
      sparkle.style.animationPlayState = 'paused';
    });
  }

  resumeAnimations() {
    // Возобновляем анимации
    this.sparkles.forEach((sparkle) => {
      sparkle.style.animationPlayState = 'running';
    });
  }

  // Публичные методы
  triggerSpecialEffect(type) {
    switch (type) {
      case 'celebration':
        this.createCelebrationEffect();
        break;
      case 'fireworks':
        this.createFireworksEffect();
        break;
      case 'confetti':
        this.createConfettiEffect();
        break;
    }
  }

  createCelebrationEffect() {
    // Создаем эффект празднования
    for (let i = 0; i < 20; i++) {
      setTimeout(() => {
        this.createRandomParticle();
      }, i * 100);
    }
  }

  createFireworksEffect() {
    // Создаем эффект фейерверка
    const colors = ['#00e0ff', '#ff007a', '#c300ff', '#ffd700'];

    colors.forEach((color, index) => {
      setTimeout(() => {
        const firework = document.createElement('div');
        firework.style.cssText = `
          position: absolute;
          top: ${Math.random() * 50 + 25}%;
          left: ${Math.random() * 50 + 25}%;
          width: 200px;
          height: 200px;
          background: radial-gradient(circle, ${color} 0%, transparent 70%);
          border-radius: 50%;
          animation: firework 2s ease-out;
          pointer-events: none;
          z-index: 1;
        `;

        this.banner.appendChild(firework);

        setTimeout(() => {
          firework.remove();
        }, 2000);
      }, index * 500);
    });
  }

  createConfettiEffect() {
    // Создаем эффект конфетти
    for (let i = 0; i < 50; i++) {
      setTimeout(() => {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
          position: absolute;
          top: -10px;
          left: ${Math.random() * 100}%;
          width: 10px;
          height: 10px;
          background: ${this.getRandomColor()};
          animation: confettiFall 3s ease-in-out forwards;
          pointer-events: none;
          z-index: 1;
        `;

        this.banner.appendChild(confetti);

        setTimeout(() => {
          confetti.remove();
        }, 3000);
      }, i * 50);
    }
  }
}

// Инициализация баннера казино
document.addEventListener('DOMContentLoaded', () => {
  window.casinoBanner = new CasinoBanner();
});

// Экспорт для модулей
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CasinoBanner;
}
