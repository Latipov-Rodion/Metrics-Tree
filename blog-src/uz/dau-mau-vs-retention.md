---
title: DAU/MAU va retention — foydalanuvchilar qaytayotganini tushunish uchun nimani kuzatish kerak
description: DAU/MAU foydalanish chastotasini, retention esa vaqt o‘tishi bilan qancha foydalanuvchi qolishini ko‘rsatadi. Formulalar, DAU/MAU bir xil, lekin retention turlicha bo‘lgan ikki ilova misoli, me’yorlar va odatiy xatolar.
date: 2026-09-28
keywords: dau mau va retention farqi, stickiness va retention, dau/mau yoki retention, mahsulot yopishqoqligi, foydalanuvchilarni ushlab qolish, kogorta retention, dau/mau formulasi
embed: retention
---

# DAU/MAU va retention — foydalanuvchilar qaytayotganini tushunish uchun nimani kuzatish kerak

«DAU/MAU 20% — foydalanuvchilar qaytyapti» — bu gapda tushunchalar almashtirib qo‘yilgan. DAU/MAU «hozir faol bo‘lganlar qanchalik tez-tez foydalanadi» degan savolga javob beradi. Retention esa — «kelganlarning qanchasi umuman qoldi» degan savolga. Mahsulot tor yadro uchun juda «yopishqoq» bo‘lib, shu bilan birga deyarli barcha yangi foydalanuvchilarni yo‘qotishi mumkin. Va aksincha.

## Ta’riflar va formulalar

**Stickiness = Oydagi o‘rtacha DAU / MAU × 100%**

DAU — kunlik noyob faol foydalanuvchilar, MAU — oylik. Qulay talqin: DAU/MAU × 30 ≈ foydalanuvchining oydagi o‘rtacha faol kunlari soni. 20% — bu taxminan 6 kun.

**Retention (kogorta bo‘yicha) = N kundan keyin kogortadan faollar / Kogorta hajmi × 100%**

Kogorta — bir davrda (kun, hafta, oy) kelgan foydalanuvchilar. D1, D7, D30 retention’i ularning qancha qismi 1, 7 va 30 kundan keyin faol qolganini ko‘rsatadi.

Asosiy farq: stickiness butun joriy auditoriya bo‘yicha hisoblanadi — eski sodiq foydalanuvchilar ham, kechagi yangilar ham aralash. Retention esa aniq bir guruh odamlarni vaqt davomida kuzatadi.

## 1-misol: DAU/MAU bir xil, retention turlicha

Ikki mobil ilova, ikkalasida ham oyiga:
- MAU: **100 000**
- O‘rtacha DAU: **20 000**
- Stickiness = 20 000 / 100 000 = **20%**

MetricsTree’ning mobil ilovalar uchun chegaralari bo‘yicha bu me’yor (10–25%). Ilovalar bir xil ko‘rinadi. Endi kogortalarga qaraymiz:

| | A ilova | B ilova |
|--|---------|---------|
| Oyiga yangi foydalanuvchilar | 40 000 | 10 000 |
| D30 retention | 4% | 12% |
| D30 bahosi (mobile) | me’yor (3–8%) | yaxshi (>8%) |

A ilova DAU/MAU’ni kichik faol yadro hisobiga ushlab turadi, har oy esa pullik jalb qilish orqali yangi foydalanuvchilarni deyarli to‘liq «aylantirib» chiqaradi. 40 000 yangidan 30 kundan keyin 1 600 tasi qoladi. Marketing byudjeti qisqarishi bilan MAU tez tusha boshlaydi.

B ilova 10 000 yangidan 1 200 tasini ushlab qoladi — mutlaq sonda deyarli shuncha, lekin jalb qilish to‘rt baravar kam. Uning auditoriyasi byudjet emas, mahsulot hisobiga o‘sadi.

DAU/MAU bu farqni umuman ko‘rmaydi.

## 2-misol: o‘sayotganingizda stickiness tushadi

Reklama kampaniyasigacha ilova:
- MAU: **60 000**, DAU: **15 000** → stickiness **25%**

Kampaniyani ishga tushiramiz: oyiga +**40 000** yangi foydalanuvchi, har biri o‘rtacha 30 kundan **2 kun** faol.

O‘rtacha DAU’ga qo‘shimcha ≈ 40 000 × 2 / 30 ≈ **2 667**
Yangi DAU ≈ 17 667, MAU = 100 000 → stickiness ≈ **17.7%**

Stickiness 7 f.p. ga tushdi, garchi mahsulot yadrosiga hech narsa bo‘lmagan bo‘lsa ham: shunchaki maxrajga tashriflari qisqa ko‘plab yangilar tushdi. Faqat DAU/MAU’ga qarasangiz, «mahsulot yomonlashdi» degan xulosaga kelib, noto‘g‘ri narsani tuzatishga kirishish mumkin. Kogorta retention’i eski foydalanuvchilar avvalgidek ekanini, masala esa yangi trafik sifatida ekanini ko‘rsatadi.

## Taqqoslash jadvali

| | DAU/MAU (stickiness) | Kogorta retention’i |
|--|----------------------|---------------------|
| Nimani o‘lchaydi | Joriy auditoriyaning foydalanish chastotasini | Kelganlardan qolganlar ulushini |
| Tahlil birligi | Oyning butun auditoriyasi | Kogorta (kelish sanasi bo‘yicha guruh) |
| Yangilar oqimiga sezgirlik | Yuqori — yangilar metrikani suyultiradi | Yo‘q — har bir kogorta alohida |
| Ufq | Bir oy | D1, D7, D30, M3, M12… |
| Qaysi savolga javob beradi | Mahsulot odatga aylandimi? | Mahsulot o‘z foydalanuvchilarini topdimi? |
| Qayerda foydaliroq | Ijtimoiy tarmoqlar, messenjerlar, o‘yinlar, ish vositalari | Har qanday mahsulot, ayniqsa PMF izlash bosqichida |

