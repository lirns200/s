#!/bin/bash

echo "=========================================="
echo "  БелкаVPN - Автоматическая установка"
echo "=========================================="
echo ""

# Проверка прав root
if [ "$EUID" -ne 0 ]; then 
    echo "❌ Запустите скрипт с правами root: sudo bash install.sh"
    exit 1
fi

# Обновление системы
echo "📦 Обновление системы..."
apt update && apt upgrade -y

# Установка Node.js
echo "📦 Установка Node.js..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Установка Python и pip
echo "📦 Установка Python..."
apt install -y python3 python3-pip python3-venv

# Установка Nginx
echo "📦 Установка Nginx..."
apt install -y nginx

# Установка PM2 для управления процессами
echo "📦 Установка PM2..."
npm install -g pm2

# Создание директории проекта
PROJECT_DIR="/var/www/belka-vpn"
echo "📁 Создание директории проекта: $PROJECT_DIR"
mkdir -p $PROJECT_DIR
cd $PROJECT_DIR

# Клонирование или копирование проекта
echo "📥 Скопируйте файлы проекта в $PROJECT_DIR"
echo "Нажмите Enter когда файлы будут скопированы..."
read

# Установка зависимостей Frontend
echo "📦 Установка зависимостей Frontend..."
npm install

# Сборка Frontend
echo "🔨 Сборка Frontend..."
npm run build

# Настройка Backend
echo "📦 Настройка Backend..."
cd backend

# Создание виртуального окружения Python
python3 -m venv venv
source venv/bin/activate

# Установка зависимостей Python
pip install -r requirements.txt

# Запрос данных для .env
echo ""
echo "⚙️  Настройка конфигурации..."
read -p "Введите BOT_TOKEN от @BotFather: " BOT_TOKEN
read -p "Введите домен или IP сервера (например: vpn.example.com): " DOMAIN

# Создание .env файла
cat > .env << EOF
BOT_TOKEN=$BOT_TOKEN
WEBAPP_URL=https://$DOMAIN
EOF

echo "✅ Конфигурация сохранена"

# Настройка Nginx
echo "🌐 Настройка Nginx..."
cat > /etc/nginx/sites-available/belka-vpn << EOF
server {
    listen 80;
    server_name $DOMAIN;

    # Frontend
    location / {
        root $PROJECT_DIR/dist;
        try_files \$uri \$uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# Активация конфигурации Nginx
ln -sf /etc/nginx/sites-available/belka-vpn /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl restart nginx

# Настройка PM2 для Backend
echo "🚀 Настройка PM2..."
cd $PROJECT_DIR/backend

# Создание ecosystem файла для PM2
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [
    {
      name: 'belka-api',
      script: 'venv/bin/python',
      args: 'main.py',
      cwd: '$PROJECT_DIR/backend',
      interpreter: 'none',
      env: {
        PYTHONUNBUFFERED: '1'
      }
    },
    {
      name: 'belka-bot',
      script: 'venv/bin/python',
      args: 'bot.py',
      cwd: '$PROJECT_DIR/backend',
      interpreter: 'none',
      env: {
        PYTHONUNBUFFERED: '1'
      }
    }
  ]
};
EOF

# Запуск приложений через PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup

# Установка SSL сертификата (опционально)
echo ""
read -p "Установить SSL сертификат? (y/n): " INSTALL_SSL

if [ "$INSTALL_SSL" = "y" ]; then
    echo "📜 Установка Certbot..."
    apt install -y certbot python3-certbot-nginx
    certbot --nginx -d $DOMAIN --non-interactive --agree-tos --email admin@$DOMAIN
fi

# Настройка firewall
echo "🔒 Настройка firewall..."
ufw allow 22
ufw allow 80
ufw allow 443
ufw --force enable

echo ""
echo "=========================================="
echo "  ✅ Установка завершена!"
echo "=========================================="
echo ""
echo "📱 Ваше приложение доступно по адресу:"
echo "   http://$DOMAIN"
if [ "$INSTALL_SSL" = "y" ]; then
    echo "   https://$DOMAIN"
fi
echo ""
echo "🔧 Управление приложением:"
echo "   pm2 status          - статус приложений"
echo "   pm2 logs            - логи приложений"
echo "   pm2 restart all     - перезапуск"
echo "   pm2 stop all        - остановка"
echo ""
echo "📝 Не забудьте:"
echo "   1. Настроить Menu Button в @BotFather"
echo "   2. Указать URL: https://$DOMAIN"
echo ""
