# 🔒 Чеклист безопасности перед деплоем

## ✅ Что исправлено:

### 1. Защита от атак
- ✅ **Rate Limiting** - 20 запросов в минуту на IP
- ✅ **XSS защита** - санитизация всех входных/выходных данных
- ✅ **CSRF защита** - Laravel встроенная защита
- ✅ **SQL Injection** - использование Eloquent/Query Builder
- ✅ **Security Headers** - X-Frame-Options, CSP, и др.

### 2. Конфигурация
- ✅ **APP_DEBUG=false** - скрыты детали ошибок
- ✅ **APP_ENV=production** - продакшен режим
- ✅ **LOG_LEVEL=error** - только критичные ошибки
- ✅ **.env.example** - без реальных токенов

### 3. API безопасность
- ✅ **Timeout 30 сек** - защита от зависания
- ✅ **Валидация входных данных** - max 5000 символов
- ✅ **Санитизация** - strip_tags + htmlspecialchars
- ✅ **Логирование без деталей** - не показываем пользователю внутренние ошибки

### 4. Файлы
- ✅ **.htaccess** - блокировка доступа к .env, composer.json
- ✅ **robots.txt** - для SEO
- ✅ **Права на папки** - 755 для storage/

## ⚠️ Что нужно сделать ПЕРЕД деплоем:

### 1. Обязательно:
```bash
# Измени в .env:
APP_ENV=production
APP_DEBUG=false
APP_URL=https://твой-домен.com

# Сгенерируй новый ключ:
php artisan key:generate

# Замени токены на свои:
TIMEWEB_AGENT_ID=твой-id
TIMEWEB_API_TOKEN=твой-токен
```

### 2. Оптимизация:
```bash
composer install --optimize-autoloader --no-dev
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

### 3. Права на файлы:
```bash
chmod -R 755 storage bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
```

### 4. SSL сертификат:
```bash
# Обязательно установи HTTPS!
sudo certbot --nginx -d твой-домен.com
```

## 🛡️ Дополнительная защита:

### 1. Cloudflare (рекомендую)
- DDoS защита
- WAF (Web Application Firewall)
- Rate limiting на уровне CDN
- Кэширование статики

### 2. Fail2Ban
```bash
sudo apt install fail2ban
# Защита от брутфорса SSH и HTTP
```

### 3. Firewall
```bash
# Открой только нужные порты:
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
```

### 4. Регулярные обновления
```bash
# Обновляй систему:
sudo apt update && sudo apt upgrade

# Обновляй зависимости:
composer update
```

## 📊 Мониторинг

### Логи
```bash
# Проверяй логи регулярно:
tail -f storage/logs/laravel.log

# Настрой ротацию логов
```

### Бэкапы
```bash
# Настрой автоматические бэкапы:
# - База данных (database.sqlite)
# - .env файл
# - storage/app (если есть файлы)
```

## 🚨 Что НЕ делать:

- ❌ Не коммить .env в Git
- ❌ Не показывать детали ошибок пользователям
- ❌ Не использовать APP_DEBUG=true на продакшене
- ❌ Не давать права 777 на папки
- ❌ Не хранить токены в коде
- ❌ Не игнорировать обновления безопасности

## ✅ Финальная проверка:

Перед запуском проверь:

```bash
# 1. Конфигурация
php artisan config:show

# 2. Права
ls -la storage/
ls -la bootstrap/cache/

# 3. Логи
tail storage/logs/laravel.log

# 4. Тест
curl https://твой-домен.com
```

## 📞 Если что-то пошло не так:

1. Проверь логи: `storage/logs/laravel.log`
2. Проверь веб-сервер логи: `/var/log/nginx/error.log`
3. Проверь права на файлы
4. Очисти кэш: `php artisan optimize:clear`

---

**Проект готов к деплою! 🚀**

Следуй инструкции в `DEPLOYMENT.md` для пошагового деплоя.
