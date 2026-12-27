---
title: NRR va GRR — $10B lik SaaS kompaniyani $100M likdan nima ajratadi
description: Net Revenue Retention va Gross Revenue Retention — formulalar, eng yuqori 10% benchmarki (>130%) va nega NRR product-market fit’ning eng kuchli ko‘rsatkichi.
date: 2026-04-27
keywords: nrr, grr, net revenue retention, gross revenue retention, NRR formulasi
embed: nrr
---

# NRR va GRR — $10B lik SaaS kompaniyani $100M likdan nima ajratadi

Barcha SaaS metrikalari ichida aynan **NRR** (Net Revenue Retention) kompaniyangiz unicorn bo‘ladimi yoki o‘rta ligada qoladimi, shuni belgilaydi. Snowflake premium multiplikatorlar bilan baholanadi, chunki ularda NRR ~158%. Datadog — 130%. O‘rtacha ommaviy SaaS’da — 105-110%.

Bu korrelyatsiya emas. Bu sabab.

## Formulalar

**GRR (Gross Revenue Retention):**
```
GRR = (Start MRR − Churn MRR − Contraction MRR) / Start MRR × 100%
```
Faqat yo‘qotishlar. Expansion hisobga olinmaydi. Har doim ≤100%.

**NRR (Net Revenue Retention):**
```
NRR = (Start MRR + Expansion MRR − Churn MRR − Contraction MRR) / Start MRR × 100%
```
Expansion bilan birga. >100% bo‘lishi mumkin.

## Benchmarklar

| Daraja | NRR | GRR |
|--------|-----|-----|
| Ommaviy SaaS’ning eng yuqori 10% i | **>130%** | >95% |
| Eng yuqori chorak | 115-130% | 92-95% |
| Ommaviy SaaS medianasi | 105-115% | 88-92% |
| Yomon | <100% | <85% |
| Halokat | <90% | <75% |

**NRR > 100% degani**: kompaniyangiz bitta ham yangi mijoz olmasa ham o‘sadi. Mavjud mijozlarning kengayishi yo‘qotishlardan ko‘p.

Bu — **SaaS’ning muqaddas kosasi**. Erishsangiz — multiplikatorlar 2-3 baravar oshadi.

## Hisoblash misoli

**SaaS-startap, yil boshida ARR $5M:**
- Yil davomidagi Expansion ARR: $800k (upgrade’lar, o‘rinlar soni o‘sishi)
- Churn ARR: $300k (10 mijoz ketdi)
- Contraction ARR: $100k (5 ta downgrade)

**NRR** = (5000 + 800 − 300 − 100) / 5000 × 100% = 5400 / 5000 = **108%** → sog‘lom

**GRR** = (5000 − 300 − 100) / 5000 × 100% = 4600 / 5000 = **92%** → qoniqarli

NRR − GRR = 108 − 92 = 16 foiz punkti expansion. Bu 10 punktdan yaxshi, 25 punktdan yomon.

## Nega yetakchi SaaS’larda NRR 130-150%

Uch mexanizm:

### 1. O‘sayotgan mijozlar bilan foydalanishga bog‘liq narxlash
Snowflake hisoblash quvvatidan foydalanish uchun haq oladi. Mijoz kichikdan boshlaydi (yiliga $50k), 3 yilda $500k gacha o‘sadi. Bitta mijozda 10 baravar kengayish = ulkan NRR.

### 2. Tabiiy upgrade yo‘liga ega pog‘onali tariflar
HubSpot: Starter → Professional → Enterprise. Har bir pog‘ona narxi 2-3 baravar. Mijozlarning 30% i 18 oy ichida upgrade qiladi = NRR’ga +25-30 punkt.

### 3. Qo‘shimcha mahsulotlarni cross-sell qilish
Datadog Infrastructure Monitoring’dan boshlaydi. Keyin APM, Logs, Security. Har bir qo‘shimcha mahsulot o‘rtacha mavjud mijoz ARR’iga +20% qo‘shadi.

## GRR NRR’dan alohida nimasi bilan foydali

**GRR — mahsulot sog‘lig‘i**. NRR — akkaunt jamoasining sog‘lig‘i.

