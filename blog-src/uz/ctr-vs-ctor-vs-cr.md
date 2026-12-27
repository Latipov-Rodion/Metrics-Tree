---
title: CTR, CTOR va CR — email va reklamada farqi nimada
description: CTR — ko‘rsatishlar yoki yetkazilgan xatlardan kliklar, CTOR — ochilganlardan kliklar, CR — maqsadli harakatga konversiya. Formulalar, email-tarqatma va reklama kampaniyasi misoli, me’yorlar va nega yuqori CTR ba’zan yomon belgi.
date: 2026-09-28
keywords: ctr va ctor farqi, ctr va cr farqi, ctor nima, click to open rate, bosiluvchanlik, konversiya, email ctr, ctr formulasi, ctor formulasi
embed: ctr
---

# CTR, CTOR va CR — email va reklamada farqi nimada

Tarqatma hisobotida CTR 3%, CTOR 13.6%, konversiya esa — kim hisoblaganiga qarab goh 15%, goh 0.45%. Barcha raqamlar bitta xatni tasvirlaydi. Bu metrikalar voronkaning turli qadamlarini o‘lchaydi va turli maxrajlarga bo‘linadi — ularni adashtirsangiz, noto‘g‘ri narsani «yaxshilab» qo‘yish oson.

## Ta’riflar va formulalar

**CTR (Click-Through Rate) = Kliklar / Ko‘rsatishlar × 100%**

Reklamada maxraj — ko‘rsatishlar. Email’da — yetkazilgan xatlar: CTR = noyob kliklar / yetkazilgan. CTR «ko‘rganlarning qancha qismi bosdi» degan savolga javob beradi.

**CTOR (Click-to-Open Rate) = Noyob kliklar / Noyob ochilishlar × 100%**

Faqat email uchun metrika. Xat mazmuni uni ochganlarni qanchalik ishontirganini ko‘rsatadi. Xat mavzusi CTOR’ga deyarli ta’sir qilmaydi — faqat kontent, taklif va tugma.

**CR (Conversion Rate) = Konversiyalar / Tashrifchilar × 100%**

Maqsadli harakatni — xarid, ro‘yxatdan o‘tish, ariza — bajarganlar ulushi. Maxrajni doim aniqlashtirish kerak: sayt tashrifchilari, kliklar yoki yetkazilgan xatlar.

Email uchun uchalasi bog‘langan:

**CTR = Open Rate × CTOR**

## 1-misol: email-tarqatma

Internet-do‘konning promo-tarqatmasi:
- Yetkazilgan: **20 000**
- Noyob ochilishlar: **4 400**
- Noyob kliklar: **600**
- Buyurtmalar: **90**

Open Rate = 4 400 / 20 000 = **22%**
CTR = 600 / 20 000 = **3%**
CTOR = 600 / 4 400 = **13.6%**
CR (kliklardan) = 90 / 600 = **15%**
CR (yetkazilganlardan) = 90 / 20 000 = **0.45%**

Tekshirish: 22% × 13.6% ≈ 3% ✓

MetricsTree chegaralari bo‘yicha: Open Rate 22% — me’yor (15–25%), CTOR 13.6% — me’yor (10–20%), e-commerce promo-tarqatmalari uchun mo‘ljal 8–15%. CTR’ni oshirish uchun qaysi ko‘paytuvchi zaifroq ekanini tushunish kerak: xat mavzusi va jo‘natuvchi obro‘si (open rate) yoki mazmun (CTOR).

### Apple Mail Privacy Protection tuzog‘i
Apple MPP xatlarni avtomatik yuklaydi va ularni ochilgan deb belgilaydi. iPhone ulushi katta bazalarda hisobotdagi open rate ko‘pincha 35–45% bo‘ladi. Deylik, hisobotda 4 400 emas, **8 000** ochilish ko‘rsatilgan. Unda CTOR = 600 / 8 000 = **7.5%** — rasman «yomon» (<10%), garchi xat o‘sha-o‘sha bo‘lsa ham. Shuning uchun so‘nggi yillarda CTOR va open rate’ni bitta baza ichida vaqt bo‘yicha solishtirish, kliklar va yetkazilganlardan CTR’ni esa tarqatmalar orasida solishtirish ishonchliroq.

## 2-misol: reklama kampaniyasi

Ikki kreativ versiya, bir xil **200 000** ko‘rsatish, CPM **$9.60** → har biriga **$1 920** byudjet:

| | A kreativ | B kreativ |
|--|-----------|-----------|
| CTR | 1.2% | 2.4% |
| Kliklar | 2 400 | 4 800 |
| Haqiqiy CPC | $0.80 | $0.40 |
| CR (klik → buyurtma) | 2.5% | 1% |
| Buyurtmalar | 60 | 48 |
| CPA | **$32** | **$40** |

B kreativ — «klikbeyt»: CTR ikki baravar yuqori, kliklar ikki baravar arzon. Lekin u xarid qilmoqchi bo‘lmagan odamlarni jalb qiladi va yakuniy buyurtma narxi 25% ga yuqori chiqadi.

MetricsTree’ning e-commerce chegaralari bo‘yicha: A’ning CTR’i (1.2%) — me’yor (1–2%), B’ning CTR’i (2.4%) — yaxshi (>2%). A’ning CR’i (2.5%) — me’yor (1–4%), B’ning CR’i (1%) — me’yorning quyi chegarasi. Ikkalasining CPA’si xarid uchun $5–$40 mo‘ljali doirasida, lekin B — eng chetida. CTR bo‘yicha optimallashtirsangiz, yomonroq variantni tanlagan bo‘lardingiz.

