---
title: SaaS metrikalari prognozi Excel’siz — 6–24 oyga
description: MRR, ARR va o‘sishni jadvalsiz qanday prognoz qilish mumkin: joriy qiymat va sur’atni kiriting, 6–24 oylik egri chiziqni ko‘ring va $1M ARR rejasi real yoki yo‘qligini tekshiring.
date: 2026-06-01
keywords: mrr prognozi, saas metrikalari prognozi, tushum o‘sishi prognozi, t2d3, excel’siz arr proyeksiyasi
embed: mrrGrowthRate
---

# SaaS metrikalari prognozi Excel’siz — 6–24 oyga

«$1M ARR’ga qachon yetamiz?» — bu savol har bir board-meeting’da beriladi. Odatda javob murakkab foiz formulasi yozilgan Excel jadvalida yashaydi va uni muallifidan boshqa hech kim tushunmaydi.

O‘sish prognozi — bitta formula, unga Excel kerak emas. Joriy qiymat va oylik sur’at yetarli.

## Prognoz matematikasi bir qatorda

> **N oydan keyingi MRR = hozirgi MRR × (1 + sur’at)^N**

Bu murakkab foiz. Aynan shuning uchun oylik sur’atdagi kichik farq bir yildan keyin ulkan farqqa aylanadi:

| MoM sur’at | 12 oydan keyin | 24 oydan keyin |
|------------|----------------|----------------|
| 5% | ×1.80 | ×3.23 |
| 10% | ×3.14 | ×9.85 |
| 15% | ×5.35 | ×28.6 |
| 20% | ×8.92 | ×79.5 |

Oylik sur’atning har bir +1 foiz punkti bir yillik masofada o‘nlab foiz farq beradi — shuning uchun sur’atni «yetkazib olish» ko‘ringanidan muhimroq.

## Prognozni bir daqiqada qanday qurish mumkin

1. [MRR Growth Rate](/uz/mrrGrowthRate) kalkulyatorini oching.
2. Oy boshi va oy oxiridagi MRR’ni kiriting — kalkulyator **MoM sur’atingizni** ko‘rsatadi.
3. Proyeksiyaga qarang: shu sur’atda tushum 6–24 oydan keyin qayerga chiqadi.
4. Sur’atni o‘zgartirib, egri chiziq qanday o‘zgarishini ko‘ring — bu bitta ham formulasiz What-If ssenariylari.

**Maslahat:** oxirgi oyni emas, sur’atning **oxirgi 3 oylik o‘rtachasini** (trailing 3-month average) oling — bitta katta shartnoma prognozni buzib yuboradi.

## T2D3 bilan solishtirish — $100M ga yo‘l realmi

**T2D3** (Triple, Triple, Double, Double, Double) — 5 yilda $1M → $100M ARR’ning etalon trayektoriyasi:

| Yil | ARR | YoY | ≈ MoM |
|-----|-----|-----|-------|
| 1 | $3M | 3× | ~9.5% |
| 2 | $9M | 3× | ~9.5% |
| 3 | $18M | 2× | ~6% |
| 4 | $36M | 2× | ~6% |
| 5 | $72M | 2× | ~6% |

Agar joriy sur’atdagi prognozingiz bu egri chiziqdan ancha pastga ketsa — bu board uchun signal: yo o‘sishni tezlatish, yo raund maqsadini qayta ko‘rib chiqish kerak. Prognoz «o‘samiz deb umid qilamiz»ni aniq raqam va sanaga aylantiradi.

## Prognoz qayerda CHALG‘ITADI

1. **Sur’at doimiy emas** — miqyos oshgani sari egri chiziq doim sekinlashadi ($100M ARR’da 20% MoM ushlab bo‘lmaydi). Qat’iy sur’atli prognoz uzoq masofada haddan tashqari optimistik.
2. **Kichik baza** — $5k→$7k = 40% MoM, lekin bu takrorlanmaydi.
3. **Mavsumiylik** — e-commerce’ning 4-choragi ≠ SaaS’ning 1-choragi; normallashtiring.
4. **Sof o‘sish prognozida churn hisobga olinmagan** — yuqori churn bilan yuqori MoM = mo‘rt o‘sish ([Quick Ratio](/uz/quickRatio) bilan solishtiring).

Shuning uchun prognoz — va’da emas, balki **ssenariylar oralig‘i**: konservativ (churn ta’siri bilan), bazaviy (trailing average) va optimistik.

## Xulosa

SaaS metrikalari prognozi Excel’ni talab qilmaydi — bu bitta murakkab foiz formulasi, uni kalkulyator siz uchun 6–24 oyga quradi. Joriy qiymat va trailing sur’atni kiriting, egri chiziqni T2D3 bilan solishtiring, ssenariylar uchun sur’atni o‘zgartiring — shunda board-meeting’da «umid qilamiz» o‘rniga halol raqam paydo bo‘ladi.

**MRR Growth va prognozingizni quyida hisoblang** — ichki kalkulyator sur’at, proyeksiya va bosqich bo‘yicha benchmarkni ko‘rsatadi.

---

### Qo‘shimcha resurslar

- [/uz/mrrGrowthRate](/uz/mrrGrowthRate) — MRR Growth Rate + proyeksiya
- [/uz/mrr](/uz/mrr) — MRR · [/uz/arr](/uz/arr) — ARR (MRR × 12)
- [/uz/quickRatio](/uz/quickRatio) — Quick Ratio (o‘sish barqarorligi)
- [/uz/blog/mrr-growth-rate-yc](/uz/blog/mrr-growth-rate-yc) — nega YC 5-7% MoM talab qiladi
