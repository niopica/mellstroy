/* ===== MELLSTROY CASINO - HELP PAGE ===== */

class HelpPage {
  constructor() {
    this.helpCards = document.getElementById('help-cards');
    this.sortSelect = document.getElementById('sort-by');
    this.filterSelect = document.getElementById('filter-type');
    this.helpForm = document.getElementById('help-form');
    this.isInitialized = false;

    // Данные помощи
    this.helpData = [
      {
        id: 1,
        type: 'medical',
        title: 'Операция на сердце',
        description: 'Срочная операция на сердце для ребенка 5 лет',
        amount: 500000,
        person: 'Мария К.',
        date: '2024-12-15',
        quote: 'Спасибо за спасение жизни моего ребенка!',
      },
      {
        id: 2,
        type: 'housing',
        title: 'Ремонт квартиры',
        description: 'Помощь в ремонте квартиры после пожара',
        amount: 200000,
        person: 'Алексей В.',
        date: '2024-12-14',
        quote: 'Теперь у нас есть дом!',
      },
      {
        id: 3,
        type: 'education',
        title: 'Обучение в университете',
        description: 'Оплата обучения талантливого студента',
        amount: 150000,
        person: 'Елена С.',
        date: '2024-12-13',
        quote: 'Мечта сбылась!',
      },
      {
        id: 4,
        type: 'medical',
        title: 'Лечение онкологии',
        description: 'Дорогостоящее лечение онкологического заболевания',
        amount: 800000,
        person: 'Дмитрий Р.',
        date: '2024-12-12',
        quote: 'Подарили надежду на жизнь!',
      },
      {
        id: 5,
        type: 'other',
        title: 'Помощь семье',
        description: 'Материальная помощь многодетной семье',
        amount: 100000,
        person: 'Анна М.',
        date: '2024-12-11',
        quote: 'Спасибо за поддержку!',
      },
    ];

    this.init();
  }

  init() {
    if (!this.helpCards) {
      console.warn('Help page elements not found');
      return;
    }

    this.bindEvents();
    this.renderHelpCards();
    this.isInitialized = true;
    console.log('💎 Help page initialized');
  }

