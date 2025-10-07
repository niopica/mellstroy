// ===== MELLSTROY CASINO - VIDEO PLAYER =====

class VideoPlayer {
  constructor() {
    this.video = document.getElementById('main-video-player');
    this.playPauseBtn = document.getElementById('play-pause-video');
    this.muteBtn = document.getElementById('mute-video');
    this.fullscreenBtn = document.getElementById('fullscreen-video');
    this.progressBar = document.getElementById('video-progress-bar');
    this.volumeBar = document.getElementById('video-volume-progress');
    this.currentTimeEl = document.getElementById('video-current-time');
    this.totalTimeEl = document.getElementById('video-total-time');
    this.progressContainer = document.querySelector('.progress-container .progress-bar');
    this.volumeContainer = document.querySelector('.volume-container .volume-bar');

    this.isPlaying = false;
    this.isMuted = false;
    this.isFullscreen = false;

    this.init();
  }

  init() {
    // Проверяем, что все элементы найдены
    if (!this.video || !this.playPauseBtn || !this.progressBar) {
      console.warn('Video player elements not found', {
        video: !!this.video,
        playPauseBtn: !!this.playPauseBtn,
        progressBar: !!this.progressBar,
      });
      return;
    }

    console.log('Video player elements found:', {
      video: this.video,
      progressBar: this.progressBar,
      progressBarStyle: this.progressBar.style,
    });

    this.setupEventListeners();
    this.hideDefaultControls();
    this.initializeVolume();
  }

  hideDefaultControls() {
    // Скрываем стандартные контролы браузера
    this.video.controls = false;
  }

  initializeVolume() {
    // Устанавливаем начальную громкость видео
    this.video.volume = 0.7;
    this.updateVolumeBar();
    this.updateVolumeIcon();

    // Обнуляем прогресс-бар при инициализации
    this.resetProgressBar();
  }

  resetProgressBar() {
    // Сбрасываем прогресс-бар в начало
    if (this.progressBar) {
      this.progressBar.style.width = '0%';
      console.log('Progress bar reset to 0%');
    }

    // Сбрасываем время видео в начало
    if (this.video) {
      this.video.currentTime = 0;
    }

    // Обновляем отображение времени
    this.updateCurrentTime();
  }

  setupEventListeners() {
    // Кнопка воспроизведения/паузы
    this.playPauseBtn.addEventListener('click', () => {
      this.togglePlayPause();
    });

    // Кнопка звука
    this.muteBtn.addEventListener('click', () => {
      this.toggleMute();
    });

    // Кнопка полноэкранного режима
    this.fullscreenBtn.addEventListener('click', () => {
      this.toggleFullscreen();
    });

    // Прогресс-бар
    this.progressContainer.addEventListener('click', (e) => {
      this.seekTo(e);
    });

    // Громкость
    this.volumeContainer.addEventListener('click', (e) => {
      this.setVolume(e);
    });

    // События видео
    this.video.addEventListener('loadedmetadata', () => {
      this.updateTotalTime();
      this.resetProgressBar(); // Обнуляем прогресс-бар при загрузке метаданных
    });

    this.video.addEventListener('timeupdate', () => {
      this.updateProgress();
      this.updateCurrentTime();
    });

    this.video.addEventListener('play', () => {
      this.isPlaying = true;
      this.updatePlayPauseIcon();
      // Если видео начинается с начала, обнуляем прогресс-бар
      if (this.video.currentTime < 1) {
        this.resetProgressBar();
      }
    });

    this.video.addEventListener('pause', () => {
      this.isPlaying = false;
      this.updatePlayPauseIcon();
    });

    this.video.addEventListener('volumechange', () => {
      this.updateVolumeIcon();
      this.updateVolumeBar();
    });

    this.video.addEventListener('ended', () => {
      this.isPlaying = false;
      this.updatePlayPauseIcon();
      this.resetProgressBar(); // Обнуляем прогресс-бар при окончании видео
    });

    // Полноэкранный режим
    document.addEventListener('fullscreenchange', () => {
      this.isFullscreen = !!document.fullscreenElement;
      this.updateFullscreenIcon();
      this.handleFullscreenChange();
    });

    document.addEventListener('webkitfullscreenchange', () => {
      this.isFullscreen = !!document.webkitFullscreenElement;
      this.updateFullscreenIcon();
      this.handleFullscreenChange();
    });

    document.addEventListener('mozfullscreenchange', () => {
      this.isFullscreen = !!document.mozFullScreenElement;
      this.updateFullscreenIcon();
      this.handleFullscreenChange();
    });

    // Клавиатурные сокращения
    document.addEventListener('keydown', (e) => {
      this.handleKeyboardShortcuts(e);
    });

    // Клик по видео для воспроизведения/паузы
    this.video.addEventListener('click', () => {
      this.togglePlayPause();
    });
  }

  togglePlayPause() {
    if (this.video.paused) {
      this.video.play();
    } else {
      this.video.pause();
    }
  }

  toggleMute() {
    this.video.muted = !this.video.muted;
    this.isMuted = this.video.muted;
    this.updateVolumeIcon();
  }

