/* ===== MELLSTROY CASINO - MUSIC PLAYER ===== */

class MusicPlayer {
  constructor() {
    this.audio = null;
    this.currentTrackIndex = 0;
    this.isPlaying = false;
    this.isMuted = false;
    this.volume = 0.7;
    this.currentTime = 0;
    this.duration = 0;
    this.playlist = [];
    this.isInitialized = false;
    this.lastSavedTime = 0; // Для отслеживания последнего сохранения

    // Определяем селекторы в зависимости от страницы
    this.isStreamPage = document.getElementById('main-video-player') !== null;

    // DOM элементы
    this.player = document.getElementById('music-player');
    this.trackCover = document.getElementById('track-cover');
    this.trackName = document.getElementById('track-name');
    this.trackArtist = document.getElementById('track-artist');
    this.playPauseBtn = document.getElementById('play-pause-btn');
    this.prevBtn = document.getElementById('prev-btn');
    this.nextBtn = document.getElementById('next-btn');
    this.progressBar = document.querySelector('#music-player .progress-bar');

    if (this.isStreamPage) {
      // Селекторы для страницы stream.html
      this.progress = document.getElementById('music-progress');
      this.currentTimeDisplay = document.getElementById('music-current-time');
      this.totalTimeDisplay = document.getElementById('music-total-time');
      this.volumeProgress = document.getElementById('music-volume-progress');
    } else {
      // Селекторы для других страниц
      this.progress = document.getElementById('progress');
      this.currentTimeDisplay = document.getElementById('current-time');
      this.totalTimeDisplay = document.getElementById('total-time');
      this.volumeProgress = document.getElementById('volume-progress');
    }

    this.volumeBtn = document.getElementById('volume-btn');
    this.volumeBar = document.querySelector('#music-player .volume-bar');

    this.init();
  }

  init() {
    this.loadPlaylist();
    this.loadState();
    this.bindEvents();
    this.setupAudio();
    this.updateUI();
    this.isInitialized = true;

    console.log(`Музыкальный плеер инициализирован. Загружено треков: ${this.playlist.length}`);
    console.log(`Текущий трек: ${this.playlist[this.currentTrackIndex]?.title}`);

    // Автозапуск музыки только при первом заходе на главную страницу
    const isInPagesFolder = window.location.pathname.includes('/pages/');
    const isFirstVisit = !localStorage.getItem('music_player_visited');

    if (!isInPagesFolder && isFirstVisit) {
      // Отмечаем, что пользователь уже посетил сайт
      localStorage.setItem('music_player_visited', 'true');

      setTimeout(() => {
        console.log('Автозапуск музыкального плеера при первом заходе...');
        this.play();
        // Дополнительно обновляем UI через небольшую задержку
        setTimeout(() => {
          this.updateUI();
          console.log('UI музыкального плеера обновлен после автозапуска');
        }, 500);
      }, 1000);
    } else if (!isInPagesFolder) {
      console.log('Автозапуск отключен - пользователь уже посещал сайт ранее');
    } else {
      console.log('Автозапуск отключен - пользователь находится на странице в папке pages');
    }
  }

  loadPlaylist() {
    // Определяем базовый путь в зависимости от текущей страницы
    const isInPagesFolder = window.location.pathname.includes('/pages/');
    const basePath = isInPagesFolder ? '../' : '';

    this.playlist = [
      {
        title: 'Mellstroy Theme',
        artist: 'Mellstroy',
        src: `${basePath}assets/tracks/track1.mp3`,
        cover: `${basePath}assets/main-meme.png`,
      },
      {
        title: 'Casino Nights',
        artist: 'Mellstroy',
        src: `${basePath}assets/tracks/track2.mp3`,
        cover: `${basePath}assets/main-meme.png`,
      },
      {
        title: 'Victory Dance',
        artist: 'Mellstroy',
        src: `${basePath}assets/tracks/track3.mp3`,
        cover: `${basePath}assets/main-meme.png`,
      },
      {
        title: 'Help People',
        artist: 'Mellstroy',
        src: `${basePath}assets/tracks/track4.mp3`,
        cover: `${basePath}assets/main-meme.png`,
      },
      {
        title: 'Stream Vibes',
        artist: 'Mellstroy',
        src: `${basePath}assets/tracks/track5.mp3`,
        cover: `${basePath}assets/main-meme.png`,
      },
    ];
  }

