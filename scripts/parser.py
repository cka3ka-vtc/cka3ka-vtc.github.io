import re
from datetime import datetime
from zoneinfo import ZoneInfo

MSK = ZoneInfo("Europe/Moscow")

MONTHS = {
    "января": 1, "февраля": 2, "марта": 3, "апреля": 4,
    "мая": 5, "июня": 6, "июля": 7, "августа": 8,
    "сентября": 9, "октября": 10, "ноября": 11, "декабря": 12,
}


def extract_message_text(msg) -> str:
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
            if hasattr(comp, "content") and isinstance(comp.content, str):
                parts.append(comp.content)

            if hasattr(comp, "items"):
                for item in comp.items:
                    media = getattr(item, "media", None)
                    if media and getattr(media, "url", None):
                        parts.append(media.url)

            accessory = getattr(comp, "accessory", None)
            if accessory:
                media = getattr(accessory, "media", None)
                if media and getattr(media, "url", None):
                    parts.append(media.url)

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


def _clean(s: str) -> str:
    s = re.sub(r"[*_~`]+", "", s or "")
    return s.strip()


def _parse_place(raw: str) -> tuple[str, str]:
    raw = _clean(raw)
    m = re.match(r"^(.+?)\s*\(([^()]+)\)\s*$", raw)
    if m:
        return m.group(1).strip(), m.group(2).strip()
    return raw, ""


def _parse_duration_minutes(duration_str: str, default: int = 40) -> int:
    if not duration_str:
        return default
    h_m = re.search(r"(\d+)\s*ч", duration_str, re.IGNORECASE)
    m_m = re.search(r"(\d+)\s*м", duration_str, re.IGNORECASE)
    total = (int(h_m.group(1)) * 60 if h_m else 0) + (int(m_m.group(1)) if m_m else 0)
    return total if total > 0 else default


def parse_message(text: str, created_at: datetime | None = None) -> dict | None:
    if not text:
        return None

    date_m = re.search(
        r"Дата\s*:\s*\*{0,2}\s*(\d{1,2})\s+([А-Яа-яЁё]+)\s+(\d{4})",
        text,
        re.IGNORECASE,
    )
    start_m = re.search(r"Старт\s*:\s*(.+)", text, re.IGNORECASE)
    finish_m = re.search(r"Финиш\s*:\s*(.+)", text, re.IGNORECASE)

    if not (date_m and start_m and finish_m):
        return None

    day = int(date_m.group(1))
    month = MONTHS.get(date_m.group(2).lower())
    year = int(date_m.group(3))
    if not month:
        return None

    start_city, start_company = _parse_place(start_m.group(1))
    finish_city, finish_company = _parse_place(finish_m.group(1))

    meet_m = re.search(r"Сборы\s*:\s*\*{0,2}\s*(\d{1,2}:\d{2})", text, re.IGNORECASE)
    depart_m = re.search(r"Выезд\s*:\s*\*{0,2}\s*(\d{1,2}:\d{2})", text, re.IGNORECASE)
    time_m = depart_m or meet_m or re.search(
        r"(?:Время|Начало)\s*:\s*\*{0,2}\s*(\d{1,2}:\d{2})", text, re.IGNORECASE
    )

    hour, minute = (20, 0)
    if time_m:
        hour, minute = map(int, time_m.group(1).split(":"))

    start_dt = datetime(year, month, day, hour, minute, tzinfo=MSK)

    server_m = re.search(r"Сервер\s*:\s*(.+)", text, re.IGNORECASE)
    dist_m = re.search(r"Расстояние\s*:\s*(.+)", text, re.IGNORECASE)
    dur_m = re.search(r"Время в пути\s*:\s*(.+)", text, re.IGNORECASE)

    cargo_main_m = re.search(r"(?:Основной\s*груз|Основной)\s*:\s*(.+)", text, re.IGNORECASE)
    cargo_alt_m = re.search(r"(?:Запасной\s*груз|Запасной)\s*:\s*(.+)", text, re.IGNORECASE)

    map_m = re.search(r"https?://\S+\.(?:jpg|jpeg|png|webp)(?:\?\S*)?", text, re.IGNORECASE)

    duration_raw = _clean(dur_m.group(1)) if dur_m else ""
    duration_min = _parse_duration_minutes(duration_raw, default=40)

    return {
        "date": f"{year:04d}-{month:02d}-{day:02d}",
        "dateRaw": f"{day} {date_m.group(2).lower()} {year} г.",
        "startCity": start_city,
        "startCompany": start_company,
        "finishCity": finish_city,
        "finishCompany": finish_company,
        "start": start_dt.isoformat(),
        "meetTime": meet_m.group(1) if meet_m else "",
        "timeRaw": time_m.group(1) if time_m else "",
        "server": _clean(server_m.group(1)) if server_m else "",
        "distance": _clean(dist_m.group(1)) if dist_m else "",
        "duration": duration_raw,
        "durationMin": duration_min,
        "cargoMain": _clean(cargo_main_m.group(1)) if cargo_main_m else "",
        "cargoAlt": _clean(cargo_alt_m.group(1)) if cargo_alt_m else "",
        "map": map_m.group(0) if map_m else "",
    }