## Taqqoslash jadvali

| | CTR | CTOR | CR |
|--|-----|------|----|
| Surat | Kliklar | Noyob kliklar | Maqsadli harakatlar |
| Maxraj | Ko‘rsatishlar / yetkazilgan xatlar | Noyob ochilishlar | Tashrifchilar / kliklar |
| Qayerda qo‘llanadi | Reklama va email | Faqat email | Sayt, lending, voronka |
| Nimani o‘lchaydi | E’lon yoki xatning umumiy jozibadorligi | Xat kontentining sifati | Sahifa va taklifning sota olish qobiliyati |
| Nimaga ta’sir qiladi | Klik narxi, trafik hajmi | Tarqatma CTR’i | CPA, CAC, tushum |

## Me’yorlar

MetricsTree kalkulyatorlarining soha chegaralaridan mo‘ljallar:

| Soha | CTR (reklama) | CR | CTOR |
|------|---------------|----|------|
| **Universal** | <0.5% yomon, 0.5–2% me’yor, >2% yaxshi | <1% yomon, 1–3% me’yor, >3% yaxshi | <10% yomon, 10–20% me’yor, >20% yaxshi |
| **SaaS** | <1% yomon, 2–5% me’yor, >5% yaxshi | <2% yomon, 2–8% me’yor, >8% yaxshi | B2B: 10–20%, triggerli xatlarda yuqoriroq |
| **E-commerce** | <0.5% yomon, 1–2% me’yor, >2% yaxshi | <1% yomon, 1–4% me’yor, >4% yaxshi | promo: 8–15% |
| **Mobil ilovalar** | <0.5% yomon, 1–3% me’yor, >3% yaxshi | <1% yomon, 1–5% me’yor, >5% yaxshi | onboarding seriyalari: 15–25% |
| **Media** | <2% yomon, 3–8% me’yor, >8% yaxshi | <0.5% yomon, 0.5–2% me’yor, >2% yaxshi | newsletter’lar: 12–22% |

CTR formatga kuchli bog‘liq: bannerlar uchun mo‘ljal — 0.1% dan yuqori, qidiruv reklamasi uchun — 2% dan yuqori.

## Qachon nimadan foydalanish kerak

- **CTR** — e’lonlar, kreativlar va xat mavzularini o‘zaro solishtirish; klik nega qimmatligini tushunish uchun.
- **CTOR** — xat kontenti va taklifini mavzu va yetkazilishdan alohida baholash uchun.
- **CR** — lending, taklif va trafik sifatini baholash uchun. Aynan CR CPC bilan birga [CPA](/uz/cpa)’ni belgilaydi.

Kampaniyaning asosiy metrikasi — alohida CTR ham, CR ham emas, balki natija narxi: CPA yoki CAC. CTR va CR — unga ta’sir qiladigan richaglar.

## Odatiy xatolar

### 1. Reklamani CTR bo‘yicha optimallashtirish
Yuqori CTR klik narxini pasaytiradi, lekin sotuvni kafolatlamaydi. CTR’ga doim CR va CPA bilan birga qarang.

### 2. CTR va CTOR’ni solishtirish
«Bizda CTR 3%, raqobatchida esa 13%» — ehtimol, raqobatchi aslida CTOR bo‘lgan narsani CTR deb atayapti. Maxrajni aniqlashtiring.

### 3. CR’ning maxrajini ko‘rsatmaslik
Kliklardan 15% va yetkazilgan xatlardan 0.45% — bitta tarqatma. Maxrajsiz raqam ma’nosiz.

### 4. Noyob emas, barcha kliklarni hisoblash
Besh marta bosgan bir kishi CTR va CTOR’ni oshirib ko‘rsatadi. Email uchun noyob kliklardan foydalaning.

### 5. Apple MPP’dan keyin open rate’ga ishonish
Avtomatik «ochilishlar» open rate’ni oshirib, CTOR’ni pasaytirib ko‘rsatadi. O‘z bazangiz ichidagi trendlarni solishtiring va kliklarga tayaning.

## Xulosa

CTR — e’tibor haqida, CTOR — xat mazmuni haqida, CR — sota olish qobiliyati haqida. Uchalasi ham oraliq qadamlar, kampaniya yakuni esa — natija narxi. Past CR bilan yuqori CTR — mukofot uchun sabab emas, xavotirli signal.

**CTR’ni quyidagi kalkulyatorda hisoblang**, keyin CTOR va CR’ni. CTR, CTOR, CR, Open Rate va yana 65 ta metrikaning formula va chegaralari bepul [PDF-shpargalkada](/uz/benchmarks) jamlangan.

---

### Qo‘shimcha resurslar

- [/uz/ctor](/uz/ctor) — CTOR kalkulyatori
- [/uz/openRate](/uz/openRate) — Email Open Rate
- [/uz/cr](/uz/cr) — Conversion Rate
- [/uz/cpc](/uz/cpc) — klik narxi
- [/uz/cpa](/uz/cpa) — maqsadli harakat narxi
- [/uz/blog/ecommerce-conversion-rate-benchmarks](/uz/blog/ecommerce-conversion-rate-benchmarks) — internet-do‘kon konversiyasi me’yorlari
