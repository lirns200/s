# БелкаVPN Backend

Python FastAPI backend с SQLite базой данных.

## Установка

```bash
cd backend
pip install -r requirements.txt
```

## Запуск

```bash
python main.py
```

Сервер запустится на http://localhost:8000

## API Endpoints

### Users
- `POST /api/users` - Создать пользователя
- `GET /api/users/{telegram_id}` - Получить пользователя

### Taps
- `GET /api/taps/{telegram_id}` - Получить сессию тапов
- `POST /api/taps/{telegram_id}` - Обновить тапы
- `POST /api/taps/{telegram_id}/claim` - Забрать награду

### Subscriptions
- `GET /api/subscriptions/{telegram_id}` - Получить подписку
- `POST /api/subscriptions/{telegram_id}` - Купить подписку
- `DELETE /api/subscriptions/{telegram_id}` - Удалить подписку

### Balance
- `POST /api/balance/{telegram_id}/topup` - Пополнить баланс

### Referrals
- `GET /api/referrals/{telegram_id}` - Получить рефералов

### Transactions
- `GET /api/transactions/{telegram_id}` - История транзакций

## База данных

SQLite база данных `belka_vpn.db` создается автоматически.

### Таблицы:
- `users` - Пользователи
- `subscriptions` - Подписки
- `tap_sessions` - Сессии тапов
- `referrals` - Рефералы
- `transactions` - Транзакции