  loadState() {
    const savedState = localStorage.getItem('music_player_state');
    if (savedState) {
      const state = JSON.parse(savedState);
      // Всегда начинаем с первого трека при загрузке сайта
      this.currentTrackIndex = 0;
      this.volume = state.volume || 0.7;
      // Не загружаем currentTime из сохраненного состояния
      // this.currentTime = state.currentTime || 0;
    }
  }

  saveState() {
    const state = {
      currentTrackIndex: this.currentTrackIndex,
      volume: this.volume,
      // Не сохраняем currentTime при переключении треков
      // currentTime: this.currentTime,
    };
    localStorage.setItem('music_player_state', JSON.stringify(state));
  }

  // Сохранение позиции трека (только при обычном воспроизведении)
  saveTrackPosition() {
    const state = {
      currentTrackIndex: this.currentTrackIndex,
      volume: this.volume,
      currentTime: this.currentTime,
    };
    localStorage.setItem('music_player_state', JSON.stringify(state));
  }

  setupAudio() {
    if (this.playlist.length === 0) return;

    const currentTrack = this.playlist[this.currentTrackIndex];
    // Не создаем новый Audio здесь, так как он уже создан в loadTrack
    if (!this.audio) {
      this.audio = new Audio(currentTrack.src);
      this.audio.volume = this.volume;
      this.audio.currentTime = this.currentTime;
    }

    this.audio.addEventListener('loadedmetadata', () => {
      this.duration = this.audio.duration;
      this.updateTimeDisplay();
    });

    this.audio.addEventListener('timeupdate', () => {
      this.currentTime = this.audio.currentTime;
      this.updateProgress();
      this.updateTimeDisplay();

      // Сохраняем позицию трека каждые 10 секунд
      const currentSecond = Math.floor(this.currentTime);
      if (currentSecond > 0 && currentSecond % 10 === 0 && currentSecond !== this.lastSavedTime) {
        this.lastSavedTime = currentSecond;
        this.saveTrackPosition();
      }
    });

    this.audio.addEventListener('ended', () => {
      console.log(`Трек "${currentTrack.title}" завершен, переключаемся на следующий`);
      this.next();
    });

    this.audio.addEventListener('error', (e) => {
      console.error('Ошибка загрузки трека:', currentTrack.title, e);
      // Пытаемся загрузить следующий трек
      setTimeout(() => {
        this.next();
      }, 1000);
    });

    this.audio.addEventListener('canplaythrough', () => {
      console.log(`Трек "${currentTrack.title}" готов к воспроизведению`);
    });
  }

