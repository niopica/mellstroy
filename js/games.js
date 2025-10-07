/* ===== MELLSTROY CASINO - GAMES PAGE ===== */

class GamesPage {
  constructor() {
    this.gameModal = document.getElementById('game-modal');
    this.modalClose = document.getElementById('modal-close');
    this.currentGame = null;
    this.isInitialized = false;

    // Состояния игр
    this.gameStates = {
      roulette: {
        spinning: false,
        symbols: ['💎', '🍀', '🔥', '💰', '❤️', '💣', '🎲'],
        bet: 200,
        balance: 10000,
        history: [],
        combinations: {
          '💎💎💎💎💎': { multiplier: 50, name: 'Алмазы', type: 'legendary' },
          '🍀🍀🍀🍀🍀': { multiplier: 25, name: 'Клеверы', type: 'epic' },
          '🔥🔥🔥🔥🔥': { multiplier: 15, name: 'Огонь', type: 'rare' },
          '💰💰💰💰💰': { multiplier: 10, name: 'Деньги', type: 'uncommon' },
          '❤️❤️❤️❤️❤️': { multiplier: 7.5, name: 'Сердца', type: 'common' },
          '💣💣💣💣💣': { multiplier: 0, name: 'Бомбы', type: 'bomb' },
          // Комбинации из 3 символов (меньший выигрыш)
          '💎💎💎': { multiplier: 5, name: 'Алмазы x3', type: 'rare' },
          '🍀🍀🍀': { multiplier: 3, name: 'Клеверы x3', type: 'uncommon' },
          '🔥🔥🔥': { multiplier: 2, name: 'Огонь x3', type: 'common' },
          '💰💰💰': { multiplier: 1.5, name: 'Деньги x3', type: 'common' },
          '❤️❤️❤️': { multiplier: 1.2, name: 'Сердца x3', type: 'common' },
          '💣💣💣': { multiplier: 0, name: 'Бомбы x3', type: 'bomb' },
        },
      },
      blackjack: {
        gameStarted: false,
        cardsFlipped: false,
        playerCards: [],
        dealerCards: [],
        playerScore: 0,
        dealerScore: 0,
        bet: 50,
        balance: 1000,
        history: [],
      },
      rollsRoyce: {
        gameStarted: false,
        score: 0,
        lives: 3,
        canvas: null,
        ctx: null,
      },
      mizulina: {
        gameStarted: false,
        score: 0,
        record: 0,
        canvas: null,
        ctx: null,
      },
      hideSeek: {
        gameStarted: false,
        attempts: 10,
        found: 0,
        mellstroyPosition: null,
        balance: 1000,
        bet: 100,
        history: [],
        items: [
          { emoji: '🍐', name: 'Груша', value: 50 },
          { emoji: '🍇', name: 'Слива', value: 30 },
          { emoji: '🍎', name: 'Яблоко', value: 40 },
          { emoji: '🍌', name: 'Банан', value: 35 },
          { emoji: '🍊', name: 'Апельсин', value: 45 },
        ],
        foundItems: [],
        gameEnded: false,
      },
      dice: {
        bet: 100,
        betType: 'sum',
        balance: 1000,
        history: [],
      },
      millionaire: {
        gameStarted: false,
        currentQuestion: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        questions: [],
        selectedAnswer: null,
        gameFinished: false,
      },
    };

    this.loadBlackjackHistory();
    this.init();
  }

  init() {
    if (!this.gameModal) {
      console.warn('Games page elements not found');
      return;
    }

    this.bindEvents();
    this.isInitialized = true;
    console.log('🎮 Games page initialized');
  }

