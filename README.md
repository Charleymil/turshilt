# ISA — 2027 оны шинэ жилийн мэндчилгээ

ISA — Олон Улсын Стандартын Академийн хамтрагч байгууллага, түншүүдэд зориулсан шинэ жилийн мэндчилгээний вэб апп.

## Ажиллуулах

```bash
npm install
npm run dev
```

## Засварлах гол файл

Бүх текст, карт, урилга, холбоо барих мэдээлэл `src/config/greetingConfig.ts` дотор байна.

- Хувийн мэндчилгээ: `/?to=Монгол+Банк&note=Нэмэлт+үг`
- Эрхийн бичиг: `/?voucher=100`, `/?voucher=300`, `/?voucher=400`, `/?voucher=none`
- Холбоос үүсгэгч: `/share`
- Видео: `cards[].videoUrl` талбарт YouTube эсвэл MP4 холбоос оруулна
- Гарын үсэг: `letter.signature.directorName`, `photoUrl`, `signatureUrl` талбарыг бөглөнө

## Лого

- `public/logos/isa-logo-dark.svg` — бараан дэвсгэрт
- `public/logos/isa-logo-light.svg` — цайвар дэвсгэрт