  toggleFullscreen() {
    if (!this.isFullscreen) {
      if (this.video.requestFullscreen) {
        this.video.requestFullscreen();
      } else if (this.video.webkitRequestFullscreen) {
        this.video.webkitRequestFullscreen();
      } else if (this.video.msRequestFullscreen) {
        this.video.msRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
    }
  }

  seekTo(e) {
    const rect = this.progressContainer.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const percentage = clickX / width;
    const newTime = percentage * this.video.duration;
    this.video.currentTime = newTime;
  }

  setVolume(e) {
    const rect = this.volumeContainer.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const percentage = Math.max(0, Math.min(1, clickX / width));
    this.video.volume = percentage;
    this.video.muted = false;
    this.isMuted = false;
    this.updateVolumeIcon();
  }

  updateProgress() {
    if (!this.progressBar || !this.video.duration) {
      console.log('Progress update skipped:', {
        progressBar: !!this.progressBar,
        duration: this.video.duration,
      });
      return;
    }

    const percentage = (this.video.currentTime / this.video.duration) * 100;
    console.log('Updating progress:', {
      currentTime: this.video.currentTime,
      duration: this.video.duration,
      percentage: percentage,
      progressBarElement: this.progressBar,
    });

    this.progressBar.style.width = percentage + '%';
  }

  updateCurrentTime() {
    this.currentTimeEl.textContent = this.formatTime(this.video.currentTime);
  }

  updateTotalTime() {
    this.totalTimeEl.textContent = this.formatTime(this.video.duration);
  }

  updatePlayPauseIcon() {
    const icon = this.playPauseBtn.querySelector('i');
    if (this.isPlaying) {
      icon.className = 'fas fa-pause';
    } else {
      icon.className = 'fas fa-play';
    }
  }

  updateVolumeIcon() {
    const icon = this.muteBtn.querySelector('i');
    if (this.isMuted || this.video.volume === 0) {
      icon.className = 'fas fa-volume-mute';
    } else if (this.video.volume < 0.5) {
      icon.className = 'fas fa-volume-down';
    } else {
      icon.className = 'fas fa-volume-up';
    }
  }

  updateVolumeBar() {
    const percentage = this.video.muted ? 0 : this.video.volume * 100;
    this.volumeBar.style.width = percentage + '%';
  }

  updateFullscreenIcon() {
    const icon = this.fullscreenBtn.querySelector('i');
    if (this.isFullscreen) {
      icon.className = 'fas fa-compress';
    } else {
      icon.className = 'fas fa-expand';
    }
  }

  handleFullscreenChange() {
    // Обработка изменения полноэкранного режима
    if (this.isFullscreen) {
      console.log('Entered fullscreen mode');
      // Добавляем класс для полноэкранного режима
      const container = this.video.closest('.video-container');
      if (container) {
        container.classList.add('fullscreen-active');
      }
    } else {
      console.log('Exited fullscreen mode');
      // Убираем класс для полноэкранного режима
      const container = this.video.closest('.video-container');
      if (container) {
        container.classList.remove('fullscreen-active');
      }
    }
  }

  formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  handleKeyboardShortcuts(e) {
    // Предотвращаем срабатывание на инпутах и если видео не в фокусе
    if (e.target.tagName === 'INPUT' || !this.isVideoInFocus()) return;

    switch (e.code) {
      case 'Space':
        e.preventDefault();
        e.stopPropagation();
        this.togglePlayPause();
        break;
      case 'KeyM':
        e.preventDefault();
        e.stopPropagation();
        this.toggleMute();
        break;
      case 'KeyF':
        e.preventDefault();
        e.stopPropagation();
        this.toggleFullscreen();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        e.stopPropagation();
        this.video.currentTime = Math.max(0, this.video.currentTime - 10);
        break;
      case 'ArrowRight':
        e.preventDefault();
        e.stopPropagation();
        this.video.currentTime = Math.min(this.video.duration, this.video.currentTime + 10);
        break;
      case 'ArrowUp':
        e.preventDefault();
        e.stopPropagation();
        this.video.volume = Math.min(1, this.video.volume + 0.1);
        this.updateVolumeIcon();
        this.updateVolumeBar();
        break;
      case 'ArrowDown':
        e.preventDefault();
        e.stopPropagation();
        this.video.volume = Math.max(0, this.video.volume - 0.1);
        this.updateVolumeIcon();
        this.updateVolumeBar();
        break;
    }
  }

  isVideoInFocus() {
    // Проверяем, находится ли видео в области видимости и активно ли оно
    const rect = this.video.getBoundingClientRect();
    const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
    const isPlaying = !this.video.paused;
    return isVisible && isPlaying;
  }
}

// Инициализация видеоплеера при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOM loaded, checking for video player elements...');

  // Проверяем, что мы на странице стрима и элементы существуют
  const videoElement = document.getElementById('main-video-player');
  const playPauseBtn = document.getElementById('play-pause-video');
  const progressBar = document.getElementById('video-progress-bar');

  console.log('Video player elements check:', {
    videoElement: !!videoElement,
    playPauseBtn: !!playPauseBtn,
    progressBar: !!progressBar,
    progressBarElement: progressBar,
  });

  if (videoElement && playPauseBtn && progressBar) {
    new VideoPlayer();
    console.log('🎥 Видеоплеер инициализирован');
  } else {
    console.warn('🎥 Видеоплеер не инициализирован - элементы не найдены');
  }
});

// Экспорт для использования в других модулях
window.VideoPlayer = VideoPlayer;
