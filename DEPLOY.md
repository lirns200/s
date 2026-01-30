# Деплой БелкаVPN на VPS

## Требования
- Ubuntu 20.04 или новее
- Минимум 1GB RAM
- Доступ root
- Домен (опционально, но рекомендуется)

## Быстрая установка

### 1. Подключитесь к VPS
```bash
ssh root@your-server-ip
```

### 2. Скопируйте проект на сервер
```bash
# На вашем компьютере
scp -r squirrel-vpn-main root@your-server-ip:/tmp/
```

### 3. Запустите установку
```bash
# На сервере
cd /tmp/squirrel-vpn-main
chmod +x install.sh
sudo bash install.sh
```

Скрипт автоматически:
- ✅ Обновит систему
- ✅ Установит Node.js, Python, Nginx
- ✅ Установит все зависимости
- ✅ Соберет frontend
- ✅ Настроит backend
- ✅ Настроит Nginx
- ✅ Запустит приложение через PM2
- ✅ Установит SSL (опционально)

### 4. Введите данные при запросе
- **BOT_TOKEN**: токен от @BotFather
- **DOMAIN**: ваш домен или IP

## После установки

### Настройка бота в @BotFather
1. Откройте @BotFather
2. Отправьте `/mybots`
3. Выберите вашего бота
4. `Bot Settings` → `Menu Button`
5. `Edit menu button URL`
6. Введите: `https://ваш-домен.com`

### Управление приложением
```bash
# Статус
pm2 status

# Логи
pm2 logs

# Перезапуск
pm2 restart all

# Остановка
pm2 stop all

# Автозапуск при перезагрузке
pm2 startup
pm2 save
```

### Проверка работы
```bash
# API
curl http://localhost:8000/api/health

# Nginx
systemctl status nginx

# PM2
pm2 list
```

## Обновление приложения

```bash
cd /var/www/belka-vpn

# Обновить код
git pull  # или скопировать новые файлы

# Frontend
npm install
npm run build

# Backend
cd backend
source venv/bin/activate
pip install -r requirements.txt

# Перезапуск
pm2 restart all
```

## Логи

```bash
# PM2 логи
pm2 logs

# Nginx логи
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# Логи конкретного приложения
pm2 logs belka-api
pm2 logs belka-bot
```

## Решение проблем

### Порты заняты
```bash
# Проверить что использует порт
lsof -i :8000
lsof -i :80

# Убить процесс
kill -9 <PID>
```

### База данных
```bash
cd /var/www/belka-vpn/backend
ls -la belka_vpn.db  # Проверить существование
```

### Nginx не запускается
```bash
nginx -t  # Проверить конфигурацию
systemctl status nginx
journalctl -xe
```

## Безопасность

### Firewall
```bash
ufw status
ufw allow 22
ufw allow 80
ufw allow 443
ufw enable
```

### Обновления
```bash
apt update && apt upgrade -y
```

## Бэкап

```bash
# База данных
cp /var/www/belka-vpn/backend/belka_vpn.db ~/backup/

# Конфигурация
cp /var/www/belka-vpn/backend/.env ~/backup/
```

## Мониторинг

```bash
# Использование ресурсов
htop

# Дисковое пространство
df -h

# PM2 мониторинг
pm2 monit
```