  bindEvents() {
    console.log('🎮 Binding events...');

    // Закрытие модального окна
    if (this.modalClose) {
      this.modalClose.addEventListener('click', () => {
        this.closeModal();
      });
    }

    // Закрытие по клику вне модального окна
    if (this.gameModal) {
      this.gameModal.addEventListener('click', (e) => {
        if (e.target === this.gameModal) {
          this.closeModal();
        }
      });
    }

    // Закрытие по Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.gameModal.classList.contains('active')) {
        this.closeModal();
      }
    });

    // Обработка кликов по карточкам игр
    const gameCards = document.querySelectorAll('.game-card');
    console.log(`🎮 Found ${gameCards.length} game cards`);

    gameCards.forEach((card, index) => {
      console.log(`🎮 Binding card ${index}:`, card.getAttribute('data-game'));

      // Основной обработчик клика по карточке
      card.addEventListener('click', (e) => {
        console.log('🎮 Card clicked:', card.getAttribute('data-game'));
        const playBtn = card.querySelector('.play-btn');
        // Проверяем, отключена ли кнопка
        if (playBtn && playBtn.disabled) {
          console.log('🎮 Button disabled, not opening game');
          return; // Не открываем игру, если кнопка отключена
        }
        const gameType = card.getAttribute('data-game');
        console.log('🎮 Opening game:', gameType);
        this.openGame(gameType);
      });

      // Дополнительный обработчик для кнопки "ИГРАТЬ"
      const playBtn = card.querySelector('.play-btn');
      if (playBtn) {
        playBtn.addEventListener('click', (e) => {
          e.stopPropagation(); // Предотвращаем всплытие события
          console.log('🎮 Play button clicked:', card.getAttribute('data-game'));

          if (playBtn.disabled) {
            console.log('🎮 Button disabled, not opening game');
            return;
          }

          const gameType = card.getAttribute('data-game');
          console.log('🎮 Opening game from button:', gameType);
          this.openGame(gameType);
        });
      }
    });

    // Инициализация игр
    this.initRoulette();
    this.initBlackjack();
    this.initRollsRoyce();
    this.initMizulina();
    this.initHideSeek();
    this.initDice();
    this.initMillionaire();
  }

  openGame(gameType) {
    console.log('🎮 Opening game:', gameType);
    this.currentGame = gameType;

    // Скрыть все игры
    document.querySelectorAll('.game-container').forEach((container) => {
      container.classList.remove('active');
    });

    // Показать выбранную игру
    const gameContainer = document.getElementById(`${gameType}-game`);
    if (gameContainer) {
      console.log('🎮 Found game container:', gameType);
      gameContainer.classList.add('active');
    } else {
      console.error('🎮 Game container not found:', gameType);
    }

    // Показать модальное окно
    if (this.gameModal) {
      this.gameModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      console.log('🎮 Modal opened');

      // Прокрутить в начало модального окна
      this.gameModal.scrollTop = 0;

      // Прокрутить в начало контента модального окна
      const modalContent = this.gameModal.querySelector('.modal-content');
      if (modalContent) {
        modalContent.scrollTop = 0;
      }
    } else {
      console.error('🎮 Game modal not found!');
    }

    // Инициализировать игру
    this.initGame(gameType);
  }

  closeModal() {
    if (this.gameModal) {
      this.gameModal.classList.remove('active');
      document.body.style.overflow = 'auto';

      // Сбросить прокрутку модального окна
      this.gameModal.scrollTop = 0;

      // Сбросить прокрутку контента модального окна
      const modalContent = this.gameModal.querySelector('.modal-content');
      if (modalContent) {
        modalContent.scrollTop = 0;
      }
    }

    // Остановить игры
    this.stopGame(this.currentGame);
    this.currentGame = null;
  }

  initGame(gameType) {
    switch (gameType) {
      case 'roulette':
        this.resetRoulette();
        break;
      case 'blackjack':
        this.resetBlackjack();
        break;
      case 'rolls-royce':
        this.resetRollsRoyce();
        break;
      case 'mizulina':
        this.resetMizulina();
        break;
      case 'hide-seek':
        this.resetHideSeek();
        break;
      case 'dice':
        this.resetDice();
        break;
      case 'millionaire':
        this.resetMillionaire();
        break;
    }
  }

  stopGame(gameType) {
    switch (gameType) {
      case 'rolls-royce':
        this.gameStates.rollsRoyce.gameStarted = false;
        break;
      case 'mizulina':
        this.gameStates.mizulina.gameStarted = false;
        break;
      case 'millionaire':
        this.gameStates.millionaire.gameStarted = false;
        break;
    }
  }

  // Рулетка
  initRoulette() {
    const spinBtn = document.getElementById('spin-btn');
    const betAmount = document.getElementById('bet-amount');
    const historyBtn = document.getElementById('history-btn');
    const combinationsBtn = document.getElementById('combinations-btn');
    const betQuickBtns = document.querySelectorAll('.bet-quick');

    if (spinBtn) {
      spinBtn.addEventListener('click', () => {
        this.spinRoulette();
      });
    }

    if (betAmount) {
      betAmount.addEventListener('change', (e) => {
        this.gameStates.roulette.bet = parseInt(e.target.value);
        this.updateBetQuickButtons();
      });
    }

    if (historyBtn) {
      historyBtn.addEventListener('click', () => {
        this.openRouletteModal('history-modal');
      });
    }

    if (combinationsBtn) {
      combinationsBtn.addEventListener('click', () => {
        this.openRouletteModal('combinations-modal');
      });
    }

    betQuickBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const amount = parseInt(btn.getAttribute('data-amount'));
        this.gameStates.roulette.bet = amount;
        betAmount.value = amount;
        this.updateBetQuickButtons();
      });
    });

    // Инициализация состояния
    this.updateBetQuickButtons();
    this.updateBalance();
    this.loadRouletteHistory();
  }

  resetRoulette() {
    const reels = document.querySelectorAll('.reel');
    const result = document.getElementById('roulette-result');

    reels.forEach((reel) => {
      reel.classList.remove('spinning', 'win', 'loss');
      const symbolElement = reel.querySelector('.reel-symbol');
      if (symbolElement) {
        symbolElement.textContent = '🎰';
      }
    });

    if (result) {
      result.textContent = '';
      result.className = 'roulette-result';
    }

    this.updateBalance();
  }

  spinRoulette() {
    if (this.gameStates.roulette.spinning) return;
    if (this.gameStates.roulette.bet > this.gameStates.roulette.balance) {
      this.showRouletteResult('Недостаточно средств!', 'loss');
      return;
    }

    this.gameStates.roulette.spinning = true;
    const spinBtn = document.getElementById('spin-btn');
    const reels = document.querySelectorAll('.reel');
    const result = document.getElementById('roulette-result');

    // Скрываем предыдущий результат
    if (result) {
      result.classList.remove('show');
    }

    if (spinBtn) {
      spinBtn.disabled = true;
      const content = spinBtn.querySelector('.spin-btn-content');
      if (content) {
        content.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>SPINNING...</span>';
      }
    }

    // Анимация вращения
    reels.forEach((reel) => {
      reel.classList.add('spinning');
    });

    // Остановка через случайное время
    setTimeout(() => {
      this.stopRoulette();
    }, 2000 + Math.random() * 1000);
  }

  stopRoulette() {
    const reels = document.querySelectorAll('.reel');
    const result = document.getElementById('roulette-result');
    const spinBtn = document.getElementById('spin-btn');

    // Остановить анимацию
    reels.forEach((reel) => {
      reel.classList.remove('spinning');
    });

    // Получить случайные символы
    const symbols = this.gameStates.roulette.symbols;
    const reel1Symbol = symbols[Math.floor(Math.random() * symbols.length)];
    const reel2Symbol = symbols[Math.floor(Math.random() * symbols.length)];
    const reel3Symbol = symbols[Math.floor(Math.random() * symbols.length)];
    const reel4Symbol = symbols[Math.floor(Math.random() * symbols.length)];
    const reel5Symbol = symbols[Math.floor(Math.random() * symbols.length)];

    // Установить символы
    const reel1Element = reels[0].querySelector('.reel-symbol');
    const reel2Element = reels[1].querySelector('.reel-symbol');
    const reel3Element = reels[2].querySelector('.reel-symbol');
    const reel4Element = reels[3].querySelector('.reel-symbol');
    const reel5Element = reels[4].querySelector('.reel-symbol');

    if (reel1Element) reel1Element.textContent = reel1Symbol;
    if (reel2Element) reel2Element.textContent = reel2Symbol;
    if (reel3Element) reel3Element.textContent = reel3Symbol;
    if (reel4Element) reel4Element.textContent = reel4Symbol;
    if (reel5Element) reel5Element.textContent = reel5Symbol;

    // Проверить выигрыш
    const combination = `${reel1Symbol}${reel2Symbol}${reel3Symbol}${reel4Symbol}${reel5Symbol}`;
    const winData = this.gameStates.roulette.combinations[combination];

    let winAmount = 0;
    let isWin = false;

    if (winData) {
      winAmount = this.gameStates.roulette.bet * winData.multiplier;
      isWin = winData.multiplier > 0;
    } else {
      // При проигрыше записываем отрицательную ставку
      winAmount = -this.gameStates.roulette.bet;
    }

    // Обновить баланс
    if (isWin) {
      this.gameStates.roulette.balance += winAmount;
    } else {
      this.gameStates.roulette.balance -= this.gameStates.roulette.bet;
    }

    // Добавить в историю
    this.addToRouletteHistory({
      combination: combination,
      bet: this.gameStates.roulette.bet,
      win: winAmount,
      isWin: isWin,
      timestamp: new Date(),
    });

    // Показать результат
    if (isWin) {
      this.showRouletteResult(`🎉 ВЫИГРЫШ! ${winData.name} - +$${winAmount.toFixed(2)}`, 'win');
      this.addWinEffects(reels);
    } else {
      this.showRouletteResult(`❌ Проигрыш! -$${this.gameStates.roulette.bet}`, 'loss');
      this.addLossEffects(reels);
    }

    // Восстановить кнопку
    if (spinBtn) {
      spinBtn.disabled = false;
      const content = spinBtn.querySelector('.spin-btn-content');
      if (content) {
        content.innerHTML = '<i class="fas fa-play"></i><span>SPIN</span>';
      }
    }

    this.gameStates.roulette.spinning = false;
    this.updateBalance();
  }

  // Блэкджек
  initBlackjack() {
    const flipBtn = document.getElementById('flip-btn');
    const hitBtn = document.getElementById('hit-btn');
    const standBtn = document.getElementById('stand-btn');
    const doubleBtn = document.getElementById('double-btn');
    const betAmount = document.getElementById('blackjack-bet');
    const betQuickBtns = document.querySelectorAll('.bet-quick');
    const historyBtn = document.getElementById('blackjack-history-btn');
    const rulesBtn = document.getElementById('blackjack-rules-btn');

    if (flipBtn) {
      flipBtn.addEventListener('click', () => {
        this.flipCards();
      });
    }

    if (hitBtn) {
      hitBtn.addEventListener('click', () => {
        this.hitBlackjack();
      });
    }

    if (standBtn) {
      standBtn.addEventListener('click', () => {
        this.standBlackjack();
      });
    }

    if (doubleBtn) {
      doubleBtn.addEventListener('click', () => {
        this.doubleBlackjack();
      });
    }

    if (betAmount) {
      betAmount.addEventListener('change', (e) => {
        this.gameStates.blackjack.bet = parseInt(e.target.value) || 50;
      });
    }

    // Быстрые ставки
    betQuickBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const amount = parseInt(btn.dataset.amount);
        this.gameStates.blackjack.bet = amount;
        betAmount.value = amount;
        this.updateBetQuickButtons();
      });
    });

    // Кнопки истории и правил
    if (historyBtn) {
      historyBtn.addEventListener('click', () => {
        this.openBlackjackModal('blackjack-history-modal');
      });
    }

    if (rulesBtn) {
      rulesBtn.addEventListener('click', () => {
        this.openBlackjackModal('blackjack-rules-modal');
      });
    }

    this.updateBetQuickButtons();
    this.updateBlackjackButtons();
    this.loadBlackjackHistory();
  }

  resetBlackjack() {
    this.gameStates.blackjack.gameStarted = false;
    this.gameStates.blackjack.cardsFlipped = false;
    this.gameStates.blackjack.playerCards = [];
    this.gameStates.blackjack.dealerCards = [];
    this.gameStates.blackjack.playerScore = 0;
    this.gameStates.blackjack.dealerScore = 0;

    // Автоматически раздаем карты при открытии игры
    this.gameStates.blackjack.playerCards = this.getRandomCards(2);
    this.gameStates.blackjack.dealerCards = this.getRandomCards(2);
    this.gameStates.blackjack.playerScore = this.calculateScore(this.gameStates.blackjack.playerCards);
    this.gameStates.blackjack.dealerScore = this.calculateScore(this.gameStates.blackjack.dealerCards);
    this.gameStates.blackjack.gameStarted = true;

    this.updateBlackjackDisplay();
    this.updateBlackjackButtons();
    this.updateBlackjackBalance();
    this.clearBlackjackResult();
  }

  getRandomCards(count) {
    const suits = ['♠', '♥', '♦', '♣'];
    const values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const cards = [];

    for (let i = 0; i < count; i++) {
      const suit = suits[Math.floor(Math.random() * suits.length)];
      const value = values[Math.floor(Math.random() * values.length)];
      cards.push({ suit, value });
    }

    return cards;
  }

  calculateScore(cards) {
    let score = 0;
    let aces = 0;

    cards.forEach((card) => {
      if (card.value === 'A') {
        aces++;
        score += 11;
      } else if (['J', 'Q', 'K'].includes(card.value)) {
        score += 10;
      } else {
        score += parseInt(card.value);
      }
    });

    // Обработка тузов
    while (score > 21 && aces > 0) {
      score -= 10;
      aces--;
    }

    return score;
  }

  updateBlackjackDisplay() {
    const playerCards = document.getElementById('player-cards');
    const dealerCards = document.getElementById('dealer-cards');
    const playerScore = document.getElementById('player-score');
    const dealerScore = document.getElementById('dealer-score');

    if (playerCards) {
      playerCards.innerHTML = '';
      this.gameStates.blackjack.playerCards.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.className = 'card dealt';

        // Если карты не перевернуты, показываем рубашку
        if (!this.gameStates.blackjack.cardsFlipped) {
          cardElement.classList.add('back');
          cardElement.textContent = ''; // Пустой текст для перевернутой карты
        } else {
          cardElement.textContent = `${card.value}${card.suit}`;

          // Добавляем цвет карты
          if (card.suit === '♥' || card.suit === '♦') {
            cardElement.classList.add('red');
          } else {
            cardElement.classList.add('black');
          }
        }

        playerCards.appendChild(cardElement);
      });
    }

    if (dealerCards) {
      dealerCards.innerHTML = '';
      this.gameStates.blackjack.dealerCards.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.className = 'card dealt';

        // Если карты не перевернуты, показываем рубашку
        if (!this.gameStates.blackjack.cardsFlipped) {
          cardElement.classList.add('back');
          cardElement.textContent = ''; // Пустой текст для перевернутой карты
        } else {
          cardElement.textContent = `${card.value}${card.suit}`;

          // Добавляем цвет карты
          if (card.suit === '♥' || card.suit === '♦') {
            cardElement.classList.add('red');
          } else {
            cardElement.classList.add('black');
          }
        }

        dealerCards.appendChild(cardElement);
      });
    }

    if (playerScore) {
      // Показываем счет только если карты перевернуты
      playerScore.textContent = this.gameStates.blackjack.cardsFlipped ? this.gameStates.blackjack.playerScore : '?';
    }

    if (dealerScore) {
      // Показываем счет только если карты перевернуты
      dealerScore.textContent = this.gameStates.blackjack.cardsFlipped ? this.gameStates.blackjack.dealerScore : '?';
    }
  }

  flipCards() {
    if (!this.gameStates.blackjack.gameStarted) return;

    // Переворачиваем карты
    this.gameStates.blackjack.cardsFlipped = true;

    // Обновляем отображение
    this.updateBlackjackDisplay();
    this.updateBlackjackButtons();
  }

  hitBlackjack() {
    if (!this.gameStates.blackjack.gameStarted || !this.gameStates.blackjack.cardsFlipped) return;

    this.gameStates.blackjack.playerCards.push(this.getRandomCards(1)[0]);
    this.gameStates.blackjack.playerScore = this.calculateScore(this.gameStates.blackjack.playerCards);

    this.updateBlackjackDisplay();

    if (this.gameStates.blackjack.playerScore > 21) {
      this.endBlackjackGame('Игрок перебрал!');
    }
  }

  standBlackjack() {
    if (!this.gameStates.blackjack.gameStarted || !this.gameStates.blackjack.cardsFlipped) return;

    // Дилер берет карты
    while (this.gameStates.blackjack.dealerScore < 17) {
      this.gameStates.blackjack.dealerCards.push(this.getRandomCards(1)[0]);
      this.gameStates.blackjack.dealerScore = this.calculateScore(this.gameStates.blackjack.dealerCards);
    }

    // Показываем все карты дилера
    this.showAllDealerCards();
    this.updateBlackjackDisplay();
    this.endBlackjackGame();
  }

  showAllDealerCards() {
    // Убираем класс 'back' с первой карты дилера
    const dealerCards = document.getElementById('dealer-cards');
    if (dealerCards) {
      const firstCard = dealerCards.querySelector('.card.back');
      if (firstCard) {
        firstCard.classList.remove('back');
        // Показываем значение первой карты
        const firstDealerCard = this.gameStates.blackjack.dealerCards[0];
        firstCard.textContent = `${firstDealerCard.value}${firstDealerCard.suit}`;

        // Добавляем цвет карты
        if (firstDealerCard.suit === '♥' || firstDealerCard.suit === '♦') {
          firstCard.classList.add('red');
        } else {
          firstCard.classList.add('black');
        }
      }
    }
  }

  doubleBlackjack() {
    if (!this.gameStates.blackjack.gameStarted || !this.gameStates.blackjack.cardsFlipped) return;

    // Проверяем, что у игрока только 2 карты (можно даблить только после раздачи)
    if (this.gameStates.blackjack.playerCards.length !== 2) {
      this.showBlackjackResult('Дабл можно использовать только после раздачи!', 'error');
      return;
    }

    // Проверяем баланс
    if (this.gameStates.blackjack.balance < this.gameStates.blackjack.bet) {
      this.showBlackjackResult('Недостаточно средств для удвоения ставки!', 'error');
      return;
    }

    // Удваиваем ставку
    this.gameStates.blackjack.bet *= 2;

    // Берем только одну карту
    this.gameStates.blackjack.playerCards.push(this.getRandomCards(1)[0]);
    this.gameStates.blackjack.playerScore = this.calculateScore(this.gameStates.blackjack.playerCards);

    this.updateBlackjackDisplay();

    // Проверяем результат
    if (this.gameStates.blackjack.playerScore > 21) {
      this.endBlackjackGame('Перебор после дабла!');
    } else {
      // Автоматически останавливаемся после дабла
      this.standBlackjack();
    }
  }

  endBlackjackGame(message = null) {
    this.gameStates.blackjack.gameStarted = false;

    // Показываем все карты дилера перед окончанием игры
    this.showAllDealerCards();

    const result = document.getElementById('blackjack-result');
    if (!result) return;

    if (message) {
      this.showBlackjackResult(message, 'loss');

      // Обновляем баланс для случая с сообщением
      this.gameStates.blackjack.balance -= this.gameStates.blackjack.bet;
      this.updateBlackjackBalance();

      // Добавляем в историю
      this.addToBlackjackHistory(
        false,
        -this.gameStates.blackjack.bet,
        this.gameStates.blackjack.playerScore,
        this.gameStates.blackjack.dealerScore
      );
    } else {
      const playerScore = this.gameStates.blackjack.playerScore;
      const dealerScore = this.gameStates.blackjack.dealerScore;
      let won = false;
      let amount = 0;

      if (playerScore > 21) {
        this.showBlackjackResult(`❌ Перебор! Вы проиграли $${this.gameStates.blackjack.bet}`, 'loss');
        amount = -this.gameStates.blackjack.bet;
      } else if (dealerScore > 21) {
        this.showBlackjackResult(`🎉 Дилер перебрал! Вы выиграли $${this.gameStates.blackjack.bet}`, 'win');
        amount = this.gameStates.blackjack.bet;
        won = true;
      } else if (playerScore > dealerScore) {
        this.showBlackjackResult(`🎉 Выигрыш! Вы выиграли $${this.gameStates.blackjack.bet}`, 'win');
        amount = this.gameStates.blackjack.bet;
        won = true;
      } else if (dealerScore > playerScore) {
        this.showBlackjackResult(`❌ Проигрыш! Вы проиграли $${this.gameStates.blackjack.bet}`, 'loss');
        amount = -this.gameStates.blackjack.bet;
      } else {
        this.showBlackjackResult(`🤝 Ничья! Ставка возвращена`, 'tie');
        amount = 0;
      }

      // Обновляем баланс
      this.gameStates.blackjack.balance += amount;
      this.updateBlackjackBalance();

      // Добавляем в историю
      this.addToBlackjackHistory(won, amount, playerScore, dealerScore);
    }

    this.updateBlackjackButtons();
  }

  showBlackjackResult(message, type = 'info') {
    const result = document.getElementById('blackjack-result');
    if (!result) return;

    result.textContent = message;
    result.className = `blackjack-result ${type}`;

    // Добавляем анимацию
    if (type === 'win') {
      result.style.animation = 'winPulse 1s ease-in-out';
    } else if (type === 'loss') {
      result.style.animation = 'lossShake 0.5s ease-in-out';
    } else if (type === 'tie') {
      result.style.animation = 'winPulse 1s ease-in-out';
    }

    // Сразу запускаем новую игру
    setTimeout(() => {
      this.resetBlackjack();
    }, 2000);
  }

  clearBlackjackResult() {
    const result = document.getElementById('blackjack-result');
    if (result) {
      result.textContent = '';
      result.className = 'blackjack-result';
      result.style.animation = '';
    }
  }

  updateBlackjackButtons() {
    const flipBtn = document.getElementById('flip-btn');
    const hitBtn = document.getElementById('hit-btn');
    const standBtn = document.getElementById('stand-btn');
    const doubleBtn = document.getElementById('double-btn');

    if (flipBtn) {
      // Кнопка "Перевернуть" активна только если игра началась и карты не перевернуты
      flipBtn.disabled = !this.gameStates.blackjack.gameStarted || this.gameStates.blackjack.cardsFlipped;
    }

    if (hitBtn) {
      // Кнопки игры активны только если карты перевернуты
      hitBtn.disabled = !this.gameStates.blackjack.gameStarted || !this.gameStates.blackjack.cardsFlipped;
    }

    if (standBtn) {
      // Кнопки игры активны только если карты перевернуты
      standBtn.disabled = !this.gameStates.blackjack.gameStarted || !this.gameStates.blackjack.cardsFlipped;
    }

    if (doubleBtn) {
      // Дабл доступен только если игра началась, карты перевернуты, у игрока 2 карты и достаточно баланса
      const canDouble =
        this.gameStates.blackjack.gameStarted &&
        this.gameStates.blackjack.cardsFlipped &&
        this.gameStates.blackjack.playerCards.length === 2 &&
        this.gameStates.blackjack.balance >= this.gameStates.blackjack.bet;
      doubleBtn.disabled = !canDouble;
    }
  }

  addToBlackjackHistory(won, amount, playerScore, dealerScore) {
    console.log('Adding to blackjack history:', { won, amount, playerScore, dealerScore });
    const game = {
      timestamp: new Date().toLocaleString(),
      won: won,
      amount: amount,
      playerScore: playerScore,
      dealerScore: dealerScore,
      bet: this.gameStates.blackjack.bet,
    };

    this.gameStates.blackjack.history.unshift(game);

    // Ограничиваем историю 50 играми
    if (this.gameStates.blackjack.history.length > 50) {
      this.gameStates.blackjack.history = this.gameStates.blackjack.history.slice(0, 50);
    }

    this.saveBlackjackHistory();
    console.log('Blackjack history after add:', this.gameStates.blackjack.history);
  }

  saveBlackjackHistory() {
    localStorage.setItem('blackjack_history', JSON.stringify(this.gameStates.blackjack.history));
  }

  loadBlackjackHistory() {
    const saved = localStorage.getItem('blackjack_history');
    console.log('Loading blackjack history from localStorage:', saved);
    if (saved) {
      try {
        this.gameStates.blackjack.history = JSON.parse(saved);
        console.log('Loaded blackjack history:', this.gameStates.blackjack.history);
      } catch (e) {
        console.error('Error loading blackjack history:', e);
        this.gameStates.blackjack.history = [];
      }
    }
  }

  // Похищение Rolls Royce
  initRollsRoyce() {
    const startBtn = document.getElementById('start-rolls');
    const canvas = document.getElementById('rolls-canvas');

    if (startBtn) {
      startBtn.addEventListener('click', () => {
        this.startRollsRoyce();
      });
    }

    if (canvas) {
      this.gameStates.rollsRoyce.canvas = canvas;
      this.gameStates.rollsRoyce.ctx = canvas.getContext('2d');
    }
  }

  resetRollsRoyce() {
    this.gameStates.rollsRoyce.gameStarted = false;
    this.gameStates.rollsRoyce.score = 0;
    this.gameStates.rollsRoyce.lives = 3;

    this.updateRollsRoyceDisplay();
  }

  startRollsRoyce() {
    this.gameStates.rollsRoyce.gameStarted = true;
    this.gameStates.rollsRoyce.score = 0;
    this.gameStates.rollsRoyce.lives = 3;

    this.updateRollsRoyceDisplay();
    this.drawRollsRoyce();
  }

  updateRollsRoyceDisplay() {
    const scoreElement = document.getElementById('rolls-score');
    const livesElement = document.getElementById('rolls-lives');

    if (scoreElement) {
      scoreElement.textContent = this.gameStates.rollsRoyce.score;
    }

    if (livesElement) {
      livesElement.textContent = this.gameStates.rollsRoyce.lives;
    }
  }

  drawRollsRoyce() {
    if (!this.gameStates.rollsRoyce.gameStarted) return;

    const ctx = this.gameStates.rollsRoyce.ctx;
    const canvas = this.gameStates.rollsRoyce.canvas;

    if (!ctx || !canvas) return;

    // Очистить canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Нарисовать простую игру
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Нарисовать машину
    ctx.fillStyle = '#00ff9c';
    ctx.fillRect(100, 100, 50, 30);

    // Нарисовать охранников
    ctx.fillStyle = '#ff007a';
    ctx.fillRect(200, 200, 30, 30);
    ctx.fillRect(400, 300, 30, 30);

    // Обновить счет
    this.gameStates.rollsRoyce.score += 1;
    this.updateRollsRoyceDisplay();

    // Продолжить анимацию
    if (this.gameStates.rollsRoyce.gameStarted) {
      requestAnimationFrame(() => this.drawRollsRoyce());
    }
  }

  // Побег от Мизулиной
  initMizulina() {
    const startBtn = document.getElementById('start-mizulina');
    const canvas = document.getElementById('mizulina-canvas');

    if (startBtn) {
      startBtn.addEventListener('click', () => {
        this.startMizulina();
      });
    }

    if (canvas) {
      this.gameStates.mizulina.canvas = canvas;
      this.gameStates.mizulina.ctx = canvas.getContext('2d');
    }
  }

  resetMizulina() {
    this.gameStates.mizulina.gameStarted = false;
    this.gameStates.mizulina.score = 0;

    this.updateMizulinaDisplay();
  }

  startMizulina() {
    this.gameStates.mizulina.gameStarted = true;
    this.gameStates.mizulina.score = 0;

    this.updateMizulinaDisplay();
    this.drawMizulina();
  }

  updateMizulinaDisplay() {
    const scoreElement = document.getElementById('mizulina-score');
    const recordElement = document.getElementById('mizulina-record');

    if (scoreElement) {
      scoreElement.textContent = this.gameStates.mizulina.score;
    }

    if (recordElement) {
      recordElement.textContent = this.gameStates.mizulina.record;
    }
  }

  drawMizulina() {
    if (!this.gameStates.mizulina.gameStarted) return;

    const ctx = this.gameStates.mizulina.ctx;
    const canvas = this.gameStates.mizulina.canvas;

    if (!ctx || !canvas) return;

    // Очистить canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Нарисовать простую игру
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Нарисовать Мелстроя
    ctx.fillStyle = '#00ff9c';
    ctx.fillRect(50, 200, 30, 30);

    // Нарисовать Мизулину
    ctx.fillStyle = '#ff007a';
    ctx.fillRect(300, 200, 30, 30);

    // Обновить счет
    this.gameStates.mizulina.score += 1;
    this.updateMizulinaDisplay();

    // Продолжить анимацию
    if (this.gameStates.mizulina.gameStarted) {
      requestAnimationFrame(() => this.drawMizulina());
    }
  }

  // Прятки с военкоматом - СОВРЕМЕННАЯ ВЕРСИЯ
  initHideSeek() {
    const startBtn = document.getElementById('start-hide-seek');
    const grid = document.getElementById('hide-seek-grid');
    const historyBtn = document.getElementById('hide-seek-history-btn');
    const rulesBtn = document.getElementById('hide-seek-rules-btn');
    const betAmount = document.getElementById('hide-seek-bet');
    const betQuickBtns = document.querySelectorAll('.hide-seek-betting .bet-quick');

    if (startBtn) {
      startBtn.addEventListener('click', () => {
        this.startHideSeek();
      });
    }

    if (grid) {
      grid.addEventListener('click', (e) => {
        if (e.target.classList.contains('hide-seek-item')) {
          this.checkHideSeekItem(e.target);
        }
      });
    }

    // Кнопки истории и правил
    if (historyBtn) {
      historyBtn.addEventListener('click', () => {
        this.openHideSeekModal('hide-seek-history-modal');
      });
    }

    if (rulesBtn) {
      rulesBtn.addEventListener('click', () => {
        this.openHideSeekModal('hide-seek-rules-modal');
      });
    }

    // Обработчики ставок
    if (betAmount) {
      betAmount.addEventListener('change', (e) => {
        this.gameStates.hideSeek.bet = parseInt(e.target.value) || 100;
        this.updateHideSeekBetQuickButtons();
      });
    }

    // Быстрые ставки
    betQuickBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const amount = parseInt(btn.dataset.amount);
        this.gameStates.hideSeek.bet = amount;
        betAmount.value = amount;
        this.updateHideSeekBetQuickButtons();
      });
    });

    this.updateHideSeekBetQuickButtons();
    this.updateHideSeekBalance();
    this.loadHideSeekHistory();
  }

  resetHideSeek() {
    this.gameStates.hideSeek.gameStarted = false;
    this.gameStates.hideSeek.attempts = 10;
    this.gameStates.hideSeek.found = 0;
    this.gameStates.hideSeek.mellstroyPosition = null;
    this.gameStates.hideSeek.foundItems = [];
    this.gameStates.hideSeek.gameEnded = false;

    this.updateHideSeekDisplay();
    this.createHideSeekGrid();
    this.hideHideSeekResult();

    // Включить кнопку обратно
    const startBtn = document.getElementById('start-hide-seek');
    if (startBtn) {
      const content = startBtn.querySelector('.hide-seek-btn-content');
      if (content) {
        content.innerHTML = '<i class="fas fa-play"></i><span>НАЧАТЬ ИГРУ</span>';
      }
      startBtn.disabled = false;
    }
  }

  startHideSeek() {
    if (this.gameStates.hideSeek.gameEnded) {
      this.resetHideSeek();
    }

    // Проверка баланса
    if (this.gameStates.hideSeek.bet > this.gameStates.hideSeek.balance) {
      this.showHideSeekResult('Недостаточно средств!', 'loss');
      return;
    }

    // Проверка минимальной ставки
    if (this.gameStates.hideSeek.bet < 10) {
      this.showHideSeekResult('Минимальная ставка: $10', 'loss');
      return;
    }

    // Проверка максимальной ставки
    if (this.gameStates.hideSeek.bet > 1000) {
      this.showHideSeekResult('Максимальная ставка: $1000', 'loss');
      return;
    }

    this.gameStates.hideSeek.gameStarted = true;
    this.gameStates.hideSeek.attempts = 10;
    this.gameStates.hideSeek.found = 0;
    this.gameStates.hideSeek.foundItems = [];
    this.gameStates.hideSeek.gameEnded = false;

    // Снять ставку с баланса
    this.gameStates.hideSeek.balance -= this.gameStates.hideSeek.bet;

    this.updateHideSeekDisplay();
    this.createHideSeekGrid();
    this.hideHideSeekResult();
    this.updateHideSeekBalance();

    // Обновить кнопку
    const startBtn = document.getElementById('start-hide-seek');
    if (startBtn) {
      const content = startBtn.querySelector('.hide-seek-btn-content');
      if (content) {
        content.innerHTML = '<i class="fas fa-search"></i><span>ИЩЕМ МЕЛСТРОЯ...</span>';
      }
      startBtn.disabled = true;
    }
  }

  createHideSeekGrid() {
    const grid = document.getElementById('hide-seek-grid');
    if (!grid) return;

    grid.innerHTML = '';

    // Создать 20 элементов
    for (let i = 0; i < 20; i++) {
      const item = document.createElement('div');
      item.className = 'hide-seek-item';
      item.setAttribute('data-index', i);
      item.textContent = '❓';
      grid.appendChild(item);
    }

    // Случайно выбрать позицию Мелстроя
    this.gameStates.hideSeek.mellstroyPosition = Math.floor(Math.random() * 20);

    // Случайно распределить предметы по остальным позициям
    const itemPositions = [];
    for (let i = 0; i < 20; i++) {
      if (i !== this.gameStates.hideSeek.mellstroyPosition) {
        itemPositions.push(i);
      }
    }

    // Перемешать позиции и добавить предметы
    const shuffledPositions = itemPositions.sort(() => Math.random() - 0.5);
    const itemsToPlace = Math.min(8, shuffledPositions.length); // Максимум 8 предметов

    for (let i = 0; i < itemsToPlace; i++) {
      const randomItem =
        this.gameStates.hideSeek.items[Math.floor(Math.random() * this.gameStates.hideSeek.items.length)];
      const position = shuffledPositions[i];
      const item = grid.children[position];
      item.setAttribute('data-item', JSON.stringify(randomItem));
    }
  }

  checkHideSeekItem(item) {
    if (!this.gameStates.hideSeek.gameStarted) return;
    if (this.gameStates.hideSeek.attempts <= 0) return;
    if (item.classList.contains('flipped')) return;

    const index = parseInt(item.getAttribute('data-index'));
    this.gameStates.hideSeek.attempts--;

    // Перевернуть карточку
    item.classList.add('flipped');

    if (index === this.gameStates.hideSeek.mellstroyPosition) {
      // Найден Мелстрой!
      item.classList.add('mellstroy');
      item.textContent = '🎯';
      this.gameStates.hideSeek.found++;

      // Добавить выигрыш: базовая сумма + ставка x5
      const baseWin = 500;
      const betMultiplier = 5;
      const winAmount = baseWin + this.gameStates.hideSeek.bet * betMultiplier;
      this.gameStates.hideSeek.balance += winAmount;

      this.showHideSeekResult(`🎉 НАЙДЕН МЕЛСТРОЙ! +$${winAmount} (база: $500 + ставка x5)`, 'win');
      this.addHideSeekWinEffects(item);

      // Добавить в историю
      this.addToHideSeekHistory({
        result: 'found',
        bet: this.gameStates.hideSeek.bet,
        winAmount: winAmount,
        attemptsUsed: 10 - this.gameStates.hideSeek.attempts,
        itemsFound: this.gameStates.hideSeek.foundItems.length,
        timestamp: new Date(),
      });

      this.endHideSeek();
    } else {
      // Проверить, есть ли предмет
      const itemData = item.getAttribute('data-item');
      if (itemData) {
        const foundItem = JSON.parse(itemData);
        item.classList.add('item-found');
        item.textContent = foundItem.emoji;

        this.gameStates.hideSeek.foundItems.push(foundItem);
        this.gameStates.hideSeek.balance += foundItem.value;

        this.showHideSeekResult(`🍎 Найден ${foundItem.name}! +$${foundItem.value}`, 'item');
        this.addHideSeekItemEffects(item);
      } else {
        // Пустая карточка
        item.textContent = '❌';
        this.showHideSeekResult('❌ Пусто! Попробуйте ещё раз', 'loss');
      }
    }

    this.updateHideSeekDisplay();
    this.updateHideSeekBalance();

    if (this.gameStates.hideSeek.attempts <= 0 && !this.gameStates.hideSeek.gameEnded) {
      this.endHideSeek();
    }
  }

  endHideSeek() {
    this.gameStates.hideSeek.gameStarted = false;
    this.gameStates.hideSeek.gameEnded = true;

    const result = document.getElementById('hide-seek-result');
    if (result) {
      if (this.gameStates.hideSeek.found > 0) {
        result.textContent = '🎉 ПОБЕДА! Мелстрой найден!';
        result.className = 'hide-seek-result show win';
      } else {
        result.textContent = '😢 МЕЛСТРОЙ УБЕЖАЛ! Попробуйте ещё раз!';
        result.className = 'hide-seek-result show loss';

        // Добавить в историю проигрыш
        this.addToHideSeekHistory({
          result: 'escaped',
          bet: this.gameStates.hideSeek.bet,
          winAmount: 0,
          attemptsUsed: 10,
          itemsFound: this.gameStates.hideSeek.foundItems.length,
          timestamp: new Date(),
        });
      }
    }

    // Восстановить кнопку
    const startBtn = document.getElementById('start-hide-seek');
    if (startBtn) {
      const content = startBtn.querySelector('.hide-seek-btn-content');
      if (content) {
        content.innerHTML = '<i class="fas fa-redo"></i><span>НОВАЯ ИГРА</span>';
      }
      startBtn.disabled = false;
    }

    // Показать все карточки
    setTimeout(() => {
      this.revealAllCards();
    }, 2000);
  }

  revealAllCards() {
    const grid = document.getElementById('hide-seek-grid');
    if (!grid) return;

    for (let i = 0; i < grid.children.length; i++) {
      const item = grid.children[i];
      if (!item.classList.contains('flipped')) {
        item.classList.add('flipped');

        if (i === this.gameStates.hideSeek.mellstroyPosition) {
          item.classList.add('mellstroy');
          item.textContent = '🎯';
        } else {
          const itemData = item.getAttribute('data-item');
          if (itemData) {
            const foundItem = JSON.parse(itemData);
            item.classList.add('item-found');
            item.textContent = foundItem.emoji;
          } else {
            item.textContent = '❌';
          }
        }
      }
    }
  }

  updateHideSeekDisplay() {
    const attemptsElement = document.getElementById('hide-seek-attempts');
    const foundElement = document.getElementById('hide-seek-found');
    const statusElement = document.getElementById('hide-seek-status');

    if (attemptsElement) {
      attemptsElement.textContent = this.gameStates.hideSeek.attempts;
    }

    if (foundElement) {
      foundElement.textContent = this.gameStates.hideSeek.found;
    }

    if (statusElement) {
      if (this.gameStates.hideSeek.gameEnded) {
        statusElement.textContent = this.gameStates.hideSeek.found > 0 ? 'Найден!' : 'Убежал!';
      } else if (this.gameStates.hideSeek.gameStarted) {
        statusElement.textContent = 'Ищем...';
      } else {
        statusElement.textContent = 'Готов к игре';
      }
    }
  }

  updateHideSeekBalance() {
    const balanceElement = document.getElementById('hide-seek-balance');
    if (balanceElement) {
      balanceElement.textContent = `$${this.gameStates.hideSeek.balance.toLocaleString()}`;
    }
  }

  updateHideSeekBetQuickButtons() {
    const betQuickBtns = document.querySelectorAll('.hide-seek-betting .bet-quick');
    betQuickBtns.forEach((btn) => {
      const amount = parseInt(btn.dataset.amount);
      if (amount === this.gameStates.hideSeek.bet) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  showHideSeekResult(message, type) {
    const result = document.getElementById('hide-seek-result');
    if (result) {
      result.textContent = message;
      result.className = `hide-seek-result show ${type}`;

      // Автоматически скрыть через 3 секунды
      setTimeout(() => {
        this.hideHideSeekResult();
      }, 3000);
    }
  }

  hideHideSeekResult() {
    const result = document.getElementById('hide-seek-result');
    if (result) {
      result.classList.remove('show');
    }
  }

  addHideSeekWinEffects(item) {
    // Эффект фейерверка для победы
    this.createHideSeekFireworksEffect(item);
  }

  addHideSeekItemEffects(item) {
    // Простой эффект для найденного предмета
    item.style.animation = 'itemFound 0.8s ease-in-out';
  }

  createHideSeekFireworksEffect(item) {
    const rect = item.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 12; i++) {
      const particle = document.createElement('div');
      particle.style.position = 'fixed';
      particle.style.left = centerX + 'px';
      particle.style.top = centerY + 'px';
      particle.style.width = '6px';
      particle.style.height = '6px';
      particle.style.background = `hsl(${Math.random() * 60 + 30}, 100%, 50%)`;
      particle.style.borderRadius = '50%';
      particle.style.pointerEvents = 'none';
      particle.style.zIndex = '9999';

      const angle = (i / 12) * Math.PI * 2;
      const velocity = 100 + Math.random() * 50;
      const lifetime = 1000 + Math.random() * 500;

      document.body.appendChild(particle);

      let startTime = Date.now();
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = elapsed / lifetime;

        if (progress >= 1) {
          document.body.removeChild(particle);
          return;
        }

        const x = centerX + Math.cos(angle) * velocity * progress;
        const y = centerY + Math.sin(angle) * velocity * progress - 50 * progress * progress;

        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.opacity = 1 - progress;

        requestAnimationFrame(animate);
      };

      requestAnimationFrame(animate);
    }
  }

  addToHideSeekHistory(gameData) {
    this.gameStates.hideSeek.history.unshift(gameData);

    // Ограничить историю 50 играми
    if (this.gameStates.hideSeek.history.length > 50) {
      this.gameStates.hideSeek.history = this.gameStates.hideSeek.history.slice(0, 50);
    }

    this.saveHideSeekHistory();
    this.updateHideSeekHistoryModal();
  }

  saveHideSeekHistory() {
    localStorage.setItem('hide_seek_history', JSON.stringify(this.gameStates.hideSeek.history));
    localStorage.setItem('hide_seek_balance', this.gameStates.hideSeek.balance.toString());
    localStorage.setItem('hide_seek_bet', this.gameStates.hideSeek.bet.toString());
  }

  loadHideSeekHistory() {
    const savedHistory = localStorage.getItem('hide_seek_history');
    const savedBalance = localStorage.getItem('hide_seek_balance');
    const savedBet = localStorage.getItem('hide_seek_bet');

    if (savedHistory) {
      this.gameStates.hideSeek.history = JSON.parse(savedHistory);
    }

    if (savedBalance) {
      this.gameStates.hideSeek.balance = parseInt(savedBalance);
    }

    if (savedBet) {
      this.gameStates.hideSeek.bet = parseInt(savedBet);
      const betInput = document.getElementById('hide-seek-bet');
      if (betInput) {
        betInput.value = this.gameStates.hideSeek.bet;
      }
    }

    this.updateHideSeekHistoryModal();
  }

  openHideSeekModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';

      if (modalId === 'hide-seek-history-modal') {
        this.updateHideSeekHistoryModal();
      }
    }
  }

  updateHideSeekHistoryModal() {
    const historyList = document.getElementById('hide-seek-history-list-full');
    const totalGames = document.getElementById('hide-seek-total-games');
    const totalFound = document.getElementById('hide-seek-total-found');
    const totalEscaped = document.getElementById('hide-seek-total-escaped');
    const totalProfit = document.getElementById('hide-seek-total-profit');

    if (!historyList) return;

    // Статистика
    const foundGames = this.gameStates.hideSeek.history.filter((game) => game.result === 'found').length;
    const escapedGames = this.gameStates.hideSeek.history.filter((game) => game.result === 'escaped').length;
    const profit = this.gameStates.hideSeek.history.reduce((sum, game) => sum + game.winAmount, 0);

    if (totalGames) totalGames.textContent = this.gameStates.hideSeek.history.length;
    if (totalFound) totalFound.textContent = foundGames;
    if (totalEscaped) totalEscaped.textContent = escapedGames;
    if (totalProfit) totalProfit.textContent = `$${profit.toLocaleString()}`;

    // История игр
    historyList.innerHTML = '';
    this.gameStates.hideSeek.history.forEach((game, index) => {
      const gameElement = document.createElement('div');
      gameElement.className = `history-item ${game.result === 'found' ? 'win' : 'loss'}`;

      const resultText = game.result === 'found' ? 'Найден!' : 'Убежал';
      const amountText = game.winAmount > 0 ? `+$${game.winAmount}` : '$0';

      gameElement.innerHTML = `
        <div class="history-time">${game.timestamp.toLocaleString()}</div>
        <div class="history-result">${resultText}</div>
        <div class="history-details">
          <span>Ставка: $${game.bet}, Попыток: ${game.attemptsUsed}, Предметов: ${game.itemsFound}</span>
          <span>${amountText}</span>
        </div>
      `;

      historyList.appendChild(gameElement);
    });
  }

  // Кости
  initDice() {
    const rollBtn = document.getElementById('roll-dice');
    const betAmount = document.getElementById('dice-bet');
    const betTypeInputs = document.querySelectorAll('input[name="dice-bet-type"]');
    const betQuickBtns = document.querySelectorAll('.bet-quick');
    const historyBtn = document.getElementById('dice-history-btn');
    const rulesBtn = document.getElementById('dice-rules-btn');

    if (rollBtn) {
      rollBtn.addEventListener('click', () => {
        this.rollDice();
      });
    }

    if (betAmount) {
      betAmount.addEventListener('change', (e) => {
        this.gameStates.dice.bet = parseInt(e.target.value) || 100;
        this.updateDiceBetQuickButtons();
      });
    }

    betTypeInputs.forEach((input) => {
      input.addEventListener('change', (e) => {
        this.gameStates.dice.betType = e.target.value;
      });
    });

    // Быстрые ставки
    betQuickBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const amount = parseInt(btn.dataset.amount);
        this.gameStates.dice.bet = amount;
        betAmount.value = amount;
        this.updateDiceBetQuickButtons();
      });
    });

    // Кнопки истории и правил
    if (historyBtn) {
      historyBtn.addEventListener('click', () => {
        this.openDiceModal('dice-history-modal');
      });
    }

    if (rulesBtn) {
      rulesBtn.addEventListener('click', () => {
        this.openDiceModal('dice-rules-modal');
      });
    }

    this.updateDiceBetQuickButtons();
    this.updateDiceBalance();
    this.loadDiceHistory();
  }

  resetDice() {
    const dice1 = document.getElementById('dice1');
    const dice2 = document.getElementById('dice2');
    const result = document.getElementById('dice-result');

    if (dice1) {
      dice1.textContent = '🎲';
      dice1.classList.remove('rolling', 'win', 'loss');
    }

    if (dice2) {
      dice2.textContent = '🎲';
      dice2.classList.remove('rolling', 'win', 'loss');
    }

    if (result) {
      result.textContent = '';
      result.className = 'dice-result';
    }

    this.updateDiceBalance();
  }

  rollDice() {
    const dice1 = document.getElementById('dice1');
    const dice2 = document.getElementById('dice2');
    const result = document.getElementById('dice-result');
    const rollBtn = document.getElementById('roll-dice');

    if (!dice1 || !dice2 || !result) return;

    // Проверка баланса
    if (this.gameStates.dice.bet > this.gameStates.dice.balance) {
      this.showDiceResult('Недостаточно средств!', 'loss');
      return;
    }

    // Отключить кнопку во время броска
    if (rollBtn) {
      rollBtn.disabled = true;
      const content = rollBtn.querySelector('.roll-btn-content');
      if (content) {
        content.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>БРОСАЕМ...</span>';
      }
    }

    // Скрыть предыдущий результат
    result.classList.remove('show');

    // Анимация вращения
    dice1.classList.add('rolling');
    dice2.classList.add('rolling');

    setTimeout(() => {
      // Получить случайные значения
      const value1 = Math.floor(Math.random() * 6) + 1;
      const value2 = Math.floor(Math.random() * 6) + 1;
      const sum = value1 + value2;

      // Установить значения
      dice1.textContent = this.getDiceEmoji(value1);
      dice2.textContent = this.getDiceEmoji(value2);

      // Убрать анимацию
      dice1.classList.remove('rolling');
      dice2.classList.remove('rolling');

      // Проверить выигрыш
      let win = false;
      let multiplier = 1;
      let winAmount = 0;

      switch (this.gameStates.dice.betType) {
        case 'sum':
          win = sum === 7; // Выигрыш на сумму 7
          multiplier = 6; // x6 множитель для суммы 7
          break;
        case 'even':
          win = sum % 2 === 0;
          multiplier = 2; // x2 множитель для чётного
          break;
        case 'odd':
          win = sum % 2 === 1;
          multiplier = 2; // x2 множитель для нечётного
          break;
      }

      if (win) {
        winAmount = this.gameStates.dice.bet * multiplier;
        this.gameStates.dice.balance += winAmount;
        this.showDiceResult(`🎉 ВЫИГРЫШ! Сумма: ${sum} (${value1}+${value2}) - +$${winAmount.toFixed(2)}`, 'win');
        this.addDiceWinEffects(dice1, dice2);
      } else {
        this.gameStates.dice.balance -= this.gameStates.dice.bet;
        this.showDiceResult(`❌ Проигрыш! Сумма: ${sum} (${value1}+${value2}) - -$${this.gameStates.dice.bet}`, 'loss');
        this.addDiceLossEffects(dice1, dice2);
      }

      // Добавить в историю
      this.addToDiceHistory({
        value1: value1,
        value2: value2,
        sum: sum,
        betType: this.gameStates.dice.betType,
        bet: this.gameStates.dice.bet,
        win: win ? winAmount : -this.gameStates.dice.bet,
        isWin: win,
        timestamp: new Date(),
      });

      // Восстановить кнопку
      if (rollBtn) {
        rollBtn.disabled = false;
        const content = rollBtn.querySelector('.roll-btn-content');
        if (content) {
          content.innerHTML = '<i class="fas fa-dice"></i><span>БРОСИТЬ КОСТИ</span>';
        }
      }

      this.updateDiceBalance();
    }, 1500);
  }

  getDiceEmoji(value) {
    const diceEmojis = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    return diceEmojis[value - 1];
  }

  showDiceResult(message, type) {
    const result = document.getElementById('dice-result');
    if (!result) return;

    result.textContent = message;
    result.className = `dice-result ${type}`;

    // Добавляем анимацию появления
    setTimeout(() => {
      result.classList.add('show');
    }, 100);
  }

  addDiceWinEffects(dice1, dice2) {
    dice1.classList.add('win');
    dice2.classList.add('win');

    // Создать эффект фейерверка
    this.createDiceFireworksEffect();
  }

  addDiceLossEffects(dice1, dice2) {
    dice1.classList.add('loss');
    dice2.classList.add('loss');
  }

  createDiceFireworksEffect() {
    const container = document.querySelector('.dice-area');
    if (!container) return;

    for (let i = 0; i < 8; i++) {
      setTimeout(() => {
        const particle = document.createElement('div');
        particle.className = 'firework-particle';
        particle.style.cssText = `
          position: absolute;
          width: 8px;
          height: 8px;
          background: linear-gradient(45deg, #ffd700, #ffed4e);
          border-radius: 50%;
          pointer-events: none;
          z-index: 1000;
          left: ${Math.random() * 100}%;
          top: ${Math.random() * 100}%;
        `;

        container.appendChild(particle);

        // Анимация частицы
        particle.animate(
          [
            { transform: 'scale(0)', opacity: 1 },
            { transform: 'scale(3)', opacity: 0 },
          ],
          {
            duration: 1200,
            easing: 'ease-out',
          }
        ).onfinish = () => {
          particle.remove();
        };
      }, i * 150);
    }
  }

  updateDiceBalance() {
    const balanceElement = document.getElementById('dice-balance');
    if (balanceElement) {
      balanceElement.textContent = `$${this.gameStates.dice.balance.toFixed(2)}`;
    }
  }

  updateDiceBetQuickButtons() {
    const betQuickBtns = document.querySelectorAll('.bet-quick');
    const currentBet = this.gameStates.dice.bet;

    betQuickBtns.forEach((btn) => {
      const amount = parseInt(btn.getAttribute('data-amount'));
      btn.classList.toggle('active', amount === currentBet);
    });
  }

  addToDiceHistory(gameData) {
    console.log('Adding to dice history:', gameData);
    this.gameStates.dice.history.unshift(gameData);

    // Ограничить историю до 50 игр
    if (this.gameStates.dice.history.length > 50) {
      this.gameStates.dice.history = this.gameStates.dice.history.slice(0, 50);
    }

    // Сохранить в localStorage
    this.saveDiceHistory();
    console.log('Dice history after add:', this.gameStates.dice.history);
  }

  saveDiceHistory() {
    localStorage.setItem('dice_history', JSON.stringify(this.gameStates.dice.history));
  }

  loadDiceHistory() {
    const saved = localStorage.getItem('dice_history');
    console.log('Loading dice history from localStorage:', saved);
    if (saved) {
      try {
        const history = JSON.parse(saved);
        this.gameStates.dice.history = history.map((item) => ({
          ...item,
          timestamp: new Date(item.timestamp),
        }));
        console.log('Loaded dice history:', this.gameStates.dice.history);
      } catch (e) {
        console.warn('Ошибка загрузки истории костей:', e);
        this.gameStates.dice.history = [];
      }
    }
  }

  openDiceModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';

      if (modalId === 'dice-history-modal') {
        this.updateDiceHistoryModal();
      }
    }
  }

  updateDiceHistoryModal() {
    console.log('Updating dice history modal...');
    console.log('Dice history:', this.gameStates.dice.history);

    const historyList = document.getElementById('dice-history-list-full');
    const totalGames = document.getElementById('dice-total-games');
    const totalWins = document.getElementById('dice-total-wins');
    const totalLosses = document.getElementById('dice-total-losses');
    const totalProfit = document.getElementById('dice-total-profit');

    if (!historyList) {
      console.log('Dice history list element not found!');
      return;
    }

    // Статистика
    const wins = this.gameStates.dice.history.filter((game) => game.isWin).length;
    const losses = this.gameStates.dice.history.filter((game) => !game.isWin && game.win !== 0).length;
    const profit = this.gameStates.dice.history.reduce((sum, game) => sum + game.win, 0);

    if (totalGames) totalGames.textContent = this.gameStates.dice.history.length;
    if (totalWins) totalWins.textContent = wins;
    if (totalLosses) totalLosses.textContent = losses;
    if (totalProfit) totalProfit.textContent = `$${profit.toLocaleString()}`;

    // История игр
    historyList.innerHTML = '';
    this.gameStates.dice.history.forEach((game, index) => {
      const gameElement = document.createElement('div');
      gameElement.className = `history-item ${game.isWin ? 'win' : game.win === 0 ? 'tie' : 'loss'}`;

      const resultText = game.isWin ? 'Выигрыш' : game.win === 0 ? 'Ничья' : 'Проигрыш';
      const amountText = game.win > 0 ? `+$${game.win}` : game.win < 0 ? `-$${Math.abs(game.win)}` : '$0';

      gameElement.innerHTML = `
        <div class="history-time">${game.timestamp.toLocaleString()}</div>
        <div class="history-result">${resultText}</div>
        <div class="history-details">
          <span>${game.value1}+${game.value2}=${game.sum} (${game.betType})</span>
          <span>${amountText}</span>
        </div>
      `;

      historyList.appendChild(gameElement);
    });
  }

  // Кто хочет стать миллионером
  initMillionaire() {
    const startBtn = document.getElementById('start-millionaire');

    if (startBtn) {
      startBtn.addEventListener('click', () => {
        this.startMillionaire();
      });
    }

    // Обработка кликов по ответам
    document.addEventListener('click', (e) => {
      if (e.target.closest('.answer-card')) {
        const answerCard = e.target.closest('.answer-card');
        const answerIndex = parseInt(answerCard.getAttribute('data-answer'));
        this.selectAnswer(answerIndex);
      }
    });

    // Загружаем вопросы
    this.loadMillionaireQuestions();
  }

  loadMillionaireQuestions() {
    this.gameStates.millionaire.questions = [
      {
        question: 'На какой фразе основан этот мем?',
        image: '../assets/main-meme.png',
        answers: ['ам ам ам', 'бабачай', 'бем бем бем', 'быстрее, быстрее'],
        correct: 1,
      },
      {
        question: 'Что Мелстрой говорил перед каждым баном?',
        image: '../assets/main-meme.png',
        answers: ['До свидания!', 'Быстрее, быстрее!', 'Бабачай!', 'Ам ам ам!'],
        correct: 2,
      },
      {
        question: 'Какой Rolls Royce купил Мелстрой?',
        image: '../assets/main-meme.png',
        answers: ['Phantom', 'Ghost', 'Cullinan', 'Wraith'],
        correct: 0,
      },
      {
        question: 'С кем Мелстрой играл в прятки?',
        image: '../assets/main-meme.png',
        answers: ['С полицией', 'С военкоматом', 'С налоговой', 'С банком'],
        correct: 1,
      },
      {
        question: "Что означает фраза 'Помощь людям'?",
        image: '../assets/main-meme.png',
        answers: ['Благотворительность', 'Донаты', 'Помощь подписчикам', 'Все варианты'],
        correct: 3,
      },
      {
        question: 'Какой мем стал визитной карточкой Мелстроя?',
        image: '../assets/main-meme.png',
        answers: ['Бабачай', 'Ам ам ам', 'Быстрее', 'Бем бем'],
        correct: 0,
      },
      {
        question: 'На какой платформе стримил Мелстрой?',
        image: '../assets/main-meme.png',
        answers: ['YouTube', 'Twitch', 'Kick', 'Все платформы'],
        correct: 3,
      },
      {
        question: 'Что Мелстрой делал с Rolls Royce?',
        image: '../assets/main-meme.png',
        answers: ['Продал', 'Похитил', 'Разбил', 'Подарил'],
        correct: 1,
      },
      {
        question: 'Как назывался канал Мелстроя?',
        image: '../assets/main-meme.png',
        answers: ['Mellstroy', 'Мелстрой', 'Mellstroy Live', 'Все варианты'],
        correct: 3,
      },
      {
        question: 'Что Мелстрой говорил про Мизулину?',
        image: '../assets/main-meme.png',
        answers: ['Беги от неё', 'Догони её', 'Обними её', 'Игнорируй её'],
        correct: 0,
      },
    ];
  }

  startMillionaire() {
    this.gameStates.millionaire.gameStarted = true;
    this.gameStates.millionaire.currentQuestion = 0;
    this.gameStates.millionaire.correctAnswers = 0;
    this.gameStates.millionaire.wrongAnswers = 0;
    this.gameStates.millionaire.gameFinished = false;

    this.updateMillionaireUI();
    this.showQuestion();
  }

  resetMillionaire() {
    this.gameStates.millionaire.gameStarted = false;
    this.gameStates.millionaire.currentQuestion = 0;
    this.gameStates.millionaire.correctAnswers = 0;
    this.gameStates.millionaire.wrongAnswers = 0;
    this.gameStates.millionaire.selectedAnswer = null;
    this.gameStates.millionaire.gameFinished = false;

    this.updateMillionaireUI();
    this.hideQuestion();
  }

  showQuestion() {
    const questionData = this.gameStates.millionaire.questions[this.gameStates.millionaire.currentQuestion];
    const questionText = document.getElementById('question-text');
    const questionImage = document.getElementById('question-image');
    const answersGrid = document.getElementById('answers-grid');

    if (questionText) {
      questionText.textContent = questionData.question;
    }

    if (questionImage) {
      const img = questionImage.querySelector('img');
      if (img) {
        img.src = questionData.image;
        img.alt = 'Mellstroy';
      }
    }

    if (answersGrid) {
      answersGrid.innerHTML = '';
      questionData.answers.forEach((answer, index) => {
        const answerCard = document.createElement('div');
        answerCard.className = 'answer-card';
        answerCard.setAttribute('data-answer', index);

        const letter = String.fromCharCode(65 + index); // A, B, C, D
        answerCard.innerHTML = `
          <span class="answer-letter">${letter}</span>
          <span class="answer-text">${answer}</span>
        `;

        answersGrid.appendChild(answerCard);
      });
    }

    this.updateMillionaireUI();
  }

  hideQuestion() {
    const questionText = document.getElementById('question-text');
    const answersGrid = document.getElementById('answers-grid');
    const result = document.getElementById('millionaire-result');

    if (questionText) {
      questionText.textContent = 'Нажмите "Начать викторину" для начала игры!';
    }

    if (answersGrid) {
      answersGrid.innerHTML = '';
    }

    if (result) {
      result.textContent = '';
      result.className = 'millionaire-result';
    }
  }

  selectAnswer(answerIndex) {
    if (!this.gameStates.millionaire.gameStarted || this.gameStates.millionaire.gameFinished) {
      return;
    }

    this.gameStates.millionaire.selectedAnswer = answerIndex;
    const questionData = this.gameStates.millionaire.questions[this.gameStates.millionaire.currentQuestion];
    const answerCards = document.querySelectorAll('.answer-card');

    // Подсветить выбранный ответ
    answerCards.forEach((card, index) => {
      card.classList.remove('selected');
      if (index === answerIndex) {
        card.classList.add('selected');
      }
    });

    // Проверить ответ через 1 секунду
    setTimeout(() => {
      this.checkAnswer(answerIndex, questionData.correct);
    }, 1000);
  }

  checkAnswer(selectedAnswer, correctAnswer) {
    const answerCards = document.querySelectorAll('.answer-card');
    const questionData = this.gameStates.millionaire.questions[this.gameStates.millionaire.currentQuestion];

    // Подсветить правильный и неправильный ответы
    answerCards.forEach((card, index) => {
      card.classList.remove('selected');
      if (index === correctAnswer) {
        card.classList.add('correct');
      } else if (index === selectedAnswer && index !== correctAnswer) {
        card.classList.add('wrong');
      }
    });

    // Обновить счет
    if (selectedAnswer === correctAnswer) {
      this.gameStates.millionaire.correctAnswers++;
    } else {
      this.gameStates.millionaire.wrongAnswers++;
    }

    this.updateMillionaireUI();

    // Перейти к следующему вопросу через 2 секунды
    setTimeout(() => {
      this.nextQuestion();
    }, 2000);
  }

  nextQuestion() {
    this.gameStates.millionaire.currentQuestion++;

    if (this.gameStates.millionaire.currentQuestion >= this.gameStates.millionaire.questions.length) {
      this.finishMillionaire();
    } else {
      this.showQuestion();
    }
  }

  finishMillionaire() {
    this.gameStates.millionaire.gameFinished = true;
    const result = document.getElementById('millionaire-result');
    const totalQuestions = this.gameStates.millionaire.questions.length;
    const correctAnswers = this.gameStates.millionaire.correctAnswers;
    const percentage = Math.round((correctAnswers / totalQuestions) * 100);

    if (result) {
      if (percentage >= 70) {
        result.textContent = `✅ Ты — ${percentage}% фанат Мелстроя! Отличный результат!`;
        result.className = 'millionaire-result success';
      } else {
        result.textContent = `❌ Ты не шаришь 😅 (${percentage}% правильных ответов)`;
        result.className = 'millionaire-result failure';
      }
    }

    // Скрыть ответы
    const answersGrid = document.getElementById('answers-grid');
    if (answersGrid) {
      answersGrid.innerHTML = '';
    }
  }

  updateMillionaireUI() {
    const currentQuestionEl = document.getElementById('current-question');
    const totalQuestionsEl = document.getElementById('total-questions');
    const correctAnswersEl = document.getElementById('correct-answers');
    const wrongAnswersEl = document.getElementById('wrong-answers');

    if (currentQuestionEl) {
      currentQuestionEl.textContent = this.gameStates.millionaire.currentQuestion + 1;
    }

    if (totalQuestionsEl) {
      totalQuestionsEl.textContent = this.gameStates.millionaire.questions.length;
    }

    if (correctAnswersEl) {
      correctAnswersEl.textContent = this.gameStates.millionaire.correctAnswers;
    }

    if (wrongAnswersEl) {
      wrongAnswersEl.textContent = this.gameStates.millionaire.wrongAnswers;
    }
  }

  // ===== ДОПОЛНИТЕЛЬНЫЕ МЕТОДЫ ДЛЯ РУЛЕТКИ =====

  updateBetQuickButtons() {
    const betQuickBtns = document.querySelectorAll('.bet-quick');
    const currentBet = this.gameStates.roulette.bet;

    betQuickBtns.forEach((btn) => {
      const amount = parseInt(btn.getAttribute('data-amount'));
      btn.classList.toggle('active', amount === currentBet);
    });
  }

  updateBalance() {
    const balanceElement = document.getElementById('player-balance');
    if (balanceElement) {
      balanceElement.textContent = `$${this.gameStates.roulette.balance.toFixed(2)}`;
    }
  }

  updateBlackjackBalance() {
    const balanceElement = document.getElementById('blackjack-balance');
    if (balanceElement) {
      const balanceAmount = balanceElement.querySelector('.balance-amount');
      if (balanceAmount) {
        balanceAmount.textContent = `$${this.gameStates.blackjack.balance.toFixed(2)}`;
      }
    }
  }

  showRouletteResult(message, type) {
    const result = document.getElementById('roulette-result');
    const welcomeBlock = document.getElementById('roulette-welcome');

    // Скрываем приветственный блок после первой игры
    if (welcomeBlock) {
      welcomeBlock.style.display = 'none';
    }

    if (result) {
      result.textContent = message;
      result.className = `roulette-result ${type}`;

      // Добавляем анимацию появления
      setTimeout(() => {
        result.classList.add('show');
      }, 100);
    }
  }

  addWinEffects(reels) {
    reels.forEach((reel, index) => {
      setTimeout(() => {
        reel.classList.add('win');
      }, index * 200);
    });

    // Создать эффект фейерверка
    this.createFireworksEffect();
  }

  addLossEffects(reels) {
    reels.forEach((reel, index) => {
      setTimeout(() => {
        reel.classList.add('loss');
      }, index * 100);
    });
  }

  createFireworksEffect() {
    const container = document.querySelector('.reels-container');
    if (!container) return;

    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        const particle = document.createElement('div');
        particle.className = 'firework-particle';
        particle.style.cssText = `
          position: absolute;
          width: 6px;
          height: 6px;
          background: linear-gradient(45deg, #ffd700, #ffed4e);
          border-radius: 50%;
          pointer-events: none;
          z-index: 1000;
          left: ${Math.random() * 100}%;
          top: ${Math.random() * 100}%;
        `;

        container.appendChild(particle);

        // Анимация частицы
        particle.animate(
          [
            { transform: 'scale(0)', opacity: 1 },
            { transform: 'scale(2)', opacity: 0 },
          ],
          {
            duration: 1000,
            easing: 'ease-out',
          }
        ).onfinish = () => {
          particle.remove();
        };
      }, i * 200);
    }
  }

  addToRouletteHistory(gameData) {
    console.log('Adding to roulette history:', gameData);
    this.gameStates.roulette.history.unshift(gameData);

    // Ограничить историю до 50 игр
    if (this.gameStates.roulette.history.length > 50) {
      this.gameStates.roulette.history = this.gameStates.roulette.history.slice(0, 50);
    }

    // Сохранить в localStorage
    this.saveRouletteHistory();
    console.log('Roulette history after add:', this.gameStates.roulette.history);
  }

  loadRouletteHistory() {
    const saved = localStorage.getItem('roulette_history');
    console.log('Loading roulette history from localStorage:', saved);
    if (saved) {
      try {
        const history = JSON.parse(saved);
        this.gameStates.roulette.history = history.map((item) => ({
          ...item,
          timestamp: new Date(item.timestamp),
        }));
        console.log('Loaded roulette history:', this.gameStates.roulette.history);
      } catch (e) {
        console.warn('Ошибка загрузки истории рулетки:', e);
        this.gameStates.roulette.history = [];
      }
    }
  }

  saveRouletteHistory() {
    localStorage.setItem('roulette_history', JSON.stringify(this.gameStates.roulette.history));
  }

  openRouletteModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';

      if (modalId === 'history-modal') {
        this.updateRouletteHistoryModal();
      } else if (modalId === 'combinations-modal') {
        // Модальное окно комбинаций не требует обновления
        // так как данные статичны
      }
    }
  }

  openBlackjackModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';

      if (modalId === 'blackjack-history-modal') {
        this.updateBlackjackHistoryModal();
      }
    }
  }

  updateRouletteHistoryModal() {
    console.log('Updating roulette history modal...');
    console.log('Roulette history:', this.gameStates.roulette.history);

    const historyList = document.getElementById('history-list-full');
    const totalGames = document.getElementById('total-games');
    const totalWins = document.getElementById('total-wins');
    const totalLosses = document.getElementById('total-losses');
    const totalProfit = document.getElementById('total-profit');

    if (!historyList) {
      console.log('History list element not found!');
      return;
    }

    // Статистика
    const wins = this.gameStates.roulette.history.filter((game) => game.isWin).length;
    const losses = this.gameStates.roulette.history.filter((game) => !game.isWin).length;
    const profit = this.gameStates.roulette.history.reduce((sum, game) => sum + game.win, 0);

    if (totalGames) totalGames.textContent = this.gameStates.roulette.history.length;
    if (totalWins) totalWins.textContent = wins;
    if (totalLosses) totalLosses.textContent = losses;
    if (totalProfit) totalProfit.textContent = `$${profit.toLocaleString()}`;

    // История игр
    historyList.innerHTML = '';
    this.gameStates.roulette.history.forEach((game, index) => {
      const gameElement = document.createElement('div');
      gameElement.className = `history-item ${game.isWin ? 'win' : 'loss'}`;

      const resultText = game.isWin ? 'Выигрыш' : 'Проигрыш';
      const amountText = game.win > 0 ? `+$${game.win}` : game.win < 0 ? `-$${Math.abs(game.win)}` : '$0';

      gameElement.innerHTML = `
        <div class="history-time">${game.timestamp.toLocaleString()}</div>
        <div class="history-result">${resultText}</div>
        <div class="history-details">
          <span>Ставка: $${game.bet}</span>
          <span>${amountText}</span>
        </div>
      `;

      historyList.appendChild(gameElement);
    });
  }

  updateBlackjackHistoryModal() {
    console.log('Updating blackjack history modal...');
    console.log('Blackjack history:', this.gameStates.blackjack.history);

    const historyList = document.getElementById('blackjack-history-list-full');
    const totalGames = document.getElementById('blackjack-total-games');
    const totalWins = document.getElementById('blackjack-total-wins');
    const totalLosses = document.getElementById('blackjack-total-losses');
    const totalProfit = document.getElementById('blackjack-total-profit');

    if (!historyList) {
      console.log('Blackjack history list element not found!');
      return;
    }

    // Статистика
    const wins = this.gameStates.blackjack.history.filter((game) => game.won).length;
    const losses = this.gameStates.blackjack.history.filter((game) => !game.won && game.amount !== 0).length;
    const profit = this.gameStates.blackjack.history.reduce((sum, game) => sum + game.amount, 0);

    console.log('Blackjack stats:', { wins, losses, profit, totalGames: this.gameStates.blackjack.history.length });

    if (totalGames) totalGames.textContent = this.gameStates.blackjack.history.length;
    if (totalWins) totalWins.textContent = wins;
    if (totalLosses) totalLosses.textContent = losses;
    if (totalProfit) totalProfit.textContent = `$${profit.toLocaleString()}`;

    // История игр
    historyList.innerHTML = '';
    console.log('Rendering blackjack history items:', this.gameStates.blackjack.history.length);
    this.gameStates.blackjack.history.forEach((game, index) => {
      console.log('Rendering game:', game);
      const gameElement = document.createElement('div');
      gameElement.className = `history-item ${game.won ? 'win' : game.amount === 0 ? 'tie' : 'loss'}`;

      const resultText = game.won ? 'Выигрыш' : game.amount === 0 ? 'Ничья' : 'Проигрыш';
      const amountText = game.amount > 0 ? `+$${game.amount}` : game.amount < 0 ? `-$${Math.abs(game.amount)}` : '$0';

      gameElement.innerHTML = `
        <div class="history-time">${game.timestamp}</div>
        <div class="history-result">${resultText} ${amountText}</div>
        <div class="history-details">Игрок: ${game.playerScore} | Дилер: ${game.dealerScore}</div>
      `;

      historyList.appendChild(gameElement);
    });
  }

  updateHistoryModal() {
    const totalGames = document.getElementById('total-games');
    const totalWins = document.getElementById('total-wins');
    const totalLosses = document.getElementById('total-losses');
    const totalProfit = document.getElementById('total-profit');
    const historyListFull = document.getElementById('history-list-full');

    if (!totalGames || !totalWins || !totalLosses || !totalProfit || !historyListFull) return;

    const history = this.gameStates.roulette.history;
    const wins = history.filter((game) => game.isWin).length;
    const losses = history.filter((game) => !game.isWin).length;
    const profit = history.reduce((sum, game) => sum + (game.isWin ? game.win : -game.bet), 0);

    totalGames.textContent = history.length;
    totalWins.textContent = wins;
    totalLosses.textContent = losses;
    totalProfit.textContent = `$${profit.toFixed(2)}`;

    // Обновить полную историю
    historyListFull.innerHTML = '';
    history.forEach((game) => {
      const item = document.createElement('div');
      item.className = `history-item ${game.isWin ? 'win' : 'loss'}`;
      item.innerHTML = `
        <span>${game.combination}</span>
        <span>${game.isWin ? `+$${game.win.toFixed(2)}` : `-$${game.bet}`}</span>
        <span>${game.timestamp.toLocaleTimeString()}</span>
      `;
      historyListFull.appendChild(item);
    });
  }

  // Валидация ставок
  validateBet(gameType, betAmount) {
    const gameState = this.gameStates[gameType];
    if (!gameState) {
      this.showNotification('Игра не найдена', 'error');
      return false;
    }

    if (!betAmount || betAmount <= 0) {
      this.showNotification('Ставка должна быть больше 0', 'error');
      return false;
    }

    if (betAmount > gameState.balance) {
      this.showNotification('Недостаточно средств на балансе', 'error');
      return false;
    }

    // Проверка лимитов ставок для разных игр
    const limits = {
      roulette: { min: 10, max: 1000 },
      blackjack: { min: 10, max: 500 },
      dice: { min: 10, max: 1000 },
      hideSeek: { min: 10, max: 1000 },
    };

    if (limits[gameType]) {
      if (betAmount < limits[gameType].min) {
        this.showNotification(`Минимальная ставка: ${limits[gameType].min}`, 'error');
        return false;
      }
      if (betAmount > limits[gameType].max) {
        this.showNotification(`Максимальная ставка: ${limits[gameType].max}`, 'error');
        return false;
      }
    }

    return true;
  }
}

