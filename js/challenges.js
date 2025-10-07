/* ===== MELLSTROY CASINO - CHALLENGES PAGE ===== */

class ChallengesPage {
  constructor() {
    this.videoModal = document.getElementById('video-modal');
    this.modalClose = document.getElementById('modal-close');
    this.modalVideo = document.getElementById('modal-video');
    this.challengeCards = document.querySelectorAll('.challenge-card');
    this.isInitialized = false;

    this.init();
  }

  init() {
    if (!this.videoModal || !this.modalClose || !this.modalVideo) {
      console.warn('Challenges page elements not found');
      return;
    }

    this.bindEvents();
    this.isInitialized = true;
    console.log('🎯 Challenges page initialized');
  }

  bindEvents() {
    // Клики по карточкам челенджей
    this.challengeCards.forEach((card) => {
      card.addEventListener('click', () => {
        const videoUrl = card.getAttribute('data-video');
        if (videoUrl) {
          this.openVideoModal(videoUrl);
        }
      });
    });

    // Закрытие модального окна
    if (this.modalClose) {
      this.modalClose.addEventListener('click', () => {
        this.closeVideoModal();
      });
    }

    // Закрытие модального окна при клике вне его
    if (this.videoModal) {
      this.videoModal.addEventListener('click', (e) => {
        if (e.target === this.videoModal) {
          this.closeVideoModal();
        }
      });
    }

    // Закрытие модального окна по Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.videoModal.classList.contains('active')) {
        this.closeVideoModal();
      }
    });
  }

  openVideoModal(videoUrl) {
    const embedUrl = this.convertToEmbedUrl(videoUrl);
    if (embedUrl) {
      this.modalVideo.src = embedUrl;
      this.videoModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    } else {
      console.error('Invalid video URL:', videoUrl);
    }
  }

  closeVideoModal() {
    this.videoModal.classList.remove('active');
    this.modalVideo.src = '';
    document.body.style.overflow = '';
  }

  convertToEmbedUrl(url) {
    try {
      const urlObj = new URL(url);

      // YouTube
      if (urlObj.hostname.includes('youtube.com') || urlObj.hostname.includes('youtu.be')) {
        let videoId = '';

        if (urlObj.hostname.includes('youtu.be')) {
          videoId = urlObj.pathname.slice(1);
        } else {
          videoId = urlObj.searchParams.get('v');
        }

        if (videoId) {
          return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&showinfo=0&controls=1&fs=1&cc_load_policy=0&iv_load_policy=3&disablekb=1&playsinline=1`;
        }
      }

      // Twitch
      if (urlObj.hostname.includes('twitch.tv')) {
        const pathParts = urlObj.pathname.split('/');
        if (pathParts[1] === 'videos') {
          const videoId = pathParts[2];
          return `https://player.twitch.tv/?video=${videoId}&parent=${window.location.hostname}&autoplay=true&muted=false&controls=true`;
        } else if (pathParts[1]) {
          const channel = pathParts[1];
          return `https://player.twitch.tv/?channel=${channel}&parent=${window.location.hostname}&autoplay=true&muted=false&controls=true`;
        }
      }

      // Kick
      if (urlObj.hostname.includes('kick.com')) {
        const pathParts = urlObj.pathname.split('/');
        if (pathParts[1]) {
          const channel = pathParts[1];
          return `https://player.kick.com/${channel}?autoplay=true&muted=false&controls=true`;
        }
      }

      return null;
    } catch (error) {
      console.error('Error parsing URL:', error);
      return null;
    }
  }

  // Публичные методы
  openChallengeVideo(videoUrl) {
    this.openVideoModal(videoUrl);
  }

  addNewChallenge(title, description, reward, videoUrl, status = 'active') {
    const challengesGrid = document.querySelector('.challenges-grid');
    if (!challengesGrid) return;

    const challengeCard = document.createElement('div');
    challengeCard.className = `challenge-card ${status}`;
    challengeCard.setAttribute('data-video', videoUrl);

    const statusText = status === 'active' ? 'Активен' : 'Завершён';
    const statusClass = status === 'active' ? 'active' : 'completed';

    challengeCard.innerHTML = `
      <div class="challenge-header">
        <div class="challenge-icon">🎯</div>
        <div class="challenge-status ${statusClass}">${statusText}</div>
      </div>
      <div class="challenge-content">
        <h3 class="challenge-title">${title}</h3>
        <p class="challenge-description">${description}</p>
        <div class="challenge-reward">
          <span class="reward-icon">💰</span>
          <span class="reward-amount">${reward}</span>
        </div>
      </div>
      <button class="challenge-btn">Смотреть видео</button>
    `;

    // Добавляем обработчик события
    challengeCard.addEventListener('click', () => {
      this.openVideoModal(videoUrl);
    });

    challengesGrid.appendChild(challengeCard);
  }

  addPayout(user, description, amount, date) {
    const payoutsList = document.querySelector('.payouts-list');
    if (!payoutsList) return;

    const payoutItem = document.createElement('div');
    payoutItem.className = 'payout-item';

    payoutItem.innerHTML = `
      <div class="payout-info">
        <div class="payout-user">${user}</div>
        <div class="payout-description">${description}</div>
        <div class="payout-date">${date}</div>
      </div>
      <div class="payout-amount">+${amount}</div>
    `;

    payoutsList.insertBefore(payoutItem, payoutsList.firstChild);
  }

  updateChallengeStatus(challengeIndex, status) {
    const challengeCards = document.querySelectorAll('.challenge-card');
    if (challengeCards[challengeIndex]) {
      const card = challengeCards[challengeIndex];
      const statusElement = card.querySelector('.challenge-status');

      if (statusElement) {
        statusElement.textContent = status === 'active' ? 'Активен' : 'Завершён';
        statusElement.className = `challenge-status ${status}`;
      }

      if (status === 'completed') {
        card.classList.add('completed');
      } else {
        card.classList.remove('completed');
      }
    }
  }
}

// Инициализация страницы челенджей
document.addEventListener('DOMContentLoaded', () => {
  window.challengesPage = new ChallengesPage();
});

// Экспорт для модулей
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ChallengesPage;
}
