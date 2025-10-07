/* ===== MELLSTROY CASINO - STREAM PAGE ===== */

class StreamPage {
  constructor() {
    this.videoPlayer = document.getElementById('main-video-player');

    // Десктопный чат
    this.chatContainer = document.getElementById('chat-container');
    this.chatToggle = document.getElementById('chat-toggle');
    this.chatMessages = document.getElementById('chat-messages');
    this.chatInput = document.getElementById('chat-input');
    this.chatSendBtn = document.getElementById('chat-send');

    // Мобильный чат
    this.chatContainerMobile = document.getElementById('chat-container-mobile');
    this.chatToggleMobile = document.getElementById('chat-toggle-mobile');
    this.chatMessagesMobile = document.getElementById('chat-messages-mobile');
    this.chatInputMobile = document.getElementById('chat-input-mobile');
    this.chatSendBtnMobile = document.getElementById('chat-send-mobile');

    this.recentDonations = document.getElementById('recent-donations');
    this.streamCards = document.querySelectorAll('.stream-card');

    this.isInitialized = false;
    this.currentVideoUrl = null;
    this.defaultVideoUrl = 'https://www.youtube.com/watch?v=3PwZK_zkrPQ';

    this.init();
  }

  init() {
    if (!this.chatMessages && !this.chatMessagesMobile) {
      console.warn('Stream page elements not found');
      return;
    }

    this.bindEvents();
    this.startChat();
    this.startRecentDonations();
    this.isInitialized = true;
    console.log('📺 Stream page initialized');
  }

