import os
from dotenv import load_dotenv
from telegram import Update, WebAppInfo, KeyboardButton, ReplyKeyboardMarkup
from telegram.ext import Application, CommandHandler, ContextTypes

load_dotenv()

BOT_TOKEN = os.getenv("BOT_TOKEN", "8009256208:AAFHZoAOjxm_AE0wHpkpBgMG9VRGBInGh9s")
WEBAPP_URL = os.getenv("WEBAPP_URL", "http://localhost:5173")

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user = update.effective_user
    
    # Create keyboard with web app button
    keyboard = [
        [KeyboardButton(
            text="🐿️ Открыть БелкаVPN",
            web_app=WebAppInfo(url=WEBAPP_URL)
        )]
    ]
    reply_markup = ReplyKeyboardMarkup(keyboard, resize_keyboard=True)
    
    welcome_message = f"""
🐿️ Добро пожаловать в БелкаVPN, {user.first_name}!

Быстрый и надежный VPN для России.

✨ Что ты получишь:
• Бесплатные дни за тапы
• Бонусы за друзей
• Стабильное соединение

Нажми кнопку ниже, чтобы начать! 👇
"""
    
    await update.message.reply_text(
        welcome_message,
        reply_markup=reply_markup
    )

def main():
    app = Application.builder().token(BOT_TOKEN).build()
    
    app.add_handler(CommandHandler("start", start))
    
    print("🤖 Бот запущен!")
    app.run_polling(allowed_updates=Update.ALL_TYPES)

if __name__ == "__main__":
    main()
