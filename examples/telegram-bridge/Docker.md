# Docker — запуск Telegram→OpenClaw bridge

Файл `Dockerfile` и `docker-compose.yml` находятся в этом каталоге. Ниже — краткие инструкции и заметки.

Сборка образа и запуск:

```bash
cd examples/telegram-bridge
docker build -t telegram-openclaw-bridge .

# затем запустите контейнер, передав токен
docker run --rm -e TELEGRAM_TOKEN="<ВАШ_TELEGRAM_BOT_TOKEN>" telegram-openclaw-bridge
```

С docker compose:

```bash
cd examples/telegram-bridge
TELEGRAM_TOKEN="<ВАШ_TELEGRAM_BOT_TOKEN>" docker compose up --build
```

Использование бинарника `openclaw` с хоста
- Если вы хотите, чтобы контейнер использовал хостовый `openclaw` (вместо установки внутри образа), смонтируйте бинарник и укажите `OPENCLAW_AGENT_CMD`:

```bash
docker run --rm -e TELEGRAM_TOKEN="<ВАШ_TELEGRAM_BOT_TOKEN>" \
  -e OPENCLAW_AGENT_CMD="/usr/local/bin/openclaw" \
  -v /usr/local/bin/openclaw:/usr/local/bin/openclaw:ro \
  telegram-openclaw-bridge
```

Pairing / одобрение пользователей
- Pairing всё равно должен выполняться в том экземпляре OpenClaw, который обрабатывает запросы. Если OpenClaw запущен в контейнере — владелец должен выполнить `openclaw pairing approve telegram <PAIRING_CODE>` внутри этого контейнера или в том экземпляре gateway, который вы используете.

Права и безопасность
- Если вы используете смонтированный бинарник с хоста, проверьте права доступа (ro mount уменьшает риск изменений).
- Не храните `TELEGRAM_TOKEN` в образе или репозитории; передавайте через переменные окружения или секреты Docker.

Отладка
- Просмотрите логи контейнера:

```bash
docker logs -f <container_id_or_name>
```

Если при запуске внутри контейнера `openclaw` не найден или выдаёт ошибки установки, возможно, образ требует дополнительных системных библиотек — в таком случае можно подготовить специализированный образ (Debian/Ubuntu) и установить требуемые пакеты.
