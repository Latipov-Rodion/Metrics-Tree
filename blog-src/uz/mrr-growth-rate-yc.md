---
title: MRR Growth Rate — nega YC 5-7% MoM talab qiladi
description: MRR Growth Rate = obuna tushumining MoM o‘sishi. Y Combinator standarti oyiga 5-7%, T2D3 modeli va o‘sishni 5 richag orqali qanday tezlatish mumkin.
date: 2026-04-17
keywords: mrr growth rate, y combinator metrikasi, T2D3, MRR growth formulasi, saas o‘sishini qanday tezlatish
embed: mrrGrowthRate
---

# MRR Growth Rate — nega YC 5-7% MoM talab qiladi

Y Combinator’da Paul Graham har bir office hours’da takrorlaydigan ichki benchmark bor:

> «**A startup is a company designed to grow fast. We typically look for 5-7% week-over-week revenue growth at YC.** Agar 1% qilayotgan bo‘lsangiz — bu boshlanishi.»

Bu rasmiy standart. YC’ga ariza topshirayotgan bo‘lsangiz — bu arizangizdagi **birinchi** raqam.

## Formula

> **MRR Growth Rate (MoM) = (oy oxiridagi MRR − oy boshidagi MRR) / oy boshidagi MRR × 100%**

Misol: $80k → $88k = (88−80) / 80 = 10%.

**Murakkab foiz orqali yillikka o‘tkazish:**
```
Annual growth = (1 + monthly)^12 − 1
```
- 5% MoM → yiliga 79%
- 10% MoM → yiliga 213%
- 15% MoM → yiliga 435%
- 20% MoM → yiliga 791%

Murakkab foiz shafqatsiz ishlaydi — MoM’ning har bir foiz punkti yillik o‘sishga o‘nlab foiz qo‘shadi.

## Bosqichlar bo‘yicha benchmarklar

| Bosqich | Sog‘lom MoM | A’lo |
|---------|-------------|------|
| Pre-PMF | O‘zgaruvchan | Har qanday barqaror |
| Seed (post-PMF) | 15-20% | 25%+ |
| Series A | 10-15% | 20% |
| Series B | 7-10% | 12% |
| Series C+ | 5-7% | 10% |
| Ommaviy SaaS | 2-3% MoM (= 30-50% YoY) | 5%+ |

**Egri chiziq egiladi** — $100M ARR’da 20% MoM ushlab turishning iloji yo‘q (bu oyiga $20M yangi MRR = yiliga qo‘shimcha $240M).

## T2D3 — Stripe / Bessemer standarti

**T2D3** = **Triple, Triple, Double, Double, Double** (5 yilda $1M ARR → $100M):

| Yil | ARR | YoY |
|-----|-----|-----|
| 0-yil | $1M | — |
| 1-yil | $3M | 3× (triple) |
| 2-yil | $9M | 3× (triple) |
| 3-yil | $18M | 2× (double) |
| 4-yil | $36M | 2× |
| 5-yil | $72M | 2× |

MoM’dagi ekvivalenti:
- 1-2-yil (yiliga 3×) = ~9.5% MoM
- 3-5-yil (yiliga 2×) = ~6% MoM

T2D3 — bu **IPO’ga yo‘l**. Yetakchi venchur fondlari bu sur’atdan past kompaniyalar $100M ARR’ga yetmaydi deb hisoblaydi.

## YC’ning «5-7% WoW»i tarjimada

**HAFTASIGA** 5-7% = **OYIGA** 23-32% = **YILIGA** 1300-2900%.

Bu **faqat erta bosqich uchun**, odatda $0-$100k MRR. $100k MRR’dan oshgach — MoM kuzatuviga o‘tasiz.

## MRR o‘sishini qanday tezlatish — 5 richag

### 1. O‘sish bosqichida channel-market fit product-market fit’dan muhimroq
Miqyosda **1 ta ishlaydigan kanal** 5 ta o‘rtamiyona kanaldan yaxshi. O‘zingiznikini toping:
- B2B SaaS: outbound savdo, kontent+SEO, pulli ijtimoiy tarmoqlarda ABM
- PLG / freemium: virusli halqalar, hamjamiyat, integratsiyalar
- E-commerce: pulli ijtimoiy tarmoqlar, influenserlar, retargeting

Kuchni sochmang — bitta kanal o‘zini oqlayotgan ekan, unga ikki baravar kuch bering.

