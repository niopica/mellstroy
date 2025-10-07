/* ===== MELLSTROY CASINO - NAVIGATION ===== */

class Navigation {
  constructor() {
    this.navbar = document.querySelector('.navbar');
    this.navMenu = document.getElementById('nav-menu');
    this.navToggle = document.getElementById('nav-toggle');
    this.navLinks = document.querySelectorAll('.nav-link');
    this.isMenuOpen = false;
    this.isInitialized = false;
    this.scrollThreshold = 100;

    this.init();
  }

  init() {
    if (!this.navbar || !this.navMenu || !this.navToggle) {
      console.warn('Navigation elements not found');
      return;
    }

    this.bindEvents();
    this.updateActiveLink();
    this.handleScroll();
    this.isInitialized = true;
    console.log('🧭 Navigation initialized');
  }

  bindEvents() {
    // Переключение мобильного меню
    if (this.navToggle) {
      this.navToggle.addEventListener('click', () => {
        this.toggleMobileMenu();
      });
    }

    // Закрытие меню при клике на ссылку
    this.navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (this.isMenuOpen) {
          this.closeMobileMenu();
        }
      });
    });

    // Закрытие меню при клике вне его
    document.addEventListener('click', (e) => {
      if (this.isMenuOpen && !this.navMenu.contains(e.target) && !this.navToggle.contains(e.target)) {
        this.closeMobileMenu();
      }
    });

    // Обработка скролла
    window.addEventListener('scroll', () => {
      this.handleScroll();
    });

    // Обработка изменения размера окна
    window.addEventListener('resize', () => {
      this.handleResize();
    });

    // Клавиатурные shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;

      switch (e.code) {
        case 'Escape':
          if (this.isMenuOpen) {
            this.closeMobileMenu();
          }
          break;
      }
    });
  }

  toggleMobileMenu() {
    if (this.isMenuOpen) {
      this.closeMobileMenu();
    } else {
      this.openMobileMenu();
    }
  }

  openMobileMenu() {
    this.isMenuOpen = true;
    this.navMenu.classList.add('mobile-open');
    this.navToggle.classList.add('active');
    document.body.classList.add('menu-open');

    // Анимация появления ссылок
    this.navLinks.forEach((link, index) => {
      link.style.animationDelay = `${index * 0.1}s`;
      link.classList.add('animate-slideInLeft');
    });
  }

  closeMobileMenu() {
    this.isMenuOpen = false;
    this.navMenu.classList.remove('mobile-open');
    this.navToggle.classList.remove('active');
    document.body.classList.remove('menu-open');

    // Убираем анимации
    this.navLinks.forEach((link) => {
      link.classList.remove('animate-slideInLeft');
      link.style.animationDelay = '';
    });
  }

  handleScroll() {
    const scrollY = window.scrollY;

    // Добавляем/убираем класс для изменения фона навбара
    if (scrollY > this.scrollThreshold) {
      this.navbar.classList.add('scrolled');
    } else {
      this.navbar.classList.remove('scrolled');
    }

    // Обновляем активную ссылку
    this.updateActiveLink();
  }

  updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.scrollY;

    let currentSection = '';

    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 100;
      const sectionHeight = section.offsetHeight;

      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        currentSection = section.getAttribute('id');
      }
    });

    // Обновляем активную ссылку
    this.navLinks.forEach((link) => {
      link.classList.remove('active');

      const href = link.getAttribute('href');
      if (href === `#${currentSection}` || (href === 'index.html' && currentSection === '')) {
        link.classList.add('active');
      }
    });
  }

  handleResize() {
    // Закрываем мобильное меню при изменении размера
    if (window.innerWidth > 768 && this.isMenuOpen) {
      this.closeMobileMenu();
    }
  }

  // Публичные методы
  smoothScrollTo(target) {
    const element = document.querySelector(target);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }

  setActiveLink(href) {
    this.navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === href) {
        link.classList.add('active');
      }
    });
  }

  // Метод для программного открытия/закрытия меню
  toggleMenu() {
    this.toggleMobileMenu();
  }

  // Метод для получения состояния меню
  isMenuOpen() {
    return this.isMenuOpen;
  }
}

// Инициализация навигации
document.addEventListener('DOMContentLoaded', () => {
  window.navigation = new Navigation();
});

// Экспорт для модулей
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Navigation;
}