## Me’yorlar

MetricsTree kalkulyatorlarining soha chegaralaridan mo‘ljallar:

| Soha | Stickiness (DAU/MAU) | Retention |
|------|----------------------|-----------|
| **Universal** | <10% yomon, 10–25% me’yor, >25% yaxshi | <30% yomon, 30–60% me’yor, >60% yaxshi |
| **SaaS** | <15% yomon, 15–30% me’yor, >30% yaxshi, >50% a’lo | login-kogortalar bo‘yicha D30: <70% yomon, 70–85% me’yor, >85% yaxshi |
| **E-commerce** | <3% yomon, 3–10% me’yor, >10% yaxshi | 90 kun ichida takroriy xarid: <20% yomon, 20–40% me’yor, >40% yaxshi |
| **Mobil ilovalar** | <10% yomon, 10–25% me’yor, >25% yaxshi, >40% a’lo | D30: <3% yomon, 3–8% me’yor, >8% yaxshi |
| **Media** | <12% yomon, 12–30% me’yor, >30% yaxshi | <25% yomon, 25–50% me’yor, >50% yaxshi |

E-commerce’ga e’tibor bering: do‘kon uchun DAU/MAU 5% — me’yor. Odamlar har kuni xarid qilmaydi va bu mahsulot muammosi emas.

## Nimani kuzatish kerak: amaliy qoida

- **Doim — kogorta retention’i.** Bu product-market fit’ning asosiy signali: retention egri chizig‘i nolga tushmasdan, platoga chiqishi kerak.
- **DAU/MAU — mahsulot tabiatan kundalik bo‘lsa:** messenjer, ijtimoiy tarmoq, o‘yin, ish vositasi. Ular uchun chastota — qiymatning bir qismi.
- **«Kamdan-kam» ishlatiladigan mahsulotlar uchun** (sayohat, soliqlar, ko‘chmas mulk) DAU/MAU deyarli foydasiz. Rasman past qiymat «yomon» zonasiga tushadi, lekin bu ssenariyning xususiyati. Retention’ga tabiiy chastotada qarang — bir oy, chorak, yildan keyin.
- **Haftalik ritm uchun** WAU hamda DAU/WAU va WAU/MAU nisbatlaridan foydalaning. Ish vositalarida WAU odatda MAU’ning 50–80% ini tashkil qiladi.

## Odatiy xatolar

### 1. DAU/MAU’ni ushlab qolish metrikasi deb hisoblash
Stickiness qancha odam ketganini ko‘rsatmaydi. Ilova yangilarning 95% ini yo‘qotib, yadro hisobiga yaxshi DAU/MAU’ni saqlashi mumkin.

### 2. O‘sish paytida stickiness tushganidan vahimaga tushish
Yangi foydalanuvchilar oqimi DAU/MAU’ni mexanik ravishda pasaytiradi. Avval kogortalarni tekshiring.

### 3. Har qanday loginni «faol» deb hisoblash
Avtomatik kirish yoki fon sinxronizatsiyasi DAU’ni oshirib ko‘rsatadi. Faollikni asosiy harakat orqali belgilang.

### 4. Barcha kogortalarni o‘rtachalash
Butun baza retention’i eski sodiq va yangi foydalanuvchilarni aralashtiradi. Har bir kogortaga alohida qarang va ularni o‘zaro solishtiring.

### 5. B2B mahsulotni kalendar kunlari bo‘yicha solishtirish
Dam olish kunlari ish vositalari deyarli ishlatilmaydi — bu DAU/MAU’ni pasaytirib ko‘rsatadi. B2B uchun ish kunlari bo‘yicha hisoblang yoki WAU’dan foydalaning.

## Xulosa

DAU/MAU — odat metrikasi: qolganlar qanchalik tez-tez foydalanadi. Retention — qiymat metrikasi: umuman qolishyaptimi. Birinchisi ikkinchisisiz faqat reklama byudjeti hisobiga yashayotgan mahsulotda sog‘lom manzara ko‘rsatishi mumkin. Kogorta retention’idan boshlang, mahsulot tabiatan kundalik bo‘lsa, DAU/MAU’ni qo‘shing.

**Kogortangiz retention’ini quyidagi kalkulyatorda hisoblang**, yopishqoqlikni esa — [/uz/stickiness](/uz/stickiness) sahifasida. Retention, DAU/MAU va yana 67 ta metrikaning formula va chegaralari bepul [PDF-shpargalkada](/uz/benchmarks) jamlangan.

---

### Qo‘shimcha resurslar

- [/uz/stickiness](/uz/stickiness) — DAU/MAU kalkulyatori
- [/uz/dau](/uz/dau) — DAU
- [/uz/mau](/uz/mau) — MAU
- [/uz/wau](/uz/wau) — WAU
- [/uz/blog/dau-mau-stickiness](/uz/blog/dau-mau-stickiness) — DAU/MAU’ni qanday o‘qish va yopishqoqlikni oshirish
- [/uz/blog/retention-rate-benchmarks](/uz/blog/retention-rate-benchmarks) — sohalar bo‘yicha retention me’yorlari
