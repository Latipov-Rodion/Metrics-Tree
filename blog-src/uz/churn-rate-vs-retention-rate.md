---
title: Churn rate va retention rate — mijozlar ketishi va tushum yo‘qotilishi: nimani hisoblash kerak
description: Churn va retention — shunchaki «100% minus bir-biri» emas. Customer churn, revenue churn, GRR va NRR bitta misolda, oylik churn yillikka qanday aylanadi, sohalar bo‘yicha me’yorlar va odatiy xatolar.
date: 2026-09-27
keywords: churn va retention farqi, churn rate va retention rate, mijozlar ketishi va ushlab qolish farqi, customer churn, revenue churn, tushum yo‘qotilishi, churn formulasi, retention rate formulasi
embed: churn
---

# Churn rate va retention rate — mijozlar ketishi va tushum yo‘qotilishi: nimani hisoblash kerak

«Churn 3%, demak retention 97%» — rasman to‘g‘ri, lekin o‘xshashlik shu yerda tugaydi. Retention’ni shunday hisoblash mumkinki, u 100% dan oshib ketadi. Mijozlar churn’i past, tushum churn’i esa yuqori bo‘lishi mumkin. Oyiga 97% retention esa bir yilda 70% dan kamga aylanadi. Bu metrikalarning qanday turlari borligi va qaysi birini qachon ishlatishni ko‘rib chiqamiz.

## Ta’riflar va formulalar

**Customer Churn Rate = Davrda ketgan mijozlar / Davr boshidagi mijozlar × 100%**

Davr davomida kelgan yangi mijozlar maxrajga kirmaydi.

**Customer Retention Rate (CRR) = (Davr oxiridagi mijozlar − Davrdagi yangilar) / Davr boshidagi mijozlar × 100%**

Bitta davr va bitta baza uchun CRR = 100% − Customer Churn. Lekin faqat yangi mijozlarni ayirganda — aks holda «retention» o‘sish bilan aralashib ketadi.

**Gross Revenue Churn = (Churned MRR + Contraction MRR) / Davr boshidagi MRR × 100%**

Xuddi shu, lekin pulda: ketganlar va tarifni pasaytirganlar tufayli qancha takroriy tushum yo‘qotildi. Teskari metrika — **GRR = 100% − Gross Revenue Churn**.

**NRR = (Davr boshidagi MRR + Expansion − Churned − Contraction) / Davr boshidagi MRR × 100%**

Mavjud mijozlarning apsellarini ham hisobga oladi, shuning uchun 100% dan katta bo‘lishi mumkin.

**Kogorta retention’i** — kogorta foydalanuvchilarining N kun yoki oydan keyin faol bo‘lgan ulushi. Bu mahsulot metrikasi: u «obunani uzaytiryaptimi» emas, «odamlar qaytyaptimi» degan savolga javob beradi.

## Misol: SaaS kompaniyaning bir oyi

Oy boshida:
- Mijozlar: **1 000**, MRR: **$100 000**

Oy davomida:
- Jami MRR’i **$4 000** bo‘lgan **30** mijoz ketdi
- Tarif pasaytirishlar (contraction): **$1 000**
- Tarif ko‘tarishlar (expansion): **$4 000**
- **60** yangi mijoz keldi

Oy oxiridagi mijozlar: 1 000 − 30 + 60 = **1 030**

Customer churn = 30 / 1 000 = **3%**
CRR = (1 030 − 60) / 1 000 = **97%**
«Sodda» retention = 1 030 / 1 000 = 103% — xato: ichida yangi mijozlar yashiringan
Gross revenue churn = (4 000 + 1 000) / 100 000 = **5%** → GRR = **95%**
NRR = (100 000 + 4 000 − 4 000 − 1 000) / 100 000 = **99%**

Bu raqamlar nima deydi:
- Tushum churn’i (5%) mijozlar churn’idan (3%) yuqori. Ketgan mijozning o‘rtacha MRR’i — $133, baza bo‘yicha esa $100: yirikroq akkauntlar ketyapti. Faqat customer churn buni yashirgan bo‘lardi.
- Apsellar yo‘qotishlarni deyarli qoplaydi, lekin NRR baribir 100% dan past: yangi savdosiz tushum qisqaradi.
- MetricsTree’ning SaaS chegaralari bo‘yicha oyiga 3% churn — «yomon» (>2%). SaaS uchun me’yor — oyiga 0.5–2%, a’lo — <0.5%. Universal shkala bo‘yicha (<5% yaxshi) o‘sha 3% normal ko‘rinardi — shuning uchun o‘z sohangiz bilan solishtirish muhim.

## Oylik churn × 12 ≠ yillik

Retention murakkab foiz kabi jamlanadi:

**Yillik retention = (1 − oylik churn)^12**

| Oylik churn | 12 oydagi retention | Yillik churn |
|-------------|---------------------|--------------|
| 1% | 88.6% | 11.4% |
| 2% | 78.5% | 21.5% |
| 3% | 69.4% | 30.6% |
| 5% | 54.0% | 46.0% |
| 10% | 28.2% | 71.8% |

Misolimizda oyiga 97% — bir yilda 70% dan kam. Mijozning o‘rtacha «umri» ≈ 1 / oylik churn = 1 / 0.03 ≈ **33 oy** — bu raqam to‘g‘ridan-to‘g‘ri [LTV](/uz/ltv)’ga kiradi.

