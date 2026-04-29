# 🚀 Инструкция по деплою на продакшен

## ⚠️ ВАЖНО: Перед деплоем

### 1. Проверь .env файл

```bash
# Скопируй .env.production в .env
cp .env.production .env

# Заполни обязательные поля:
nano .env
```

**Обязательно измени:**
- `APP_KEY` - сгенерируй: `php artisan key:generate`
- `APP_URL` - твой домен
- `TIMEWEB_AGENT_ID` - твой ID агента
- `TIMEWEB_API_TOKEN` - твой токен

### 2. Настройки безопасности

```bash
# Убедись что:
APP_ENV=production
APP_DEBUG=false
SESSION_SECURE_COOKIE=true  # Если используешь HTTPS
```

## 📦 Деплой на VPS/Сервер

### Шаг 1: Загрузи файлы

```bash
# Через Git
git clone твой-репозиторий
cd твой-проект

# Или через FTP/SFTP
# Загрузи все файлы кроме:
# - .env (создашь на сервере)
# - node_modules/
# - vendor/ (установишь на сервере)
```

### Шаг 2: Установи зависимости

```bash
# Composer
composer install --optimize-autoloader --no-dev

# Права на папки
chmod -R 755 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
```

### Шаг 3: Настрой .env

```bash
cp .env.production .env
nano .env

# Заполни все данные
# Сгенерируй ключ
php artisan key:generate
```

### Шаг 4: Оптимизация

```bash
# Кэширование конфигурации
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Создай БД
touch database/database.sqlite
php artisan migrate --force
```

### Шаг 5: Настрой веб-сервер

#### Nginx:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/your-project/public;

    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";

    index index.php;

    charset utf-8;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    error_page 404 /index.php;

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.2-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

#### Apache (.htaccess уже настроен):

```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteRule ^(.*)$ public/$1 [L]
</IfModule>
```

### Шаг 6: SSL сертификат (ОБЯЗАТЕЛЬНО!)

```bash
# Certbot (Let's Encrypt)
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## 🔒 Чеклист безопасности

- [ ] `APP_DEBUG=false`
- [ ] `APP_ENV=production`
- [ ] SSL сертификат установлен
- [ ] `.env` не в Git репозитории
- [ ] Права на папки настроены (755/644)
- [ ] `storage/` и `bootstrap/cache/` доступны для записи
- [ ] Firewall настроен (только 80, 443, 22)
- [ ] Регулярные бэкапы настроены
- [ ] Логи ротируются

## 📊 Мониторинг

### Логи

```bash
# Просмотр логов
tail -f storage/logs/laravel.log

# Очистка старых логов
php artisan log:clear
```

### Производительность

```bash
# Проверка статуса
php artisan optimize:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

## 🔄 Обновление

```bash
# Получи изменения
git pull origin main

# Обнови зависимости
composer install --optimize-autoloader --no-dev

# Очисти кэш
php artisan optimize:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Миграции (если есть)
php artisan migrate --force
```

## 🐛 Troubleshooting

### Ошибка 500

```bash
# Проверь логи
tail -f storage/logs/laravel.log

# Проверь права
ls -la storage/
ls -la bootstrap/cache/

# Очисти кэш
php artisan cache:clear
php artisan config:clear
```

### CSRF Token Mismatch

```bash
# Проверь SESSION_DOMAIN в .env
SESSION_DOMAIN=.your-domain.com

# Очисти кэш
php artisan config:clear
```

### Rate Limit ошибки

Увеличь лимит в `ChatController.php`:
```php
if (RateLimiter::tooManyAttempts($key, 50)) { // было 20
```

## 📈 Оптимизация

### OPcache (PHP)

```ini
; php.ini
opcache.enable=1
opcache.memory_consumption=256
opcache.max_accelerated_files=20000
opcache.validate_timestamps=0
```

### Redis (опционально)

```env
CACHE_STORE=redis
SESSION_DRIVER=redis
QUEUE_CONNECTION=redis
```

## 🔐 Дополнительная безопасность

### Fail2Ban

```bash
# Защита от брутфорса
sudo apt install fail2ban
```

### Cloudflare

Используй Cloudflare для:
- DDoS защиты
- CDN
- SSL
- Rate limiting

## 📞 Поддержка

Если что-то не работает:
1. Проверь логи: `storage/logs/laravel.log`
2. Проверь права на файлы
3. Проверь .env конфигурацию
4. Проверь веб-сервер логи

---

**Время деплоя: 15-20 минут** ⚡
