# OpenClaw

**Цель**: развёрнуть локальный экземпляр OpenClaw и подключить к нему Telegram-бота, который отвечает на сообщения как AI‑ассистент.

**Краткий план**
- **Этап 1 — Установка**: Node.js 22.16+ (рекомендуется Node 24), установка `openclaw` глобально и прохождение онбординга.
- **Этап 2 — Подключение AI‑модели**: получить API‑ключ у провайдера, добавить в `~/.openclaw/openclaw.json`, проверить через CLI.
- **Этап 3 — Telegram‑бот**: создать бота через `@BotFather`, настроить `channels.telegram` или использовать пример мостa.

**Этап 1 — Установка**
- **Node.js**: установите Node.js 22.16+ (рекомендуется Node 24). Примеры установки на macOS (zsh):

```bash
# через nvm (рекомендуется):
curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.5/install.sh | bash
export NVM_DIR="$HOME/.nvm"
source "$NVM_DIR/nvm.sh"
nvm install 24
nvm use 24

# или через Homebrew:
brew install node@24
```

- **Установить OpenClaw** (глобально через npm):

```bash
npm install -g openclaw

# пройти онбординг:
openclaw onboard
```

OpenClaw работает на macOS, Linux и Windows (через WSL2).

**Этап 2 — Подключение AI‑модели**
- Зарегистрируйтесь у выбранного провайдера (OpenAI, Anthropic, Google). Получите API‑ключ.
- Создайте/отредактируйте файл конфигурации OpenClaw: `~/.openclaw/openclaw.json`.

Пример минимального `openclaw.json` (OpenAI):

```json
{
	"model": {
		"provider": "openai",
		"apiKey": "REPLACE_WITH_YOUR_API_KEY",
		"modelName": "gpt-4o-mini" 
	}
}
```

После сохранения конфигурации проверьте, что агент отвечает через CLI:

```bash
openclaw agent --message "Привет"
```

Если всё настроено верно, вы увидите ответ ассистента в терминале.

**Этап 3 — Telegram‑бот**
Варианты подключения:
- Встроенная интеграция: настроить `channels.telegram` в `~/.openclaw/openclaw.json` (если OpenClaw поддерживает). Пример конфигурации (проверьте схему в документации OpenClaw):

```json
{
	"channels": {
		"telegram": {
			"botToken": "REPLACE_WITH_TELEGRAM_BOT_TOKEN"
		}
	}
}
```

- Пример мостa (если встроенной интеграции нет или вы хотите гибкость): в каталоге `examples/telegram-bridge` есть простой Node.js‑скрипт, который получает сообщения от Telegram, вызывает `openclaw agent --message` и отправляет ответ обратно.

**Пример: быстрый мост Telegram→OpenClaw**
- Путь к примеру: `examples/telegram-bridge`.
- Быстрая инструкция:

```bash
# перейти в каталог примера
cd examples/telegram-bridge
# установить зависимости
npm install
# установить переменную окружения с токеном бота
export TELEGRAM_TOKEN="<ВАШ_TELEGRAM_BOT_TOKEN>"
# (опционально) если OpenClaw доступен под другим именем/путём
export OPENCLAW_AGENT_CMD="/usr/local/bin/openclaw"
# запустить мост
npm start
```

После этого бот будет отвечать в личных сообщениях.

**Файлы примера**
- `examples/telegram-bridge/index.js` — мост: получает сообщения, запускает `openclaw agent --message` и отправляет ответ.
- `examples/telegram-bridge/package.json` — зависимости и скрипт `start`.
- `examples/telegram-bridge/README.md` — локальные инструкции для примера.

**Дальнейшие шаги и безопасность**
- Не храните ключи в репозитории. Используйте переменные окружения или менеджер секретов.
- Для продакшена: используйте webhook (ngrok/домен + HTTPS) вместо polling, добавьте очереди/ретраи и ограничения скорости.
- Рассмотрите Docker‑контейнер для упрощённого деплоя и управления версиями Node.

Если хотите, я могу: добавить Dockerfile, настроить webhook‑версию примера или помочь с настройкой `channels.telegram` в `~/.openclaw/openclaw.json` — скажите, что предпочитаете.
