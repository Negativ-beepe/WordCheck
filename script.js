document.addEventListener('DOMContentLoaded', () => {
    // ЖЕСТКАЯ ПРИВЯЗКА: Находим все элементы здесь, чтобы гарантировать их существование
    const textArea = document.getElementById('text-area');
    const customCursor = document.getElementById('custom-cursor'); 
    const wordCountDisplay = document.getElementById('word-count'); 
    const body = document.body;
    
    // КРИТИЧЕСКАЯ ПРОВЕРКА
    if (!textArea || !customCursor || !wordCountDisplay) {
        console.error("Критическая ошибка: не удалось найти все необходимые элементы DOM.");
        return; 
    }

    let isSoundReady = false; 
    let typingTimer; 

    // --- 0. Инициализация ---
    customCursor.style.height = '1.3em';
    body.style.setProperty('--accent-color', '#FF4136'); 
    
    // --- 1. Сохранение текста и прокрутка ---
    const savedText = localStorage.getItem('myWordCounterText');
    if (savedText) {
        textArea.value = savedText;
        scrollTextToBottom();
    }
    updateCounts(); // Первоначальный запуск счетчика

    // КЛЮЧЕВОЙ ОБРАБОТЧИК: Вызывает все обновления
    textArea.addEventListener('input', () => {
        localStorage.setItem('myWordCounterText', textArea.value);
        updateCounts(); 
        updateCursorPosition();
        scrollTextToBottom(); 
    });
    
    // Хелпер для прокрутки в самый низ
    function scrollTextToBottom() {
        textArea.scrollTop = textArea.scrollHeight;
    }
    
    // ФИКС РАБОТЫ СЧЕТЧИКА: Простая и надежная функция
    function updateCounts() {
        const text = textArea.value;
        const words = text.trim().split(/\s+/).filter(word => word.length > 0);
        const wordCount = words.length;
        wordCountDisplay.textContent = wordCount; 
    }
    
    // --- 2. Звук печати (WAV) ---
    document.addEventListener('click', activateSound, { once: true });
    document.addEventListener('keydown', activateSound, { once: true });

    function activateSound() {
        isSoundReady = true;
        textArea.removeEventListener('keydown', handleKeyPress);
        textArea.addEventListener('keydown', handleKeyPress);
    }

    function handleKeyPress(e) {
        if (!isSoundReady) return; 

        customCursor.classList.add('is-typing');
        
        clearTimeout(typingTimer);
        typingTimer = setTimeout(() => {
            customCursor.classList.remove('is-typing');
        }, 300); 

        const key = e.key.toLowerCase();
        
        if (key === ' ') {
            const spaceSound = new Audio('space.wav'); 
            spaceSound.currentTime = 0;
            spaceSound.play().catch(error => {});
            return; 
        } 
        
        if (key.length > 1) {
            return; 
        }
        
        const fileName = `${key}.wav`;
        const keySound = new Audio(fileName);
        keySound.currentTime = 0; 
        keySound.play().catch(error => {});
    }
    
    // --- 3. Плавная Каретка ---
    
    function updateCursorPosition() {
        if (document.activeElement !== textArea) {
            customCursor.style.opacity = '0'; 
            return;
        }

        const cursorData = getCursorXY(textArea, textArea.selectionStart);
        
        if (cursorData) {
            customCursor.style.transform = `translate(${cursorData.x}px, ${cursorData.y}px)`;
            customCursor.style.opacity = '1';
        } else {
            customCursor.style.opacity = '0';
        }
    }

    textArea.addEventListener('input', updateCursorPosition);
    textArea.addEventListener('focus', updateCursorPosition);
    textArea.addEventListener('blur', () => {
        customCursor.style.opacity = '0';
        clearTimeout(typingTimer);
        customCursor.classList.remove('is-typing'); 
    });
    textArea.addEventListener('keyup', updateCursorPosition);
    textArea.addEventListener('mouseup', updateCursorPosition);
    textArea.addEventListener('scroll', updateCursorPosition);
    
    // ХЕЛПЕР-ФУНКЦИЯ: Точные координаты каретки (Рабочий код)
    function getCursorXY(input, selectionPoint) {
        const { offsetLeft: inputX, offsetTop: inputY } = input;
        
        const div = document.createElement('div');
        const copyStyle = getComputedStyle(input);
        
        const styleProps = [
            'font-size', 'font-family', 'font-weight', 'line-height',
            'width', 'height', 'padding-top', 'padding-right', 
            'padding-bottom', 'padding-left', 'text-align', 
            'box-sizing', 'white-space', 'word-break'
        ];
        
        for (const prop of styleProps) {
            div.style[prop] = copyStyle[prop];
        }
        
        div.style.position = 'absolute';
        div.style.left = inputX + 'px';
        div.style.top = inputY + 'px';
        div.style.overflow = 'auto'; 
        div.style.visibility = 'hidden'; 
        
        const span = document.createElement('span');
        span.textContent = input.value.substring(0, selectionPoint);
        div.appendChild(span);

        const span2 = document.createElement('span');
        span2.textContent = '|'; 
        span2.style.visibility = 'hidden';
        div.appendChild(span2);

        document.body.appendChild(div);

        div.scrollTop = input.scrollTop;
        div.scrollLeft = input.scrollLeft;

        const { offsetLeft: span2X, offsetTop: span2Y } = span2;
        document.body.removeChild(div);
        
        const correctionY = 26; 
        const correctionX = 183; 

        return {
            x: inputX + span2X - input.scrollLeft - correctionX, 
            y: inputY + span2Y - input.scrollTop - correctionY
        };
    }
    
    updateCursorPosition();
});

