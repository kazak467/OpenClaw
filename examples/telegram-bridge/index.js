const TelegramBot = require('node-telegram-bot-api');
const { spawn } = require('child_process');

const token = process.env.TELEGRAM_TOKEN;
if (!token) {
  console.error('Environment variable TELEGRAM_TOKEN is not set.');
  process.exit(1);
}

const OPENCLAW_AGENT_CMD = process.env.OPENCLAW_AGENT_CMD || 'openclaw';

const bot = new TelegramBot(token, { polling: true });

console.log('Telegram→OpenClaw bridge started (polling).');

bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text ? msg.text.trim() : '';
  if (!text) return;

  // Use a stable session id per Telegram chat so OpenClaw can route/converse
  const sessionId = `telegram:${chatId}`;
  console.log(`Incoming message from chat=${chatId} session=${sessionId}`);
  // Prepare args for the openclaw CLI (include --session-id)
  const args = ['agent', '--session-id', sessionId, '--message', text];

  const proc = spawn(OPENCLAW_AGENT_CMD, args, { shell: false });

  let out = '';
  let err = '';

  proc.stdout.on('data', (chunk) => { out += chunk.toString(); });
  proc.stderr.on('data', (chunk) => { err += chunk.toString(); });

  // Safety timeout: 60s
  const timeout = setTimeout(() => {
    try { proc.kill('SIGKILL'); } catch (e) { /* ignore */ }
    bot.sendMessage(chatId, 'Ошибка: таймаут обработки (60s).');
  }, 60000);

  proc.on('close', (code) => {
    clearTimeout(timeout);
    if (err) console.error('OpenClaw stderr:', err);

    // Detect common OpenClaw session / pairing errors and provide actionable instructions
    const stderrLower = err.toLowerCase();
    const needPairing = stderrLower.includes('access not configured') || stderrLower.includes('invalid session id') || stderrLower.includes('pass --to') || stderrLower.includes('pass --session-id');

    let reply = out && out.trim() ? out.trim() : `Ошибка: OpenClaw завершился с кодом ${code}`;

    if (needPairing) {
      // Provide clear instructions for the user/owner about pairing and session-id format
      const helpMsg = [];
      helpMsg.push('OpenClaw не настроен для вашего Telegram-пользователя или указан неверный session-id.');
      helpMsg.push(`Ваш Telegram user id: ${chatId}`);
      helpMsg.push('Чтобы разрешить доступ, попросите владельца OpenClaw на машине, где запущен агент, выполнить:');
      helpMsg.push('`openclaw pairing approve telegram <PAIRING_CODE>`');
      helpMsg.push('Пользователь должен передать владельцу код пары, который он получил от бота OpenClaw в Telegram.');
      helpMsg.push('После одобрения используйте session-id в формате `telegram:<USER_ID>` (например, `telegram:7174891967`).');

      // Replace reply with the help message to send back to the Telegram user
      reply = helpMsg.join('\n');
      console.log(`Detected pairing/session error for chat=${chatId}, sending pairing instructions.`);
    }
    // Telegram messages are limited — truncate if very long
    const MAX_LEN = 4000;
    const toSend = reply.length > MAX_LEN ? reply.slice(0, MAX_LEN - 3) + '...' : reply;
    bot.sendMessage(chatId, toSend).catch(console.error);
  });
});
