# Telegram → OpenClaw Bridge

Простой пример моста, который принимает сообщения от Telegram и пересылает их в `openclaw agent --message`, затем отправляет ответ обратно пользователю.

Условия:
- Установлен `openclaw` и он доступен в PATH (или укажите `OPENCLAW_AGENT_CMD`).
- Node.js 22.16+ установлен.

Настройка и запуск:

```bash
# 1) Перейти в каталог примера
cd examples/telegram-bridge

# 2) Установить зависимости
npm install

# 3) Установить токен Telegram (получается у @BotFather)
export TELEGRAM_TOKEN="<ВАШ_TELEGRAM_BOT_TOKEN>"

# (опционально) указать путь к openclaw, если он не в PATH
export OPENCLAW_AGENT_CMD="/usr/local/bin/openclaw"

# 4) Запустить мост
npm start
```

Поведение:
- Скрипт использует polling и подходит для локального тестирования.
- Для продакшена замените polling на webhook и добавьте HTTPS.

Безопасность:
- Никогда не храните токены в репозитории.

Проверка `openclaw` напрямую:

- Если `openclaw` требует выбора сессии (см. ошибка "Pass --to <E.164>, --session-id, or --agent"), используйте `--session-id` с форматом `telegram:<chatId>`.
- Чтобы узнать `chatId`: отправьте любое сообщение боту и посмотрите лог в консоли — мост выведет `Incoming message from chat=<chatId> session=telegram:<chatId>`.

Пример проверки вручную (замените `<CHAT_ID>` на значение из логов):

```bash
openclaw agent --message "Привет" --session-id "telegram:<CHAT_ID>"
```

Pairing (одобрение пользователя)
- При первом обращении OpenClaw может требовать pairing/одобрение пользователя. В Telegram бот может прислать сообщение вида:
	- `Your Telegram user id: 7174891967`
	- `Pairing code: 2C6F7G4T`
	- Инструкцию для владельца: `openclaw pairing approve telegram 2C6F7G4T`

- Действия:
	1. Пользователь получает `Pairing code` в своём чате с ботом и передаёт этот код владельцу OpenClaw (владельцу, на чьей машине запущен `openclaw`).
	2. Владелец на хосте OpenClaw выполняет (замените код на тот, который прислал пользователь):

```bash
openclaw pairing approve telegram 2C6F7G4T
```

	3. После этого можно использовать `--session-id` в формате `telegram:<USER_ID>` (например, `telegram:7174891967`).

- Примечание: не путайте pairing code (например, `2C6F7G4T`) и session id (`telegram:7174891967`). Используйте numeric Telegram user id для `--session-id`.
- Для многопользовательской среды подумайте о сопоставлении conversation_id между чатами и сессиями OpenClaw.
