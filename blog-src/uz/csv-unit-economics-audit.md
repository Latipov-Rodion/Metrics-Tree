---
title: Unit-iqtisodiyotning CSV-auditi 30 soniyada
description: Unit-iqtisodiyotni yarim daqiqada kalkulyatordan qanday o‘tkazish mumkin: jadvaldagi qiymatlarni kiriting va LTV, CAC, LTV:CAC, Payback hamda benchmarklarni birdan oling — Excel formulalarisiz.
date: 2026-06-02
keywords: unit iqtisodiyot auditi, metrikalarni csv import qilish, ltv cac payback, unit economics tekshiruvi, metrikalar kalkulyatori
embed: ltv_cac
---

# Unit-iqtisodiyotning CSV-auditi 30 soniyada

Chorakda bir marta (raund oldidan esa tez-tez) bir savolga tez javob berish kerak: «**unit-iqtisodiyotimiz hozir sog‘lommi?**». Odatda bu Excel’ni ochish, LTV, CAC, Payback formulalarini eslash, oylik churn’ni yillik bilan adashtirmaganingizni tekshirish va benchmarklarni xotiradan solishtirish degani.

Tezroq qilsa bo‘ladi. Qiymatlar jadvalda tayyor bo‘lsa — ularni kalkulyatordan o‘tkazing va 30 soniyada natija bilan me’yorni oling.

## Auditda nimalarni hisoblaymiz

«Iqtisodiyot sog‘lommi» degan savolga javob beradigan minimal to‘plam:

| Metrika | Formula | Sog‘lom me’yor |
|---------|---------|----------------|
| **LTV** | ARPA / Monthly Churn (yoki AOV × chastota × muddat) | kontekstga qarab |
| **CAC** | (Marketing + Sales) / yangi mijozlar | kontekstga qarab |
| **LTV:CAC** | LTV / CAC | **≥ 3** |
| **CAC Payback** | CAC / (mijozga MRR × Gross Margin) | **< 18 oy** |
| **Gross Margin** | (Tushum − COGS) / Tushum | 75–85% |

**Sog‘lomlik qoidasi:** `LTV:CAC ≥ 3` **VA** `CAC Payback < 18 oy`. Faqat bittasi bajarilsa — muammo bor va uni tuzatish chorakning ustuvor vazifasi.

## Jadvaldagi qiymatlarni qanday o‘tkazish mumkin

1. Kerakli kirish qiymatlarini jadvalning bir qatoriga yig‘ing: `aov`, `freq`, `life` (yoki to‘g‘ridan-to‘g‘ri `ltv`, `cac`).
2. Kerakli kalkulyatorni oching — masalan, [LTV:CAC](/uz/ltv_cac).
3. Qiymatlarni kiriting (yoki ularni to‘g‘ridan-to‘g‘ri URL orqali bering — quyiga qarang) va natija, benchmark hamda izohni oling.

**Qiymatlarni URL orqali berish** — takrorlanadigan audit uchun eng tez usul. Har bir kirish o‘z kaliti bilan kodlanadi:

```
/uz/ltv?aov=2500&freq=4&life=3
/uz/cac?spend=50000&customers=200
/uz/ltv_cac?ltv=9000&cac=3000
```

Bu havolalarni Notion’da jadval yoniga saqlab qo‘ying — keyingi chorakda URL’ga yangi raqamlarni qo‘yasiz, xolos.

## Teskari audit: «qancha CAC’ga yo‘l qo‘ya olamiz?»

Ko‘pincha «nima bor»ni emas, «nima bo‘lishi kerak»ni hisoblash foydaliroq. [LTV:CAC](/uz/ltv_cac) ni oching, **Goal mode**’ni yoqing va maqsadni bering:

> LTV $9 000 va maqsadli LTV:CAC = 3 bo‘lsa → ruxsat etilgan maksimal CAC = **$3 000**.

Agar haqiqiy CAC yuqori bo‘lsa — sizda aniq maqsad bor: yo CAC’ni kamaytirish, yo LTV’ni oshirish. Bu mavhum «audit»ni harakatlar rejasiga aylantiradi.

## Audit ushlaydigan odatiy xatolar

1. **Blended va Paid CAC** — ikkalasini ham hisoblang. Blended (organika bilan) doim pastroq; operatsion qarorlar uchun Paid kerak.
2. LTV’da **Revenue churn o‘rniga Customer churn** — mayda mijozlar ketib, yiriklari o‘sayotgan bo‘lsa, Revenue churn’dan foydalaning.
3. **LTV:CAC = 5, lekin Payback = 30 oy** — qog‘ozda zo‘r, amalda esa naqd pul tanqisligi. Shuning uchun auditda doim Payback ham bo‘ladi.
4. **Gross margin hisobga olinmagan** — Payback marja orqali hisoblanadi; usiz raqam haddan tashqari optimistik.

## Audit chek-listi (o‘zingizga saqlab qo‘ying)

- [ ] LTV Revenue churn asosida hisoblangan (Customer churn emas)
- [ ] CAC faqat reklamani emas, sales va marketing maoshlarini ham o‘z ichiga oladi
- [ ] LTV:CAC ≥ 3
- [ ] CAC Payback < 18 oy (SMB < 12)
- [ ] Payback’da Gross Margin hisobga olingan
- [ ] Goal mode’dan o‘tkazildi: maqsadli LTV:CAC → kerakli CAC

## Xulosa

Unit-iqtisodiyot auditi — «Excel’ni bir soatga ochish» emas, balki kirish qiymatlari jadvalda tayyor bo‘lsa, bir-ikki kalkulyatorga **30 soniya**. Kirish kalitlari yozilgan URL-havolalarni ma’lumotlar yonida saqlang — shunda har chorakda audit yangi raqamlarni yozishga ketadigan vaqtnigina oladi.

**LTV:CAC’ingizni quyida tekshiring** — ichki kalkulyator nisbat, benchmark va teskari hisobni (maqsad → kerakli CAC) ko‘rsatadi.

---

### Qo‘shimcha resurslar

- [/uz/ltv_cac](/uz/ltv_cac) — LTV:CAC + Goal mode
- [/uz/cacPayback](/uz/cacPayback) — CAC Payback Period
- [/uz/grossMargin](/uz/grossMargin) — Gross Margin
- [/uz/blog/ltv-cac-unit-economics](/uz/blog/ltv-cac-unit-economics) — LTV va CAC’ni bosqichma-bosqich hisoblash