  bindEvents() {
    // Сортировка и фильтрация
    if (this.sortSelect) {
      this.sortSelect.addEventListener('change', () => {
        this.renderHelpCards();
      });
    }

    if (this.filterSelect) {
      this.filterSelect.addEventListener('change', () => {
        this.renderHelpCards();
      });
    }

    // Форма запроса помощи
    if (this.helpForm) {
      this.helpForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.submitHelpRequest();
      });
    }
  }

  renderHelpCards() {
    if (!this.helpCards) return;

    let filteredData = [...this.helpData];

    // Фильтрация по типу
    const filterType = this.filterSelect ? this.filterSelect.value : 'all';
    if (filterType !== 'all') {
      filteredData = filteredData.filter((item) => item.type === filterType);
    }

    // Сортировка
    const sortBy = this.sortSelect ? this.sortSelect.value : 'date';
    filteredData.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.date) - new Date(a.date);
        case 'amount':
          return b.amount - a.amount;
        case 'type':
          return a.type.localeCompare(b.type);
        default:
          return 0;
      }
    });

    // Очистка контейнера
    this.helpCards.innerHTML = '';

    // Рендеринг карточек
    filteredData.forEach((item, index) => {
      const card = this.createHelpCard(item);
      card.style.animationDelay = `${index * 0.1}s`;
      this.helpCards.appendChild(card);
    });
  }

  createHelpCard(item) {
    const card = document.createElement('div');
    card.className = 'help-card';
    card.setAttribute('data-id', item.id);

    const typeLabels = {
      medical: 'Медицинская',
      housing: 'Жилищная',
      education: 'Образование',
      other: 'Другое',
    };

    const typeIcons = {
      medical: '🏥',
      housing: '🏠',
      education: '🎓',
      other: '🤝',
    };

    card.innerHTML = `
      <div class="help-card-header">
        <div class="help-card-type ${item.type}">
          ${typeIcons[item.type]} ${typeLabels[item.type]}
        </div>
        <div class="help-card-date">${this.formatDate(item.date)}</div>
      </div>
      <div class="help-card-content">
        <h3 class="help-card-title">${item.title}</h3>
        <p class="help-card-description">${item.description}</p>
        <div class="help-card-quote">"${item.quote}"</div>
      </div>
      <div class="help-card-footer">
        <div class="help-card-amount">${this.formatAmount(item.amount)}</div>
        <div class="help-card-person">${item.person}</div>
      </div>
    `;

    return card;
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  formatAmount(amount) {
    return new Intl.NumberFormat('ru-RU').format(amount) + '₽';
  }

  submitHelpRequest() {
    const formData = new FormData(this.helpForm);
    const requestData = {
      name: formData.get('name'),
      type: formData.get('type'),
      amount: parseInt(formData.get('amount')),
      description: formData.get('description'),
      contact: formData.get('contact'),
      date: new Date().toISOString().split('T')[0],
    };

    // Валидация
    if (!this.validateRequest(requestData)) {
      return;
    }

    // Добавление нового запроса
    this.addHelpRequest(requestData);

    // Очистка формы
    this.helpForm.reset();

    // Показ уведомления
    this.showNotification('Запрос отправлен! Мы рассмотрим его в ближайшее время.', 'success');
  }

  validateRequest(data) {
    if (!data.name || data.name.length < 2) {
      this.showNotification('Имя должно содержать минимум 2 символа', 'error');
      return false;
    }

    if (!data.type) {
      this.showNotification('Выберите тип помощи', 'error');
      return false;
    }

    if (!data.amount || data.amount < 1000 || data.amount > 1000000) {
      this.showNotification('Сумма должна быть от 1,000 до 1,000,000₽', 'error');
      return false;
    }

    if (!data.description || data.description.length < 10) {
      this.showNotification('Описание должно содержать минимум 10 символов', 'error');
      return false;
    }

    if (!data.contact || data.contact.length < 5) {
      this.showNotification('Контактная информация должна содержать минимум 5 символов', 'error');
      return false;
    }

    return true;
  }

  addHelpRequest(requestData) {
    const newId = Math.max(...this.helpData.map((item) => item.id)) + 1;
    const newItem = {
      id: newId,
      ...requestData,
      person: requestData.name,
      quote: 'Спасибо за помощь!',
    };

    this.helpData.unshift(newItem);
    this.renderHelpCards();
  }

  showNotification(message, type = 'info') {
    if (window.mainController && window.mainController.getComponent('events')) {
      const events = window.mainController.getComponent('events');
      events.triggerCustomEvent(
        type,
        message,
        '',
        type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️',
        type === 'success' ? '#00ff9c' : type === 'error' ? '#ff007a' : '#00e0ff'
      );
    }
  }

  // Публичные методы
  addHelpCase(type, title, description, amount, person, quote) {
    const newId = Math.max(...this.helpData.map((item) => item.id)) + 1;
    const newItem = {
      id: newId,
      type,
      title,
      description,
      amount,
      person,
      date: new Date().toISOString().split('T')[0],
      quote,
    };

    this.helpData.unshift(newItem);
    this.renderHelpCards();
  }

  updateStats() {
    const totalAmount = this.helpData.reduce((sum, item) => sum + item.amount, 0);
    const totalPeople = this.helpData.length;
    const medicalCases = this.helpData.filter((item) => item.type === 'medical').length;
    const housingCases = this.helpData.filter((item) => item.type === 'housing').length;

    // Обновляем статистику на странице
    const statValueElements = document.querySelectorAll('.stat-value');
    if (statValueElements.length >= 4) {
      statValueElements[0].textContent = this.formatAmount(totalAmount);
      statValueElements[1].textContent = totalPeople.toString();
      statValueElements[2].textContent = medicalCases.toString();
      statValueElements[3].textContent = housingCases.toString();
    }
  }

  getHelpStats() {
    const totalAmount = this.helpData.reduce((sum, item) => sum + item.amount, 0);
    const totalPeople = this.helpData.length;
    const medicalCases = this.helpData.filter((item) => item.type === 'medical').length;
    const housingCases = this.helpData.filter((item) => item.type === 'housing').length;

    return {
      totalAmount,
      totalPeople,
      medicalCases,
      housingCases,
    };
  }
}

// Инициализация страницы помощи
document.addEventListener('DOMContentLoaded', () => {
  window.helpPage = new HelpPage();
});

// Экспорт для модулей
if (typeof module !== 'undefined' && module.exports) {
  module.exports = HelpPage;
}
