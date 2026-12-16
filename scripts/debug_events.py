import asyncio
import json
import os
import sys
from pathlib import Path

import discord
from dotenv import load_dotenv

# Добавляем папку scripts в путь поиска модулей
sys.path.insert(0, str(Path(__file__).resolve().parent))
from parser import parse_message

# Загружаем переменные окружения из .env в корне проекта
ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env")

TOKEN = os.getenv("DISCORD_BOT_TOKEN")
CHANNEL_ID = os.getenv("DISCORD_CHANNEL_ID")


def extract_message_text(msg: discord.Message) -> str:
    """Извлекает весь текст и ссылки на изображения из content, embeds и Components V2."""
    parts = []

    if getattr(msg, "content", None):
        parts.append(msg.content)

    # Обычные Embeds (Components V1 / классические вебхуки)
    for emb in getattr(msg, "embeds", []):
        if emb.title:
            parts.append(emb.title)
        if emb.description:
            parts.append(emb.description)
        for field in emb.fields:
            parts.append(f"{field.name}: {field.value}")
        if emb.image and emb.image.url:
            parts.append(emb.image.url)
        if emb.thumbnail and emb.thumbnail.url:
            parts.append(emb.thumbnail.url)

    # Рекурсивный обход Components V2 (Container, Section, TextDisplay, MediaGallery и др.)
    def walk_components(components):
        for comp in components or []:
            # TextDisplay содержит текст в .content
            if hasattr(comp, "content") and isinstance(comp.content, str):
                parts.append(comp.content)

            # MediaGallery содержит список элементов в .items
            if hasattr(comp, "items"):
                for item in comp.items:
                    media = getattr(item, "media", None)
                    if media and getattr(media, "url", None):
                        parts.append(media.url)

            # Thumbnail (например, accessory у Section)
            accessory = getattr(comp, "accessory", None)
            if accessory:
                media = getattr(accessory, "media", None)
                if media and getattr(media, "url", None):
                    parts.append(media.url)

            # Вложенные компоненты (Container, Section, ActionRow)
            if hasattr(comp, "children"):
                walk_components(comp.children)
            if hasattr(comp, "components"):
                walk_components(comp.components)

    walk_components(getattr(msg, "components", []))

    # Вложения (Attachments)
    for att in getattr(msg, "attachments", []):
        if att.url:
            parts.append(att.url)

    return "\n".join(parts)


async def run_debug(limit: int = 20, raw: bool = False):
    if not TOKEN or not CHANNEL_ID:
        print("❌ Ошибка: не заданы DISCORD_BOT_TOKEN или DISCORD_CHANNEL_ID в файле .env")
        return

    intents = discord.Intents.default()
    intents.message_content = True
    client = discord.Client(intents=intents)

    @client.event
    async def on_ready():
        try:
            channel = client.get_channel(int(CHANNEL_ID))
            if channel is None:
                channel = await client.fetch_channel(int(CHANNEL_ID))

            print("─" * 78)
            print(f"Канал: '{getattr(channel, 'name', 'Unknown')}' (id={channel.id})")
            print(f"Тип:   {type(channel).__name__}")
            print(f"Лимит: {limit} сообщений")
            print("─" * 78)
            print()

            messages = [msg async for msg in channel.history(limit=limit)]
            valid_count = 0

            for i, msg in enumerate(messages, 1):
                print("═" * 78)
                print(f"#{i}  {msg.author.display_name}  ·  {msg.created_at.isoformat()}")
                print("═" * 78)

                full_text = extract_message_text(msg)

                if raw:
                    print("── ИЗВЛЕЧЁННЫЙ ТЕКСТ (content + embeds + components) ──")
                    print(repr(full_text) if not full_text else full_text)
                    print()

                if not full_text.strip():
                    print("⚠️  Сообщение пустое (не удалось извлечь текст и компоненты).")
                    print()
                    continue

                result = parse_message(full_text, msg.created_at)

                if result:
                    valid_count += 1
                    print("✅ РАСПОЗНАНО КАК СОБЫТИЕ:")
                    print(json.dumps(result, ensure_ascii=False, indent=2))
                else:
                    print("❌ НЕ РАСПОЗНАНО ПАРСЕРОМ (parse_message вернул None)")
                print()

            print("─" * 78)
            print(f"ИТОГО: сообщений {len(messages)} · валидных событий {valid_count}")
            print("─" * 78)

            if valid_count == 0:
                print("\n⚠️  Валидных событий нет — сайт покажет заглушку.")
        finally:
            await client.close()

    await client.start(TOKEN)


if __name__ == "__main__":
    limit_arg = 20
    if "--limit" in sys.argv:
        idx = sys.argv.index("--limit")
        if idx + 1 < len(sys.argv):
            limit_arg = int(sys.argv[idx + 1])

    raw_arg = "--raw" in sys.argv
    asyncio.run(run_debug(limit=limit_arg, raw=raw_arg))
