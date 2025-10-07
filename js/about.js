/* ===== MELLSTROY CASINO - ABOUT PAGE ===== */

class AboutPage {
  constructor() {
    this.earningsChart = null;
    this.isInitialized = false;

    this.init();
  }

  init() {
    this.bindEvents();
    this.initChart();
    this.isInitialized = true;
    console.log('🧠 About page initialized');
  }

  bindEvents() {
    // Обработка изменения размера окна для перерисовки графика
    window.addEventListener('resize', () => {
      if (this.earningsChart) {
        this.earningsChart.resize();
      }
      // Перерисовываем график при изменении размера
      this.redrawChart();
    });
  }

  redrawChart() {
    const canvas = document.getElementById('earnings-chart');
    if (!canvas) return;

    // Обновляем размеры canvas
    this.setupCanvasSize(canvas);

    // Перерисовываем график без повторной инициализации
    this.drawChart();
  }

  drawChart() {
    const canvas = document.getElementById('earnings-chart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const data = {
      labels: ['2018', '2019', '2020', '2021', '2022', '2023', '2024'],
      datasets: [
        {
          label: 'Доходы ($)',
          data: [50000, 150000, 300000, 500000, 800000, 1200000, 2000000],
          borderColor: '#00e0ff',
          backgroundColor: 'rgba(0, 224, 255, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
        },
      ],
    };

    const options = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: '#ffffff',
            font: {
              size: 14,
              family: 'Inter, sans-serif',
            },
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: '#b0b0b0',
            font: {
              size: 12,
              family: 'Inter, sans-serif',
            },
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)',
          },
        },
        y: {
          ticks: {
            color: '#b0b0b0',
            font: {
              size: 12,
              family: 'Inter, sans-serif',
            },
            callback: function (value) {
              return '$' + (value / 1000000).toFixed(1) + 'M';
            },
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)',
          },
        },
      },
      elements: {
        point: {
          backgroundColor: '#00e0ff',
          borderColor: '#ffffff',
          borderWidth: 2,
          radius: 6,
          hoverRadius: 8,
        },
      },
    };

    // Создаем простой график без Chart.js
    this.drawSimpleChart(ctx, data, options);
  }

  initChart() {
    const canvas = document.getElementById('earnings-chart');
    if (!canvas) return;

    // Устанавливаем адаптивные размеры canvas
    this.setupCanvasSize(canvas);

    // Рисуем график
    this.drawChart();
  }

  setupCanvasSize(canvas) {
    const container = canvas.parentElement;
    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;

    // Устанавливаем размеры canvas равными размерам контейнера
    canvas.width = containerWidth;
    canvas.height = containerHeight;

    // Устанавливаем CSS размеры для правильного отображения
    canvas.style.width = containerWidth + 'px';
    canvas.style.height = containerHeight + 'px';
  }

  drawSimpleChart(ctx, data, options) {
    const canvas = ctx.canvas;
    const width = canvas.width;
    const height = canvas.height;
    const padding = 60;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    // Очистка canvas
    ctx.clearRect(0, 0, width, height);

    // Фон
    ctx.fillStyle = 'rgba(15, 15, 15, 0.8)';
    ctx.fillRect(0, 0, width, height);

    // Сетка
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;

    // Вертикальные линии
    for (let i = 0; i <= 6; i++) {
      const x = padding + (chartWidth / 6) * i;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, height - padding);
      ctx.stroke();
    }

    // Горизонтальные линии
    for (let i = 0; i <= 5; i++) {
      const y = padding + (chartHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // Данные
    const maxValue = Math.max(...data.datasets[0].data);
    const minValue = Math.min(...data.datasets[0].data);
    const valueRange = maxValue - minValue;

    // Линия графика
    ctx.strokeStyle = data.datasets[0].borderColor;
    ctx.lineWidth = 3;
    ctx.beginPath();

    data.labels.forEach((label, index) => {
      const x = padding + (chartWidth / (data.labels.length - 1)) * index;
      const y = height - padding - ((data.datasets[0].data[index] - minValue) / valueRange) * chartHeight;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // Точки
    ctx.fillStyle = data.datasets[0].borderColor;
    data.labels.forEach((label, index) => {
      const x = padding + (chartWidth / (data.labels.length - 1)) * index;
      const y = height - padding - ((data.datasets[0].data[index] - minValue) / valueRange) * chartHeight;

      ctx.beginPath();
      ctx.arc(x, y, 6, 0, 2 * Math.PI);
      ctx.fill();

      // Белая обводка
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Подписи осей
    ctx.fillStyle = options.scales.x.ticks.color;
    ctx.font = `${options.scales.x.ticks.font.size}px ${options.scales.x.ticks.font.family}`;
    ctx.textAlign = 'center';

    data.labels.forEach((label, index) => {
      const x = padding + (chartWidth / (data.labels.length - 1)) * index;
      ctx.fillText(label, x, height - padding + 20);
    });

    // Подписи Y оси
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
      const value = minValue + (valueRange / 5) * i;
      const y = height - padding - (chartHeight / 5) * i;
      ctx.fillText('$' + (value / 1000000).toFixed(1) + 'M', padding - 10, y + 5);
    }

    // Заголовок
    ctx.fillStyle = options.plugins.legend.labels.color;
    ctx.font = `${options.plugins.legend.labels.font.size}px ${options.plugins.legend.labels.font.family}`;
    ctx.textAlign = 'center';
    ctx.fillText('Рост доходов по годам', width / 2, 30);
  }

  // Публичные методы
  updateEarningsData(newData) {
    if (this.earningsChart) {
      this.earningsChart.data = newData;
      this.earningsChart.update();
    }
  }

  addAchievement(icon, number, label) {
    const achievementsGrid = document.querySelector('.achievements-grid');
    if (!achievementsGrid) return;

    const achievementCard = document.createElement('div');
    achievementCard.className = 'achievement-card';

    achievementCard.innerHTML = `
      <div class="achievement-icon">${icon}</div>
      <div class="achievement-content">
        <div class="achievement-number">${number}</div>
        <div class="achievement-label">${label}</div>
      </div>
    `;

    achievementsGrid.appendChild(achievementCard);
  }

  addTimelineItem(year, title, description) {
    const timeline = document.querySelector('.timeline');
    if (!timeline) return;

    const timelineItem = document.createElement('div');
    timelineItem.className = 'timeline-item';

    timelineItem.innerHTML = `
      <div class="timeline-date">${year}</div>
      <div class="timeline-content">
        <h3>${title}</h3>
        <p>${description}</p>
      </div>
    `;

    timeline.appendChild(timelineItem);
  }

  addQuote(text, context) {
    const quotesGrid = document.querySelector('.quotes-grid');
    if (!quotesGrid) return;

    const quoteCard = document.createElement('div');
    quoteCard.className = 'quote-card';

    quoteCard.innerHTML = `
      <div class="quote-text">${text}</div>
      <div class="quote-context">${context}</div>
    `;

    quotesGrid.appendChild(quoteCard);
  }

  updateStats() {
    // Обновляем статистику достижений
    const achievementNumbers = document.querySelectorAll('.achievement-number');
    if (achievementNumbers.length >= 4) {
      // Здесь можно обновить числа достижений
      // achievementNumbers[0].textContent = '16M+';
      // achievementNumbers[1].textContent = '55M+';
      // achievementNumbers[2].textContent = '1100+';
      // achievementNumbers[3].textContent = '550+';
    }
  }

  getStats() {
    return {
      subscribers: '15M+',
      donations: '50M+',
      peopleHelped: '1000+',
      challenges: '500+',
    };
  }
}

// Инициализация страницы "О Мелстрое"
document.addEventListener('DOMContentLoaded', () => {
  window.aboutPage = new AboutPage();
});

// Экспорт для модулей
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AboutPage;
}
