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
- Өөрийн мэндчилгээний текст `/share` хуудасны `Мэндчилгээний өөрийн текст` талбарт бичигдэнэ
- Эрхийн бичиг: `/?voucher=100`, `/?voucher=300`, `/?voucher=400`, `/?voucher=none`
- Эрхийн бичгийн код: `/?voucher=100&code=ISA-2027-4K9M`
- Холбоос үүсгэгч: `/share`
- Хүлээн авсан эрхийн бичгийн жагсаалт `/share` хуудсан дээр байна. Жагсаалтыг `VOUCHER_STAFF_TOKEN`-оор нээнэ.
- Имэйл мэдэгдэл `RESEND_API_KEY` эсвэл `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` тохируулсан үед `training@isa.edu.mn` руу илгээнэ.
- Имэйл илгээхдээ `/share` дээр гарчиг болон имэйл загварыг хуулж Gmail, Outlook руу буулгана
- Гарын үсэг: `letter.signature.directorName`, `photoUrl`, `signatureUrl` талбарыг бөглөнө

## Лого

- `public/logos/isa-logo-dark.svg` — бараан дэвсгэрт
- `public/logos/isa-logo-light.svg` — цайвар дэвсгэрт