  bindEvents() {
    // Кнопки управления
    if (this.playPauseBtn) {
      this.playPauseBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.togglePlayPause();
      });
    }

    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => {
        this.previous();
      });
    }

    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        this.next();
      });
    }

    // Прогресс бар
    if (this.progressBar) {
      this.progressBar.addEventListener('click', (e) => {
        this.seekTo(e);
      });
    }

    // Громкость
    if (this.volumeBtn) {
      this.volumeBtn.addEventListener('click', () => {
        this.toggleMute();
      });
    }

    if (this.volumeBar) {
      this.volumeBar.addEventListener('click', (e) => {
        this.setVolume(e);
      });
    }

    // Клавиатурные shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT') return;

      // Не обрабатываем клавиши, если видео активно
      if (this.isVideoActive()) return;

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          this.togglePlayPause();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          this.previous();
          break;
        case 'ArrowRight':
          e.preventDefault();
          this.next();
          break;
        case 'ArrowUp':
          e.preventDefault();
          this.volume = Math.min(1, this.volume + 0.1);
          this.updateVolume();
          break;
        case 'ArrowDown':
          e.preventDefault();
          this.volume = Math.max(0, this.volume - 0.1);
          this.updateVolume();
          break;
      }
    });

    // Сохранение состояния при закрытии
    window.addEventListener('beforeunload', () => {
      this.saveTrackPosition();
    });
  }

  togglePlayPause() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  play() {
    if (!this.audio) return;

    this.audio
      .play()
      .then(() => {
        this.isPlaying = true;
        this.updatePlayButton();
        this.updateUI(); // Обновляем весь UI при воспроизведении
        console.log('Музыка воспроизводится:', this.playlist[this.currentTrackIndex]?.title);
      })
      .catch((error) => {
        console.log('Ошибка воспроизведения:', error);
      });
  }

  pause() {
    if (!this.audio) return;

    this.audio.pause();
    this.isPlaying = false;
    this.updatePlayButton();
    this.updateUI(); // Обновляем весь UI при паузе
    console.log('Музыка приостановлена');
  }

  next() {
    this.currentTrackIndex = (this.currentTrackIndex + 1) % this.playlist.length;
    this.loadTrack();
  }

  previous() {
    this.currentTrackIndex = this.currentTrackIndex === 0 ? this.playlist.length - 1 : this.currentTrackIndex - 1;
    this.loadTrack();
  }

  loadTrack() {
    if (!this.playlist[this.currentTrackIndex]) return;

    const currentTrack = this.playlist[this.currentTrackIndex];
    console.log(`Загружаем трек: ${currentTrack.title} (${currentTrack.src})`);

    // Останавливаем текущий трек
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio.removeEventListener('loadedmetadata', () => {});
      this.audio.removeEventListener('timeupdate', () => {});
      this.audio.removeEventListener('ended', () => {});
      this.audio.removeEventListener('error', () => {});
      this.audio.removeEventListener('canplaythrough', () => {});
    }

    // Сбрасываем время для нового трека
    this.currentTime = 0;
    this.lastSavedTime = 0; // Сбрасываем счетчик сохранения

    // Создаем новый аудио элемент
    this.audio = new Audio(currentTrack.src);
    this.audio.volume = this.volume;
    this.audio.currentTime = 0; // Убеждаемся, что начинаем с начала

    // Обновляем UI
    this.updateTrackInfo();

    // Настраиваем события
    this.setupAudio();

    // Воспроизводим
    if (this.isPlaying) {
      this.play();
    }

    this.saveState();
  }

  seekTo(e) {
    if (!this.audio || !this.duration) return;

    const rect = this.progressBar.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newTime = percentage * this.duration;

    this.audio.currentTime = newTime;
    this.currentTime = newTime;
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.audio) {
      this.audio.muted = this.isMuted;
    }
    this.updateVolumeButton();
  }

  setVolume(e) {
    const rect = this.volumeBar.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));

    this.volume = percentage;
    this.updateVolume();
  }

  updateVolume() {
    if (this.audio) {
      this.audio.volume = this.volume;
    }
    this.updateVolumeProgress();
    this.updateVolumeButton();
    this.saveState();
  }

  updateTrackInfo() {
    const currentTrack = this.playlist[this.currentTrackIndex];
    if (!currentTrack) return;

    if (this.trackName) {
      this.trackName.textContent = currentTrack.title;
    }

    if (this.trackArtist) {
      this.trackArtist.textContent = currentTrack.artist;
    }

    if (this.trackCover) {
      this.trackCover.src = currentTrack.cover;
      this.trackCover.alt = currentTrack.title;
    }
  }

  updatePlayButton() {
    if (!this.playPauseBtn) return;

    const icon = this.playPauseBtn.querySelector('i');
    if (icon) {
      icon.className = this.isPlaying ? 'fas fa-pause' : 'fas fa-play';
    }
  }

  updateVolumeButton() {
    if (!this.volumeBtn) return;

    const icon = this.volumeBtn.querySelector('i');
    if (icon) {
      if (this.isMuted || this.volume === 0) {
        icon.className = 'fas fa-volume-mute';
      } else if (this.volume < 0.5) {
        icon.className = 'fas fa-volume-down';
      } else {
        icon.className = 'fas fa-volume-up';
      }
    }
  }

  updateProgress() {
    if (!this.progress || !this.duration) return;

    const percentage = (this.currentTime / this.duration) * 100;
    this.progress.style.width = `${percentage}%`;
  }

  updateVolumeProgress() {
    if (!this.volumeProgress) return;

    this.volumeProgress.style.width = `${this.volume * 100}%`;
  }

  updateTimeDisplay() {
    if (this.currentTimeDisplay) {
      this.currentTimeDisplay.textContent = this.formatTime(this.currentTime);
    }

    if (this.totalTimeDisplay) {
      this.totalTimeDisplay.textContent = this.formatTime(this.duration);
    }
  }

  formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return '0:00';

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  updateUI() {
    this.updateTrackInfo();
    this.updatePlayButton();
    this.updateVolumeButton();
    this.updateVolumeProgress();
    this.updateTimeDisplay();
  }

  // Публичные методы
  getCurrentTrack() {
    return this.playlist[this.currentTrackIndex];
  }

  getPlaylist() {
    return this.playlist;
  }

  // Метод для сброса флага первого посещения (для тестирования)
  resetFirstVisitFlag() {
    localStorage.removeItem('music_player_visited');
    console.log(
      'Флаг первого посещения сброшен. При следующем заходе на главную страницу музыка включится автоматически.'
    );
  }

  setTrack(index) {
    if (index >= 0 && index < this.playlist.length) {
      this.currentTrackIndex = index;
      this.loadTrack();
    }
  }

  addTrack(track) {
    this.playlist.push(track);
  }

  removeTrack(index) {
    if (index >= 0 && index < this.playlist.length) {
      this.playlist.splice(index, 1);
      if (this.currentTrackIndex >= this.playlist.length) {
        this.currentTrackIndex = 0;
      }
    }
  }

  // Метод для отображения информации о плейлисте
  showPlaylist() {
    console.log('=== ПЛЕЙЛИСТ МЕЛСТРОЯ ===');
    this.playlist.forEach((track, index) => {
      const isCurrent = index === this.currentTrackIndex;
      console.log(`${index + 1}. ${track.title} - ${track.artist} ${isCurrent ? '🎵 ТЕКУЩИЙ' : ''}`);
    });
    console.log('========================');
  }

  // Проверяем, активно ли видео на странице
  isVideoActive() {
    const video = document.getElementById('main-video-player');
    if (!video) return false;

    const rect = video.getBoundingClientRect();
    const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
    const isPlaying = !video.paused;

    return isVisible && isPlaying;
  }

  // Метод для переключения на конкретный трек по номеру
  playTrack(trackNumber) {
    const index = trackNumber - 1; // Пользователь вводит 1-5, а индексы 0-4
    if (index >= 0 && index < this.playlist.length) {
      console.log(`Переключаемся на трек ${trackNumber}: ${this.playlist[index].title}`);
      this.setTrack(index);
    } else {
      console.log(`Трек ${trackNumber} не найден. Доступны треки 1-${this.playlist.length}`);
    }
  }
}

