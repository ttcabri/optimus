"""Сторож электронной очереди Паспортного сервиса (Кёльн).

Раз в пару минут смотрит, пропала ли надпись «всі місця зайняті», и пишет в Телеграм.
Записывается человек сам (вход через Дію или BankID), бот ничего не бронирует.
"""
import logging
import re

import httpx

logger = logging.getLogger(__name__)

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/130.0.0.0 Safari/537.36")
HEAD = {"User-Agent": UA, "Accept-Language": "uk-UA,uk;q=0.9,en;q=0.8",
        "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8"}

URLS = ["https://cologne.pasport.org.ua/solutions/e-queue",
        "https://pasport.org.ua/solutions/e-queue"]


async def diag() -> None:
    """Разведка: что отдаёт сайт серверу. Результат только в логах (PSDIAG)."""
    import asyncio
    try:
        async with httpx.AsyncClient(timeout=15) as c:
            logger.warning(f"PSDIAG ip {(await c.get('https://ipinfo.io/json')).text[:300]!r}")
    except Exception as e:
        logger.warning(f"PSDIAG ip fail {e}")

    def _tls(u):
        import tls_client
        s = tls_client.Session(client_identifier="chrome_120", random_tls_extension_order=True)
        r = s.get(u, headers=HEAD)
        return r.status_code, r.text
    for u in URLS:
        try:
            code, t = await asyncio.to_thread(_tls, u)
            logger.warning(f"PSDIAG tls {u} -> {code} len={len(t)} body={t[:120]!r}")
        except Exception as e:
            logger.warning(f"PSDIAG tls fail {e}")
    async with httpx.AsyncClient(headers=HEAD, timeout=25, follow_redirects=True) as c:
        for u in URLS:
            try:
                r = await c.get(u)
                t = r.text
                logger.warning(f"PSDIAG {u} -> {r.status_code} {r.url} len={len(t)} hdr={dict(r.headers)} body={t[:120]!r}")
                title = re.search(r"<title>(.*?)</title>", t, re.S)
                logger.warning(f"PSDIAG title={title.group(1).strip()[:120] if title else None}")
                for k in ("зайняті", "Кельн", "Köln", "Händel", "csrf", "recaptcha", "turnstile"):
                    i = t.find(k)
                    if i >= 0:
                        logger.warning(f"PSDIAG has[{k}] …{t[max(0, i - 200):i + 200]!r}")
                for s in sorted(set(re.findall(r'<script[^>]+src="([^"]+)"', t)))[:30]:
                    logger.warning(f"PSDIAG script {s}")
                for s in sorted(set(re.findall(r'["\'](/[\w\-/\.]*(?:api|ajax|queue|cherga|slot|center|centre|branch)[\w\-/\.?=&]*)["\']', t, re.I)))[:40]:
                    logger.warning(f"PSDIAG path {s}")
                for s in re.findall(r"<(?:select|form)[^>]*>", t)[:20]:
                    logger.warning(f"PSDIAG tag {s[:200]}")
                for s in re.findall(r"<option[^>]*>[^<]{0,60}", t)[:60]:
                    logger.warning(f"PSDIAG opt {s[:160]}")
            except Exception as e:
                logger.warning(f"PSDIAG {u} fail {type(e).__name__} {e}")