### 2. Yillik tarif → darhol +5-15% MRR
Narxlashni yillik oldindan to‘lovga o‘tkazish:
- Takroriy tushumni matematik jihatdan oshiradi
- Churn’ni keskin kamaytiradi
- Naqd pulni oldinga suradi

12 oylik majburiyat evaziga yillik tarifga −15% chegirma — mijoz uchun oson qaror.

### 3. Har 12 oyda narxni qayta ko‘rib chiqish
Narxga +10-15% = 3 oy ichida MRR’ga +10-15% (mavjud mijozlar va yangi ro‘yxatdan o‘tganlarga joriy etilgach).

18 oydan beri narxni ko‘tarmagan bo‘lsangiz — darhol ko‘taring.

### 4. Expansion tushumi ≠ yangi mijoz tushumi
Mavjud mijozdan kengayishning CAC’i ~$0:
- Seat-based pricing (jamoa bilan o‘sadi)
- Usage-based (foydalanish bilan o‘sadi)
- Pog‘onali upgrade’lar

NRR >115% yangi mijozlarsiz ~10% o‘sishni «bepul» beradi.

### 5. ICP’ga fokus — mos kelmaydigan segmentlardan voz keching
G‘alati tuyuladi: foydalanuvchilarning 30% idan (mos kelmaydigan, churn’i yuqori, support’ni band qiladigan) voz keching → jamoa kuchi mos segmentga bo‘shaydi → u yerda o‘sish tezlashadi.

«Kam — ko‘p demak» B2B SaaS’da chindan ham ishlaydi.

## Real misollar

**Slack 2014:**
- Ishga tushgandan keyin 5 oyda $0 → $1M ARR
- O‘rtacha MoM ~100%

**Notion 2018:**
- 18 oyda $1M → $10M ARR
- O‘rtacha MoM ~14%

**Figma 2017-2018:**
- 12 oyda $1M → $4M
- O‘rtacha MoM ~12%

Bularning barchasi — **istisnolar**. Post-PMF SaaS uchun sog‘lom o‘sish = 10-15% MoM. Barqaror 20%+ qilayotgan bo‘lsangiz — unicorn sur’atidasiz.

## MoM o‘sish qachon CHALG‘ITADI

1. **Kichik baza** — $5k → $7k = 40% MoM. Uzoq muddat uchun ko‘rsatkich emas.
2. **Bitta katta shartnoma** — 4-chorakdagi enterprise bitim keyingi oylarni buzib ko‘rsatadi.
3. **Yillik shartnomalar oyma-oy yoki oldindan hisoblanishi** — narxlashni o‘zgartirish hisobotga ta’sir qiladi.
4. **Aksiya va chegirmalar** — Black Friday’dagi MoM ≠ me’yor.

Normallashtirilgan manzara uchun **oxirgi 3 oylik o‘rtacha MoM**’dan foydalaning.

## YC arizasi bilan bog‘liqligi

YC ariza shaklida aynan shunday savol bor: «What is your MoM growth rate?»

Ular bu raqam bo‘yicha **saralamaydi**, lekin 5-7% MoM — kuchli signal. Kamroq bo‘lsa — tushuntirish kerak (uzun savdo sikli, yaqinda ishga tushirilgan va h.k.). Ko‘proq bo‘lsa — darhol e’tibor tortadi.

## Xulosa

MRR Growth Rate — **kompaniyaning pulsi**. $100k MRR’gacha haftalik, undan keyin oylik o‘lchang. Oxirgi 3 oylik o‘rtachangizni biling. Erta bosqichdagi SaaS uchun 10%+ MoM’ni mo‘ljallang — shunda $100M ARR’ga T2D3 yo‘li real bo‘ladi.

**MRR Growth’ingizni quyida hisoblang** — benchmark va proyeksiya bilan.

---

### Qo‘shimcha resurslar

- [/uz/mrr](/uz/mrr) — MRR kalkulyatori
- [/uz/arr](/uz/arr) — ARR kalkulyatori (MRR × 12)
- [/uz/ruleOf40](/uz/ruleOf40) — Rule of 40 (o‘sish — formulaning yarmi)
- [/uz/blog/rule-of-40-saas](/uz/blog/rule-of-40-saas) — Rule of 40 batafsil
- [YC Library — Growth](https://www.ycombinator.com/library)