// Инициализация страницы игр
document.addEventListener('DOMContentLoaded', () => {
  console.log('🎮 DOM loaded, initializing GamesPage...');

  // Проверяем, что мы на странице игр
  if (document.querySelector('.games-main') || document.querySelector('.game-card')) {
    console.log('🎮 Games page detected, creating GamesPage instance');
    window.gamesPage = new GamesPage();
  } else {
    console.log('🎮 Not on games page, skipping GamesPage initialization');
  }
});

// Глобальная функция для тестирования открытия игр
window.testOpenGame = function (gameType) {
  console.log('🎮 Testing open game:', gameType);
  if (window.gamesPage) {
    window.gamesPage.openGame(gameType);
  } else {
    console.error('🎮 GamesPage not initialized!');
  }
};

// Глобальная функция для закрытия модальных окон рулетки
window.closeRouletteModal = function (modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
  }
};

// Глобальная функция для очистки истории рулетки
window.clearRouletteHistory = function () {
  if (window.gamesPage) {
    window.gamesPage.gameStates.roulette.history = [];
    localStorage.removeItem('roulette_history');
    window.gamesPage.updateHistoryModal();
    console.log('История рулетки очищена');
  }
};

// Глобальная функция для очистки истории блэкджека
window.clearBlackjackHistory = function () {
  if (window.gamesPage) {
    window.gamesPage.gameStates.blackjack.history = [];
    localStorage.removeItem('blackjack_history');
    window.gamesPage.updateBlackjackHistoryModal();
    console.log('История блэкджека очищена');
  }
};

// Глобальная функция для очистки истории костей
window.clearDiceHistory = function () {
  if (window.gamesPage) {
    window.gamesPage.gameStates.dice.history = [];
    localStorage.removeItem('dice_history');
    window.gamesPage.updateDiceHistoryModal();
    console.log('История костей очищена');
  }
};

// Глобальная функция для очистки истории пряток с военкоматом
window.clearHideSeekHistory = function () {
  if (window.gamesPage) {
    window.gamesPage.gameStates.hideSeek.history = [];
    localStorage.removeItem('hide_seek_history');
    window.gamesPage.updateHideSeekHistoryModal();
    console.log('История пряток очищена');
  }
};

// Экспорт для модулей
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GamesPage;
}
