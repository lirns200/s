# Настройка БелкаVPN

## 1. Создать Telegram бота

1. Открой [@BotFather](https://t.me/BotFather) в Telegram
2. Отправь `/newbot`
3. Введи имя бота: `БелкаVPN`
4. Введи username: `belka_vpn_bot` (или другой доступный)
5. Скопируй токен бота

## 2. Настроить Web App

1. Отправь `/mybots` в BotFather
2. Выбери своего бота
3. Нажми `Bot Settings` → `Menu Button`
4. Выбери `Edit menu button URL`
5. Введи URL твоего приложения (например: `https://your-app.com`)

## 3. Настроить backend

1. Открой `backend/.env`
2. Вставь токен бота:
```
BOT_TOKEN=твой_токен_от_botfather
WEBAPP_URL=https://your-app.com
```

## 4. Запустить

### Backend:
```bash
cd backend
pip install -r requirements.txt

# Запустить API
python main.py

# В другом терминале запустить бота
python bot.py
```

### Frontend:
```bash
npm run dev
```

## 5. Тестирование

1. Открой своего бота в Telegram
2. Отправь `/start`
3. Нажми кнопку "🐿️ Открыть БелкаVPN"
4. Приложение откроется в Telegram

## Для разработки (без Telegram)

В `src/lib/api.ts` используется fallback:
```typescript
return localStorage.getItem('dev_telegram_id') || '123456789';
```

В консоли браузера:
```javascript
localStorage.setItem('dev_telegram_id', '123456789');
```

## База данных

SQLite база создается автоматически в `backend/belka_vpn.db`

Все данные сохраняются:
- ✅ Пользователи
- ✅ Тапы и streak
- ✅ Подписки
- ✅ Баланс
- ✅ Транзакции
- ✅ Рефералы (с mock данными для демо)