- GRR <90% — mahsulot yoqmayapti. Savdoni emas, mahsulotni tuzating.
- GRR >95%, lekin NRR <105% — mahsulot joyida, lekin kengayish mexanikasi yo‘q. Narxlashni tuzating.
- GRR <85% — sizda PMF yo‘q. Kengayishni to‘xtating.

## NRR’ni qanday yaxshilash mumkin — 5 richag

### 1. Customer Success funksiyasi
Har $500k-1M ARR’ga bitta CSM yollang. Ularning yagona KPI’i — shu akkauntlarning NRR’i. Muntazam choraklik uchrashuvlar, sog‘lik monitoringi, kengayish imkoniyatlarini aniqlash.

### 2. O‘rin yoki foydalanishga bog‘liq narxlash
Agar sizda mijozga qat’iy narx bo‘lsa — o‘sishga mos modelga o‘ting. Misol: Slack (foydalanuvchiga oyiga $8) mijoz jamoasi bilan birga o‘z-o‘zidan o‘sadi.

### 3. Health scoring
Mahsulotdan foydalanishning 5-10 signalini kuzating → qizil zona → churn’dan 30 kun oldin CSM aralashuvi.

### 4. Yillik oldindan to‘lov rag‘batlari
Yillik shartnoma (oylik o‘rniga):
- Churn’ni matematik jihatdan kamaytiradi
- Naqd pulni oldinga suradi
- Mijozni bir yilga bog‘laydi — kengayish uchun ko‘proq vaqt

### 5. Ko‘p mahsulotli strategiya
Bitta mahsulot = NRR shifti ~120% (faqat tarif pog‘onalari hisobiga). Ko‘p mahsulot = NRR 140%+.

## Bessemer’ning «Net Magic Number» metrikasi

Kamroq tanilgan, lekin kuchli:

> **Net Magic Number = (Net New ARR − Churn ARR) × 4 / S&M xarajatlari**

S&M’ga $1 sarflab, bir yildan keyin $1.2 New ARR olgan, lekin churn’da $0.5 yo‘qotgan bo‘lsangiz → haqiqiy yutuq $0.7. Net Magic Number = 0.7. Bu gross Magic Number = 1.2 dan yomonroq.

Sequoia va Bessemer tobora ko‘proq Gross o‘rniga Net Magic Number’ga qaraydi.

## NRR qachon CHALG‘ITADI

1. **Sekin churn modellari** — yillik shartnomalar. Mijoz $100k lik shartnoma imzolaydi, uzaytirmoqchi emas, lekin bu faqat 12 oydan keyin ko‘rinadi. Uzaytirilmagan paytgacha NRR optimistik ko‘rinadi.

2. **Yirik akkauntlar ulushi** — bitta enterprise mijoz ARR’ning 30% i. U ikki baravar o‘ssa — NRR chiroyli. Ketsa — NRR qulaydi.

3. **Narx oshirilishi** — narxni 20% ga ko‘tarsangiz, NRR bir yil 120%+ bo‘ladi, lekin bu «kengayish» emas, inflyatsiya.

4. **Valyuta tebranishlari** — ko‘p valyutali bizneslarda USD’da hisoblangan NRR kursga qarab siljiydi.

## Xulosa

NRR — SaaS’ni baholashdagi **eng muhim yagona metrika**. Uni har oy biling. 100% dan past bo‘lsa — kengayish strategiyangiz tubdan buzilgan. 110-115% — me’yor, davom eting. >130% — siz eng yuqori 10% dasiz va investorlar o‘zlari sizni izlaydi.

**NRR’ingizni quyida hisoblang** — ichki kalkulyator, benchmark va Goal mode (maqsadli NRR uchun nimaga erishish kerak).

---

### Qo‘shimcha resurslar

- [/uz/grr](/uz/grr) — GRR kalkulyatori alohida
- [/uz/mrr](/uz/mrr) — MRR, NRR uchun asos
- [/uz/quickRatio](/uz/quickRatio) — Quick Ratio, bog‘liq metrika
- [/uz/blog/quick-ratio-saas](/uz/blog/quick-ratio-saas) — Quick Ratio batafsil
- [Bessemer State of the Cloud](https://www.bvp.com/atlas/state-of-the-cloud) — yillik NRR benchmarklari
