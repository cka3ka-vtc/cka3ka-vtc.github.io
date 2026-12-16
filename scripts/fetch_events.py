import asyncio
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

import discord
from dotenv import load_dotenv

SCRIPT_DIR = Path(__file__).resolve().parent
ROOT_DIR = SCRIPT_DIR.parent
sys.path.insert(0, str(SCRIPT_DIR))

from parser import extract_message_text, parse_message

load_dotenv(ROOT_DIR / ".env")
load_dotenv(SCRIPT_DIR / ".env")

OUTPUT_PATH = ROOT_DIR / "data" / "events.json"

async def fetch() -> list[dict]:
    token = (
        os.getenv("DISCORD_BOT_TOKEN")
        or os.getenv("DISCORD_TOKEN")
        or os.getenv("BOT_TOKEN")
    )
    channel_id_raw = (
        os.getenv("DISCORD_CHANNEL_ID")
        or os.getenv("CHANNEL_ID")
    )

    if not token or not channel_id_raw:
        raise RuntimeError("Не заданы DISCORD_BOT_TOKEN или DISCORD_CHANNEL_ID")

    channel_id = int(channel_id_raw)
    limit = int(os.getenv("DISCORD_HISTORY_LIMIT", "50"))

    intents = discord.Intents.default()
    intents.message_content = True
    client = discord.Client(intents=intents)

    events: list[dict] = []

    @client.event
    async def on_ready():
        try:
            channel = client.get_channel(channel_id) or await client.fetch_channel(channel_id)
            async for msg in channel.history(limit=limit):
                full_text = extract_message_text(msg)
                parsed = parse_message(full_text, msg.created_at)
                if not parsed:
                    continue

                # Если у сообщения есть вложение-картинка, используем его в приоритете
                image_att = next(
                    (a.url for a in msg.attachments if a.content_type and a.content_type.startswith("image/")),
                    None,
                )
                if image_att:
                    parsed["map"] = image_att

                parsed["id"] = str(msg.id)
                events.append(parsed)
        finally:
            await client.close()

    await client.start(token)
    events.sort(key=lambda e: e["start"])
    return events

def main():
    events = asyncio.run(fetch())
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "events": events,
    }
    OUTPUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved {len(events)} event(s) to {OUTPUT_PATH}")

if __name__ == "__main__":
    main()