Tushumga ham shu tegishli: GRR va NRR chegaralari odatda yil uchun beriladi. Oyiga 95% GRR, sur’at saqlansa, yiliga taxminan 0.95^12 ≈ 54% — bu SaaS me’yoridan (85–95%) ancha past.

## Taqqoslash jadvali

| Metrika | Nimani hisoblaydi | >100% bo‘lishi mumkinmi? | Nima uchun |
|---------|-------------------|--------------------------|------------|
| Customer churn | Ketgan mijozlar ulushi | Yo‘q | Baza sog‘lig‘i, LTV hisobi |
| Customer retention (CRR) | Qolgan mijozlar ulushi | Yo‘q (yangilar ayirilsa) | Xuddi shu, ijobiy ifodada |
| Gross revenue churn / GRR | Apsellarsiz tushum yo‘qotilishi | GRR — yo‘q | Mahsulot sifati va puldagi retention |
| NRR | Apsellar bilan baza tushumi | Ha | Yangi savdosiz o‘sish, SaaS’ni baholash |
| Kogorta retention’i | N kundan keyin kogorta faolligi | Yo‘q | Mahsulot, onboarding, odat |

## Sohalar bo‘yicha me’yorlar

MetricsTree chegaralari bo‘yicha oylik customer churn:

| Soha | A’lo | Me’yor | Yomon |
|------|------|--------|-------|
| **SaaS** | <0.5% | 0.5–2% | >2% |
| **E-commerce** | <3% | 3–8% | >8% |
| **Mobil ilovalar** | <5% | 5–15% | >15% |
| **Media** | <2% | 2–7% | >7% |

SaaS uchun GRR: <85% yomon, 85–95% me’yor, >95% yaxshi, >97% a’lo. SaaS uchun NRR: <90% yomon, 90–100% me’yor, 100–120% yaxshi, >130% a’lo.

Alohida — [Retention](/uz/retention) kalkulyatorining shkalasi (<30% yomon, 30–60% o‘rtacha, >60% yaxshi). U oylik CRR’ni emas, davrdagi kogorta retention’ini tasvirlaydi. Oylik 97% CRR’ni bu shkala bilan solishtirish noto‘g‘ri — bular turli metrikalar.

## Qachon nimadan foydalanish kerak

- **Customer churn** — B2C obunalar va tariflari o‘xshash SMB SaaS, bu yerda barcha mijozlar chek bo‘yicha taxminan teng. LTV uchun kerak.
- **Revenue churn va GRR** — mijozlar cheklari keskin farq qilsa (B2B, o‘rinli tariflar). Shunchaki logotiplarni emas, pul yo‘qotayotganingizni ko‘rsatadi.
- **NRR** — SaaS biznesni va apsellar samaradorligini baholash.
- **Kogorta retention’i** — mahsulot qarorlari: onboarding, aktivatsiya, odat.

## Odatiy xatolar

### 1. Retention’ni yangi mijozlarni ayirmasdan hisoblash
O‘sayotgan bazada oxiri / boshi 100% dan katta «retention» beradi va churn’ni yashiradi.

### 2. B2B’da faqat mijozlar churn’iga qarash
$50 lik 10 mijozning ketishi va $5 000 lik 1 mijozning ketishi — butunlay boshqa oylar, garchi ikkinchisi customer churn bo‘yicha yaxshiroq ko‘rinsa ham.

### 3. Oylik churn’ni 12 ga ko‘paytirish
Oyiga 3% — yiliga 36% emas, 30.6%. Yillikni oylikka teskari o‘tkazishda ham murakkab foiz kerak.

### 4. Segmentlarni aralashtirish
Enterprise ham, self-serve ham bor bazadagi o‘rtacha churn na unisi, na bunisi haqida hech narsa demaydi. Segmentlar bo‘yicha hisoblang.

### 5. «Bekor qildi» va «ketdi»ni adashtirish
Yillik shartnomadagi avtouzaytirishni o‘chirgan mijoz hali to‘layapti. Mijoz qaysi paytda ketgan hisoblanishini belgilab qo‘ying va qoidani o‘zgartirmang.

## Xulosa

Churn va retention faqat mijozlar uchun va faqat bitta davrda bir tanganing ikki tomoni. Pul, apsellar va uzun ufqlar paydo bo‘lishi bilan alohida metrikalar kerak: revenue churn, GRR, NRR va kogorta retention’i. Mijozlar va pul churn’ini birga hisoblang — ular orasidagi farq ko‘pincha raqamlarning o‘zidan muhimroq.

**Churn’ingizni quyidagi kalkulyatorda hisoblang**, keyin GRR va NRR’ni. Churn, retention, GRR, NRR va yana 65 ta metrikaning formula va chegaralari bepul [PDF-shpargalkada](/uz/benchmarks) jamlangan.

---

### Qo‘shimcha resurslar

- [/uz/retention](/uz/retention) — Retention kalkulyatori
- [/uz/grr](/uz/grr) — Gross Revenue Retention
- [/uz/nrr](/uz/nrr) — Net Revenue Retention
- [/uz/ltv](/uz/ltv) — churn asosidagi LTV
- [/uz/blog/retention-rate-benchmarks](/uz/blog/retention-rate-benchmarks) — sohalar bo‘yicha retention me’yorlari
- [/uz/blog/churn-reduction-saas](/uz/blog/churn-reduction-saas) — SaaS’da churn’ni qanday kamaytirish mumkin
