import TelegramBot from 'node-telegram-bot-api';
import { query } from './db';

const token: string = process.env.TELEGRAM_BOT_TOKEN || 'mock-telegram-token';
const bot = new TelegramBot(token, { polling: true });

// Keyword-based classification
const getCategories = (text: string): string[] => {
  const lowerText = text.toLowerCase();
  const tags: string[] = [];
  if (lowerText.includes('ai') || lowerText.includes('machine learning') || lowerText.includes('artificial intelligence')) tags.push('AI');
  if (lowerText.includes('python') || lowerText.includes('programming') || lowerText.includes('coding')) tags.push('Programming');
  if (lowerText.includes('startup') || lowerText.includes('entrepreneurship') || lowerText.includes('business')) tags.push('Startup', 'Business');
  if (lowerText.includes('finance') || lowerText.includes('trading')) tags.push('Finance', 'Trading');
  if (lowerText.includes('marketing')) tags.push('Marketing');
  return [...new Set(tags)];
};

// Simple Regex Extraction
const extractMetadata = (text: string) => {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls = text.match(urlRegex);

  // Extract simple heuristics for demo
  const lines = text.split('\n');
  const title = lines[0] || 'Untitled Course';
  const url = urls && urls.length > 0 ? urls[0] : '';
  const tags = getCategories(text ? text : "");

  // Look for a referral code (e.g., Code: XYZ123)
  const refMatch = text.match(/Code:\s*([A-Z0-9]+)/i);
  const referral_code = refMatch ? refMatch[1] : null;

  // Look for value (e.g., Value: $500)
  const valMatch = text.match(/Value:\s*\$?([0-9]+)/i);
  const estimated_price = valMatch && valMatch[1] ? parseFloat(valMatch[1]) : 0.0;

  return { title, url, tags, referral_code, estimated_price, description: text };
};

bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const messageId = msg.message_id;
  const text = msg.text || msg.caption;

  if (!text) return;

  try {
    // Basic duplication check on messageId for demo
    const logCheck = await query('SELECT id FROM telegram_logs WHERE message_id = $1', [messageId]);
    if (logCheck.rows.length > 0) return; // Duplicate

    // Extract Course data
    const extracted = extractMetadata(text);

    // Check if it has a URL (minimum requirement for a valid course)
    if (!extracted.url) {
      await query('INSERT INTO telegram_logs (message_id, raw_text, status) VALUES ($1, $2, $3)', [messageId, text, 'FAILED']);
      return;
    }

    // Insert into courses table
    await query(
      `INSERT INTO courses (title, description, course_url, referral_code, estimated_price, tags, platform)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [extracted.title, extracted.description, extracted.url, extracted.referral_code, extracted.estimated_price, extracted.tags, 'Telegram']
    );

    // Log success
    await query('INSERT INTO telegram_logs (message_id, raw_text, status) VALUES ($1, $2, $3)', [messageId, text, 'PROCESSED']);

    console.log(`Processed Telegram Course: ${extracted.title}`);

  } catch (error) {
    console.error('Error processing telegram message:', error);
    try {
      await query('INSERT INTO telegram_logs (message_id, raw_text, status) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING', [messageId, text, 'ERROR']);
    } catch (e) {
      // Ignore inner log failure
    }
  }
});

export const initTelegramBot = () => {
    console.log('Telegram Bot Listening...');
}