// Инициализация плеера
document.addEventListener('DOMContentLoaded', () => {
  // Проверяем, не инициализирован ли уже плеер
  if (window.musicPlayer) {
    console.log('Музыкальный плеер уже инициализирован, пропускаем создание нового экземпляра');
    return;
  }

  window.musicPlayer = new MusicPlayer();

  // Добавляем глобальные функции для управления плеером
  window.showPlaylist = () => window.musicPlayer.showPlaylist();
  window.playTrack = (number) => window.musicPlayer.playTrack(number);
  window.nextTrack = () => window.musicPlayer.next();
  window.prevTrack = () => window.musicPlayer.previous();
  window.togglePlay = () => window.musicPlayer.togglePlayPause();
  window.resetFirstVisit = () => window.musicPlayer.resetFirstVisitFlag();

  // Выводим информацию о доступных командах
  setTimeout(() => {
    console.log('🎵 Музыкальный плеер Мелстроя готов!');
    console.log('Доступные команды:');
    console.log('- showPlaylist() - показать плейлист');
    console.log('- playTrack(1-5) - воспроизвести трек по номеру');
    console.log('- nextTrack() - следующий трек');
    console.log('- prevTrack() - предыдущий трек');
    console.log('- togglePlay() - воспроизвести/пауза');
    console.log('- resetFirstVisit() - сбросить флаг первого посещения (для тестирования автозапуска)');
    console.log('');
    window.musicPlayer.showPlaylist();
  }, 2000);
});

// Экспорт для модулей
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MusicPlayer;
}
