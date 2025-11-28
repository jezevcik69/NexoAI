# NexoAI Web

Webová verze NexoAI - běží v prohlížeči.

## Spuštění

1. Ujistěte se, že běží backend server:
```bash
cd ../server
npm run dev
```

2. Spusťte web aplikaci:
```bash
npm install
npm run dev
```

3. Otevřete prohlížeč na `http://localhost:5173`

## Build pro produkci

```bash
npm run build
```

Výstup bude v `dist/` složce.

## Rozdíly oproti desktop verzi

- Běží v prohlížeči (žádná instalace)
- Používá stejný backend API jako desktop a mobile
- API klíče se ukládají do localStorage