  bindEvents() {
    // Переключение десктопного чата
    if (this.chatToggle) {
      this.chatToggle.addEventListener('click', () => {
        this.toggleChat();
      });
    }

    // Переключение мобильного чата
    if (this.chatToggleMobile) {
      this.chatToggleMobile.addEventListener('click', () => {
        this.toggleChatMobile();
      });
    }

    // Отправка сообщения в десктопный чат
    if (this.chatSendBtn) {
      this.chatSendBtn.addEventListener('click', () => {
        this.sendChatMessage('desktop');
      });
    }

    if (this.chatInput) {
      this.chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.sendChatMessage('desktop');
        }
      });
    }

    // Отправка сообщения в мобильный чат
    if (this.chatSendBtnMobile) {
      this.chatSendBtnMobile.addEventListener('click', () => {
        this.sendChatMessage('mobile');
      });
    }

    if (this.chatInputMobile) {
      this.chatInputMobile.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.sendChatMessage('mobile');
        }
      });
    }

    // Клики по карточкам стримов
    this.streamCards.forEach((card) => {
      card.addEventListener('click', () => {
        const url = card.getAttribute('data-url');
        if (url) {
          this.loadCustomStream(url);
        }
      });
    });

    // Новые обработчики для смены видео
    this.bindVideoChangeEvents();

    // Клавиатурные shortcuts
    this.bindKeyboardShortcuts();
  }

  bindVideoChangeEvents() {
    // Кнопка настроек
    if (this.settingsBtn) {
      this.settingsBtn.addEventListener('click', () => {
        this.showVideoUrlPanel();
      });
    }

    // Применение нового URL
    if (this.applyVideoUrlBtn) {
      this.applyVideoUrlBtn.addEventListener('click', () => {
        this.applyNewVideoUrl();
      });
    }

    // Отмена
    if (this.cancelVideoUrlBtn) {
      this.cancelVideoUrlBtn.addEventListener('click', () => {
        this.hideVideoUrlPanel();
      });
    }

    // Закрытие панели
    if (this.closeUrlPanelBtn) {
      this.closeUrlPanelBtn.addEventListener('click', () => {
        this.hideVideoUrlPanel();
      });
    }

    // Enter в поле нового URL
    if (this.newVideoUrlInput) {
      this.newVideoUrlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.applyNewVideoUrl();
        }
      });
    }
  }

  bindKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Ctrl + Alt + V для открытия панели смены видео
      if (e.ctrlKey && e.altKey && e.key === 'v') {
        e.preventDefault();
        console.log('Нажато Ctrl+Alt+V');
        this.showVideoUrlPanel();
      }

      // Escape для закрытия панели
      if (e.key === 'Escape' && this.videoUrlPanel && this.videoUrlPanel.classList.contains('show')) {
        console.log('Нажато Escape для закрытия панели');
        this.hideVideoUrlPanel();
      }
    });
  }

  loadSavedVideo() {
    // Загружаем сохраненное видео или видео по умолчанию
    const savedUrl = localStorage.getItem('mellstroy_casino_video_url');
    const urlToLoad = savedUrl || this.defaultVideoUrl;

    this.currentVideoUrl = urlToLoad;
    this.loadStream(urlToLoad);
  }

  showVideoUrlPanel() {
    if (this.videoUrlPanel) {
      this.videoUrlPanel.classList.remove('hidden');
      this.videoUrlPanel.classList.add('show');

      // Фокус на поле ввода
      setTimeout(() => {
        if (this.newVideoUrlInput) {
          this.newVideoUrlInput.focus();
        }
      }, 100);

      console.log('Панель смены видео открыта');
    }
  }

  hideVideoUrlPanel() {
    if (this.videoUrlPanel) {
      this.videoUrlPanel.classList.remove('show');
      setTimeout(() => {
        this.videoUrlPanel.classList.add('hidden');
        if (this.newVideoUrlInput) {
          this.newVideoUrlInput.value = '';
        }
      }, 300);

      console.log('Панель смены видео закрыта');
    }
  }

  applyNewVideoUrl() {
    const newUrl = this.newVideoUrlInput.value.trim();

    if (!newUrl) {
      this.showUrlError('Введите URL видео');
      return;
    }

    if (!this.isValidVideoUrl(newUrl)) {
      this.showUrlError('Неподдерживаемый URL. Используйте YouTube, Twitch, Kick или Vimeo');
      return;
    }

    // Сохраняем новый URL
    this.currentVideoUrl = newUrl;
    localStorage.setItem('mellstroy_casino_video_url', newUrl);

    // Обновляем плеер
    this.loadStream(newUrl);

    // Скрываем панель
    this.hideVideoUrlPanel();

    // Показываем уведомление об успехе
    this.showUrlSuccess('Видео успешно изменено!');
  }

  isValidVideoUrl(url) {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.toLowerCase();

      // Список доверенных доменов
      const trustedDomains = ['youtube.com', 'youtu.be', 'twitch.tv', 'kick.com', 'vimeo.com', 'player.vimeo.com'];

      return trustedDomains.some((domain) => hostname.includes(domain));
    } catch (error) {
      return false;
    }
  }

  showUrlError(message) {
    // Создаем временное уведомление об ошибке
    const errorDiv = document.createElement('div');
    errorDiv.className = 'url-error-message';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: var(--primary-pink);
      color: white;
      padding: 12px 20px;
      border-radius: var(--border-radius);
      z-index: 10000;
      animation: slideInRight 0.3s ease-out;
    `;

    document.body.appendChild(errorDiv);

    setTimeout(() => {
      errorDiv.remove();
    }, 3000);
  }

  showUrlSuccess(message) {
    // Создаем временное уведомление об успехе
    const successDiv = document.createElement('div');
    successDiv.className = 'url-success-message';
    successDiv.textContent = message;
    successDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: var(--primary-green);
      color: white;
      padding: 12px 20px;
      border-radius: var(--border-radius);
      z-index: 10000;
      animation: slideInRight 0.3s ease-out;
    `;

    document.body.appendChild(successDiv);

    setTimeout(() => {
      successDiv.remove();
    }, 3000);
  }

  loadStream(url = null) {
    const videoUrl = url || this.currentVideoUrl;
    if (!videoUrl) return;

    // Показываем состояние загрузки
    this.videoPlayer.classList.add('loading');
    this.videoPlayer.innerHTML =
      '<div class="video-placeholder"><i class="fas fa-spinner fa-spin"></i><p>Загрузка стрима...</p></div>';

    // Определяем тип платформы и создаем iframe
    setTimeout(() => {
      const embedUrl = this.convertToEmbedUrl(videoUrl);
      if (embedUrl) {
        this.videoPlayer.innerHTML = `<iframe src="${embedUrl}" allowfullscreen></iframe>`;
        this.videoPlayer.classList.remove('loading');

        // Обновляем статистику
        this.updateStreamStats();
      } else {
        this.videoPlayer.innerHTML =
          '<div class="video-placeholder"><i class="fas fa-exclamation-triangle"></i><p>Неподдерживаемый URL</p></div>';
        this.videoPlayer.classList.remove('loading');
      }
    }, 1000);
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

      // Vimeo
      if (urlObj.hostname.includes('vimeo.com')) {
        const pathParts = urlObj.pathname.split('/');
        const videoId = pathParts[1];
        if (videoId && /^\d+$/.test(videoId)) {
          return `https://player.vimeo.com/video/${videoId}?autoplay=1&title=0&byline=0&portrait=0&controls=1&loop=0&muted=0`;
        }
      }

      return null;
    } catch (error) {
      console.error('Error parsing URL:', error);
      return null;
    }
  }

  updateStreamStats() {
    // Обновляем статистику стрима
    const viewersElement = document.querySelector('.viewers');
    if (viewersElement) {
      const currentViewers = Math.floor(Math.random() * 500000) + 1000000;
      viewersElement.innerHTML = `<i class="fas fa-eye"></i> ${currentViewers.toLocaleString()} зрителей`;
    }
  }

  toggleChat() {
    if (this.chatContainer) {
      // На мобильных устройствах чат всегда виден
      if (window.innerWidth <= 768) {
        return;
      }
      // На десктопе переключаем видимость
      this.chatContainer.classList.toggle('mobile-open');
    }
  }

  toggleChatMobile() {
    if (this.chatContainerMobile) {
      this.chatContainerMobile.classList.toggle('mobile-open');
    }
  }

  startChat() {
    // Добавляем начальные сообщения
    this.addWelcomeMessage();

    // Запускаем автоматические сообщения - более часто для живого чата
    setInterval(() => {
      this.addRandomChatMessage();
    }, 800 + Math.random() * 1200); // Быстрее появление сообщений

    // Добавляем разные типы сообщений
    setInterval(() => {
      this.addModeratorMessage();
    }, 15000 + Math.random() * 10000);

    setInterval(() => {
      this.addSubscriberMessage();
    }, 20000 + Math.random() * 15000);

    setInterval(() => {
      this.addBotMessage();
    }, 25000 + Math.random() * 20000);

    // Случайные всплески активности
    setInterval(() => {
      this.createChatSpam();
    }, 60000 + Math.random() * 120000);

    // Специальные события
    setInterval(() => {
      this.addSpecialEvent();
    }, 120000 + Math.random() * 180000);
  }

  addWelcomeMessage() {
    const welcomeMessages = [
      { username: 'Mellstroy', message: 'Добро пожаловать на стрим! 🎮', type: 'moderator' },
      { username: 'Moderator', message: 'Чат открыт! Пишите свои сообщения 💬', type: 'moderator' },
      { username: 'viewer123', message: 'Привет всем! 🎉', type: 'user' },
      { username: 'mell_fan', message: 'Лучший стример! 🔥', type: 'user' },
      { username: 'casino_lover', message: 'Когда играем? 🎰', type: 'user' },
    ];

    welcomeMessages.forEach((msg, index) => {
      setTimeout(() => {
        this.addChatMessage(msg.type, msg.username, msg.message, false, 'both');
      }, index * 1000);
    });
  }

  addRandomChatMessage() {
    const usernames = [
      'burmalda228',
      'sup4ik',
      'batyaLIVE',
      'mellfan2000',
      'chechevicaTOP',
      'realFlexer',
      'melcontent',
      'prostoVasya',
      'ded_memories',
      'casino_guru',
      'bormotun',
      'FlexBoy',
      'krutoy_donater',
      'OldMelViewer',
      'd0nat_men',
      'f1xstream',
      'batyazin',
      'chelik_iz_chata',
      'stream_pahan',
      'ZalupnyVibe',
      'kasinochik',
      'flexy_mode',
      'burmaldovich',
      'chat_molodoy',
      'realKorish',
      'batyaTop1',
      'xX_Mel_Xx',
      'melarmy2024',
      'contentMaker',
      'dedpoolForever',
      'kto_zdes_s_2020',
      'vse_po_klassike',
      'melcasinoVIP',
      'donat_za_mel',
      'chelik228',
      'flex_dvizh',
      'batin_kotelok',
      'mel_streamer',
      'burmaldafan',
      '4echevichnyy',
      'chatvpotoke',
      'melchik',
      'kasino_master',
      'ded_smotrit',
      'livecontenter',
      'paцan_s_dviza',
      'megaFlexer',
      'burmaldachampion',
      'batya_v_efire',
      'donatNaMela',
      'ProFlexer',
      'MelFanForever',
      'burmaldagod',
      'chechevichka',
      'batin_dvizh',
      'KORISH228',
      'melstroymode',
      'stream_hard',
      'vot_eto_flex',
      'chelik_s_donatom',
      'burmalda_kazino',
      'oldviewr',
      'flexxmen',
      'melllegend',
      'random_chatman',
      'batya_ne_spit',
      'mel_ded_team',
      'burmaldalive',
      'f1nalboss',
      'kasino_zdes',
      'donat_letit',
      'chatovik',
      'prostoFlex',
      'Mel_Online',
      'chechik',
      'kasino777',
      'batya_flexit',
      'MelFanReal',
      'burmaldavibes',
      'legend_chat',
      'streamy_bro',
      'dedpool_mem',
      'donatik_na_udel',
      'Melchik_live',
      'paцan_na_minimalkah',
      'top_flexer',
      'burmalda_xxx',
      'batya_na_podryve',
      'stream_raznos',
      'melbrother',
      'chelik_po_dvizhu',
      'kasino_ded',
      'donatka_letit',
      'veter_burmaldy',
      'Melman',
      'ProContenter',
      'chatnostalgia',
      'burmaldist',
      'melstream_vibes'
    ];

    const messages = [
      'че за движ начинается 😂',
      'батя вернулся в эфир 💪',
      'опять бурмалда пошла 😭',
      'ну всё, пошёл контент 💥',
      'залупный вайб пошёл 🔥',
      'кто с 2020 тут? 🙋‍♂️',
      'звук норм? 🎧',
      'а где батя?',
      'дед бы гордился 🙏',
      'когда казино откроют?',
      'всё, пошёл донат 💸',
      'опять этот трек 😭',
      'чечевица подъехала 🍲',
      'вот это энергия!',
      'тут чисто флекс идёт 🕺',
      'камон мел, шо творишь 😂',
      'чат живой, я вижу 🔥',
      'бахни музыку погромче 🔊',
      'а где бурмалда?',
      'батя сейчас бы оценил 👴',
      'реально легенда в деле',
      'минус колонки 💀',
      'неужели опять донат батя?',
      'играем по крупному 🎰',
      'чел реально живёт контентом 😂',
      'стрим пошёл по плану 📡',
      'опять пошли донаты 💵',
      'вижу старую гвардию 💪',
      'у кого лаги?',
      'какой трек играет?',
      'батя на кухне, но одобряет 😎',
      'чисто энергия как в старые времена ⚡',
      'кореш навсегда с нами ❤️',
      'а будет челлендж?',
      'чат, плюс кто тут с начала 💬',
      'опять пошёл флекс 🤣',
      'мелстрой в ударе!',
      'это уже не стрим, это концерт 🎤',
      'он опять пошёл ва-банк 😳',
      'бро, не проиграй всё 😂',
      'душевно пошло ❤️',
      'реально без сценария 💥',
      'минус голос завтра 😭',
      'чат, что происходит вообще?',
      'опять он донатит сам себе? 💀',
      'а батя знает? 😂',
      'старый вайб, кайф!',
      'чечевица рулит 🍲',
      'контент мощный, базар ноль 💯',
      'эх, был бы дед, оценил бы 🕊️',
      'реально движ пошёл 🚀',
      'всё по классике 💪',
      'закинули донат, поехали 🔥',
      'ну всё, пошёл танец 😂',
      'кто помнит челленджи?',
      'легендарно, как всегда 👑',
      'чат, не спим!',
      'снова пошёл флекс от души 💃',
      'вот за это я люблю стрим 💥',
      'батя одобряет контент ✅',
      'чисто пацанский движ 🤝',
      'реально атмосфера 🔥'
    ]

    const username = usernames[Math.floor(Math.random() * usernames.length)];
    const message = messages[Math.floor(Math.random() * messages.length)];

    this.addChatMessage('user', username, message, false, 'both');
  }

  sendChatMessage(chatType = 'desktop') {
    let message, inputElement;

    if (chatType === 'desktop') {
      message = this.chatInput.value.trim();
      inputElement = this.chatInput;
    } else {
      message = this.chatInputMobile.value.trim();
      inputElement = this.chatInputMobile;
    }

    if (!message) return;

    this.addChatMessage('user', 'Вы', message, true, chatType);
    inputElement.value = '';

    // Генерируем ответ
    setTimeout(() => {
      this.generateBotResponse(message, chatType);
    }, 1000 + Math.random() * 2000);
  }

  generateBotResponse(userMessage, chatType = 'desktop') {
    const responses = this.getBotResponses(userMessage);
    const response = responses[Math.floor(Math.random() * responses.length)];
    this.addChatMessage('bot', 'Mellstroy', response, false, chatType);
  }

  getBotResponses(userMessage) {
    const message = userMessage.toLowerCase();

    if (message.includes('донат') || message.includes('деньги')) {
      return ['Донать, бро!', 'Где мои 500₽?', 'Донаты летят!', 'Поддержи меня!'];
    }

    if (message.includes('игра') || message.includes('казино')) {
      return ['Рулетка ждёт тебя!', 'Казино открылось!', 'Играем в игры!', 'Казино ждёт!'];
    }

    if (message.includes('помощь') || message.includes('люди')) {
      return ['Помогаем людям!', 'Ты вдохновляешь!', 'Спасибо за контент!', 'Продолжай!'];
    }

    if (message.includes('стрим') || message.includes('эфир')) {
      return ['Стрим рулит!', 'Контент пошёл!', 'Эфир идёт!', 'Стрим легенда!'];
    }

    if (message.includes('мелстрой') || message.includes('мел')) {
      return ['Мелстрой легенда!', 'Ты лучший!', 'Легенда!', 'Ты вдохновляешь!'];
    }

    // Общие ответы
    return [
      'Ты кто такой?',
      'Слабак!',
      'Бери масштаб — не тормози!',
      'Победа!',
      'Легенда!',
      'Ты вдохновляешь!',
      'Продолжай!',
      'Спасибо за контент!',
      'Ты лучший!',
      'Казино ждёт!',
    ];
  }

  addModeratorMessage() {
    const moderators = ['Moderator_Pro', 'Chat_Guard', 'Stream_Mod', 'Casino_Mod', 'Mell_Mod'];
    const messages = [
      'Соблюдайте правила чата! 📋',
      'Не спамьте! 🚫',
      'Уважайте друг друга! 🤝',
      'Донаты приветствуются! 💰',
      'Казино открыто для всех! 🎰',
      'Стрим идёт отлично! 🔥',
      'Продолжайте в том же духе! 🚀',
      'Мелстрой легенда! 👑',
      'Чат активен! 💬',
      'Спасибо за активность! 🙏',
    ];

    const username = moderators[Math.floor(Math.random() * moderators.length)];
    const message = messages[Math.floor(Math.random() * messages.length)];

    this.addChatMessage('moderator', username, message, false, 'both');
  }

  addSubscriberMessage() {
    const subscribers = ['VIP_Subscriber', 'Gold_Member', 'Platinum_Sub', 'Diamond_Sub', 'Legend_Sub'];
    const messages = [
      'Спасибо за подписку! 💎',
      'VIP статус активирован! 👑',
      'Эксклюзивный контент! ⭐',
      'Подписка топ! 🔥',
      'VIP привилегии! 💎',
      'Золотой статус! 🥇',
      'Платиновый уровень! 🥈',
      'Алмазный подписчик! 💠',
      'Легендарная подписка! 🌟',
      'Премиум контент! ✨',
    ];

    const username = subscribers[Math.floor(Math.random() * subscribers.length)];
    const message = messages[Math.floor(Math.random() * messages.length)];

    this.addChatMessage('subscriber', username, message, false, 'both');
  }

  addBotMessage() {
    const bots = ['Casino_Bot', 'Stream_Bot', 'Donation_Bot', 'Game_Bot', 'Chat_Bot'];
    const messages = [
      'Добро пожаловать в казино! 🎰',
      'Игры ждут вас! 🎮',
      'Донаты принимаются! 💰',
      'Стрим активен! 📺',
      'Казино открыто 24/7! 🌙',
      'Играйте ответственно! ⚖️',
      'Удачи в играх! 🍀',
      'Выигрывайте больше! 🏆',
      'Казино рулит! 🎲',
      'Игры ждут! 🎯',
    ];

    const username = bots[Math.floor(Math.random() * bots.length)];
    const message = messages[Math.floor(Math.random() * messages.length)];

    this.addChatMessage('bot', username, message, false, 'both');
  }

  createChatSpam() {
    // Создаем всплеск активности - много сообщений подряд
    const spamMessages = [
      'POGGERS! 🤯',
      'LUL 😂',
      'KEKW 😆',
      'OMEGALUL 🤣',
      '5Head 🧠',
      'EZ Clap 👏',
      'POG 😮',
      'MONKAS 😰',
      'Pepega 🤪',
      'FeelsGoodMan 😊',
      'Kappa 😏',
      '4Head 🤔',
      'DansGame 😤',
      'BibleThump 😢',
      'EleGiggle 😄',
      '🔥🔥🔥',
      '💯💯💯',
      '🚀🚀🚀',
      '⭐⭐⭐',
      '👑👑👑',
    ];

    const spamUsers = ['SpamBot', 'ChatSpammer', 'PogChamp', 'LULUser', 'KappaFan'];

    // Отправляем 5-10 сообщений подряд
    const spamCount = 5 + Math.floor(Math.random() * 6);
    for (let i = 0; i < spamCount; i++) {
      setTimeout(() => {
        const username = spamUsers[Math.floor(Math.random() * spamUsers.length)];
        const message = spamMessages[Math.floor(Math.random() * spamMessages.length)];
        this.addChatMessage('user', username, message, false, 'both');
      }, i * 200); // Каждые 200мс
    }
  }

  addSpecialEvent() {
    const events = [
      {
        type: 'moderator',
        username: 'System_Alert',
        message: '🎉 СПЕЦИАЛЬНОЕ СОБЫТИЕ! Двойные донаты в течение 5 минут! 💰💰',
      },
      {
        type: 'subscriber',
        username: 'VIP_Announcement',
        message: '👑 VIP подписчики получают эксклюзивный доступ к играм! 🎰',
      },
      { type: 'bot', username: 'Casino_System', message: '🎲 ДЖЕКПОТ! Кто-то выиграл 1,000,000₽ в рулетке! 🏆' },
      { type: 'moderator', username: 'Stream_Alert', message: '📺 Мелстрой объявляет новый челлендж! Кто готов? 🚀' },
      {
        type: 'subscriber',
        username: 'Donation_Bot',
        message: '💰 Рекордный донат! 50,000₽ от анонимного зрителя! 💎',
      },
    ];

    const event = events[Math.floor(Math.random() * events.length)];
    this.addChatMessage(event.type, event.username, event.message, false, 'both');

    // Добавляем дополнительные сообщения после события
    setTimeout(() => {
      this.addChatMessage('user', 'Excited_Viewer', 'WOW! 🤯', false, 'both');
    }, 1000);

    setTimeout(() => {
      this.addChatMessage('user', 'Lucky_Player', 'INSANE! 🔥', false, 'both');
    }, 2000);
  }

  addChatMessage(type, username, text, isUser = false, chatType = 'both') {
    const messageElement = document.createElement('div');
    messageElement.className = `chat-message ${type} ${isUser ? 'user-message' : ''}`;

    const timestamp = new Date().toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });

    messageElement.innerHTML = `
      <div class="chat-username ${type}">${username}:</div>
      <div class="chat-text">${text}</div>
      <div class="chat-timestamp">${timestamp}</div>
    `;

    // Добавляем эффект подсветки для важных сообщений
    if (type === 'moderator' || type === 'subscriber') {
      messageElement.classList.add('highlight');
    }

    // Добавляем сообщение в нужные чаты
    if (chatType === 'desktop' || chatType === 'both') {
      if (this.chatMessages) {
        this.chatMessages.appendChild(messageElement.cloneNode(true));
        this.scrollChatToBottom('desktop');

        // Ограничиваем количество сообщений
        const messages = this.chatMessages.querySelectorAll('.chat-message');
        if (messages.length > 150) {
          messages[0].remove();
        }
      }
    }

    if (chatType === 'mobile' || chatType === 'both') {
      if (this.chatMessagesMobile) {
        this.chatMessagesMobile.appendChild(messageElement.cloneNode(true));
        this.scrollChatToBottom('mobile');

        // Ограничиваем количество сообщений
        const messages = this.chatMessagesMobile.querySelectorAll('.chat-message');
        if (messages.length > 150) {
          messages[0].remove();
        }
      }
    }
  }

  scrollChatToBottom(chatType = 'both') {
    if ((chatType === 'desktop' || chatType === 'both') && this.chatMessages) {
      this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    if ((chatType === 'mobile' || chatType === 'both') && this.chatMessagesMobile) {
      this.chatMessagesMobile.scrollTop = this.chatMessagesMobile.scrollHeight;
    }
  }

  startRecentDonations() {
    // Запускаем отображение последних донатов
    setInterval(() => {
      this.addRecentDonation();
    }, 5000 + Math.random() * 10000);
  }

  addRecentDonation() {
    const amounts = [500, 1000, 2000, 5000, 10000];
    const currencies = ['₽', '$', '€'];
    const icons = ['💵', '💰', '💎', '💶', '🪙'];
    const messages = ['Мел, выпей за нас!', 'Бери Rolls!', 'Помоги людям!', 'Ты лучший!', 'Казино рулит!'];

    const usernames = ['user123', 'mell_fan', 'casino_lover', 'stream_viewer', 'donator_pro'];

    const amount = amounts[Math.floor(Math.random() * amounts.length)];
    const currency = currencies[Math.floor(Math.random() * currencies.length)];
    const icon = icons[Math.floor(Math.random() * icons.length)];
    const message = messages[Math.floor(Math.random() * messages.length)];
    const username = usernames[Math.floor(Math.random() * usernames.length)];

    const donationElement = document.createElement('div');
    donationElement.className = 'donation-item-recent';
    donationElement.innerHTML = `
      <div class="donation-icon-recent">${icon}</div>
      <div class="donation-info-recent">
        <div class="donation-amount-recent">${amount}${currency}</div>
        <div class="donation-message-recent">${message}</div>
        <div class="donation-user-recent">от ${username}</div>
      </div>
    `;

    this.recentDonations.insertBefore(donationElement, this.recentDonations.firstChild);

    // Ограничиваем количество донатов
    const donations = this.recentDonations.querySelectorAll('.donation-item-recent');
    if (donations.length > 10) {
      donations[donations.length - 1].remove();
    }
  }

  // Публичные методы
  loadCustomStream(url) {
    if (!url) return;

    this.currentVideoUrl = url;
    this.loadStream(url);
  }

  addCustomDonation(amount, currency, message, username) {
    const donationElement = document.createElement('div');
    donationElement.className = 'donation-item-recent';
    donationElement.innerHTML = `
      <div class="donation-icon-recent">💎</div>
      <div class="donation-info-recent">
        <div class="donation-amount-recent">${amount}${currency}</div>
        <div class="donation-message-recent">${message}</div>
        <div class="donation-user-recent">от ${username}</div>
      </div>
    `;

    this.recentDonations.insertBefore(donationElement, this.recentDonations.firstChild);
  }

  addCustomChatMessage(username, text, type = 'user', chatType = 'both') {
    this.addChatMessage(type, username, text, type === 'user', chatType);
  }
}

// Инициализация страницы стрима
document.addEventListener('DOMContentLoaded', () => {
  window.streamPage = new StreamPage();
});

// Экспорт для модулей
if (typeof module !== 'undefined' && module.exports) {
  module.exports = StreamPage;
}
