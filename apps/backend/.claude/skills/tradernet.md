# Tradernet API (Freedom Finance)
Base URL: https://tradernet.com/api
WebSocket: wss://wsbeta.tradernet.ru
Auth: HMAC-SHA256 подпись (public key + nonce + signature)
Rate limit: 60 req/min
Таймфреймы: 1m, 5m, 15m, 1h, 4h, 1d
Формат свечи: [timestamp, open, high, low, close, volume]
Символы KASE: KKGB.KZ, HSBK.KZ, KZTK.KZ
Символы US: AAPL.US, MSFT.US, TSLA.US
Paper mode: isPaper=true → paper-trade.service (не реальный API)
Docs: https://tradernet.com/tradernet-api
