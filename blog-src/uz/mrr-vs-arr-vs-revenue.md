---
title: MRR, ARR va tushum — farqi nimada va raqamlarni qanday oshirib yubormaslik kerak
description: MRR — obunalardan oylik takroriy tushum, ARR = MRR × 12, P&L’dagi tushum va hisobdagi pul esa — boshqa raqamlar. Formulalar, bitta ma’lumot asosidagi misol, nimani kiritish va kiritmaslik kerak, odatiy xatolar.
date: 2026-09-26
keywords: mrr va arr farqi, mrr va arr, arr va tushum farqi, mrr formulasi, arr formulasi, takroriy tushum, recurring revenue, mrr qanday hisoblanadi
embed: mrr
---

# MRR, ARR va tushum — farqi nimada va raqamlarni qanday oshirib yubormaslik kerak

SaaS’da «tushum» deb ataladigan kamida to‘rtta raqam bor: MRR, ARR, foyda va zararlar hisobotidagi tushum hamda hisobga kelib tushgan pul. Yaxshi oyda ular bir-biridan bir yarim-ikki baravar farq qilishi mumkin. Investorlar buni biladi — va birinchi navbatda ulardan qaysi birini ARR sifatida ko‘rsatayotganingizni tekshiradi.

## Ta’riflar va formulalar

**MRR (Monthly Recurring Revenue) = Faol obunalar bo‘yicha normallashtirilgan oylik to‘lovlar yig‘indisi**

Faqat takroriy qism: oyga qayta hisoblangan obunalar, chegirmalar ayirilgan va soliqlarsiz. $4 800 lik yillik shartnoma to‘lov oyida $4 800 emas, har oy $400 MRR beradi.

**ARR (Annual Recurring Revenue) = MRR × 12**

Bu o‘sha MRR, faqat yillik miqyosda — takroriy tushumning bugungi «tezligi» surati, prognoz ham, yillik fakt ham emas.

**Tushum (revenue)** — hisobda davr uchun tan olingan tushum: obunalar (xizmat muddati bo‘yicha teng taqsimlangan) va barcha takroriy bo‘lmagan narsalar — joriy etish, konsalting, bir martalik to‘lovlar. Tan olishning aniq qoidalari hisob standartiga bog‘liq, bu buxgalterga beriladigan savol.

**Tushumlar (cash)** — hisobga kelib tushgan pul. Yillik oldindan to‘lov bu yerga to‘lov oyida to‘liq tushadi.

## Misol: bitta mart — to‘rtta raqam

SaaS kompaniya:
- Oylik tarifda $200 dan **100** mijoz
- Yillik tarifda yiliga $4 800 dan **20** mijoz; ulardan **5** tasi martda uzaytirdi va bir yilni oldindan to‘ladi
- Martda ko‘rsatilgan bir martalik xizmatlar (joriy etish, o‘qitish): **$8 000**

MRR = 100 × 200 + 20 × (4 800 / 12) = 20 000 + 8 000 = **$28 000**
ARR = 28 000 × 12 = **$336 000**
Mart tushumi = 28 000 + 8 000 = **$36 000**
Mart tushumlari (cash) = 20 000 + 5 × 4 800 + 8 000 = **$52 000**

Endi o‘sha ma’lumotlar bo‘yicha «ARR’ni hisoblash»ning uchta ommabop usuli:

| Usul | Natija | Nimasi noto‘g‘ri |
|------|--------|------------------|
| MRR × 12 | **$336 000** | To‘g‘ri |
| Mart tushumi × 12 | $432 000 | Bir martalik xizmatlar takroriy deb ko‘rsatilgan |
| Mart tushumlari (cash) × 12 | $624 000 | Yillik oldindan to‘lovlar oylik deb hisoblangan |

Halol ARR bilan «kassa» ARR’i orasidagi farq — deyarli ikki baravar. Bunday ARR birinchi due diligence’dayoq parchalanadi.

## MRR’ga nimani kiritish kerak, nimani yo‘q

| Modda | MRR’gami? |
|-------|-----------|
| Oylik obunalar | Ha |
| Yillik va ko‘p yillik shartnomalar | Ha, oylar soniga bo‘lingan holda |
| Chegirmalar va promokodlar | Ayiriladi |
| Joriy etish va o‘qitish uchun bir martalik to‘lovlar | Yo‘q |
| Konsalting va maxsus ishlab chiqish | Yo‘q |
| Bepul triallar | Yo‘q, to‘lov bo‘lmaguncha |
| QQS va boshqa soliqlar | Yo‘q |
| Usage-based to‘lov | Bahsli: barqaror bo‘lsa — o‘rtachasini kiritish mumkin, lekin alohida ko‘rsating |

## MRR qanday o‘zgaradi: Net New MRR

Oy oxiridagi MRR = oy boshidagi MRR + New + Expansion − Churned − Contraction.

Misolni davom ettiramiz. Aprelda:
- New MRR (yangi mijozlar): **$3 000**
- Expansion MRR (tarif ko‘tarishlar): **$600**
- Churned MRR (ketganlar): **$1 200**
- Contraction MRR (tarif pasaytirishlar): **$200**

Net New MRR = 3 000 + 600 − 1 200 − 200 = **$2 200**
Aprel oxiridagi MRR = 28 000 + 2 200 = **$30 200**
MoM o‘sish = 2 200 / 28 000 ≈ **7.9%**

MetricsTree’ning SaaS chegaralari bo‘yicha bu **me’yor** (MoM o‘sish >5%), lekin hali «yaxshi» (>15%) ham, «a’lo» (>25%) ham emas. Universal shkala: me’yor >5%, yaxshi >10%, a’lo >20%.

## Taqqoslash jadvali

| | MRR | ARR | Tushum (P&L) | Tushumlar (cash) |
|--|-----|-----|--------------|------------------|
| Nimani ko‘rsatadi | Oylik takroriy tushum tezligini | Xuddi shuni yillik miqyosda | Davrda ishlab topilganni | Hisobdagi pulni |
| Bir martalik to‘lovlar | Yo‘q | Yo‘q | Ha | Ha |
| Yillik oldindan to‘lov | Oyiga 1/12 | 1/12 × 12 | Muddat bo‘yicha teng | To‘lov oyida to‘liq |
| Nima uchun | Operatsion o‘sish, Net New MRR | Kompaniya miqyosi, baholash, T2D3 | Hisobot, foyda | Runway, burn rate |

## Qachon qaysi metrikadan foydalanish kerak

- **MRR** — o‘sishni har oy boshqarish: new/expansion/churn’ga ajratish, MoM o‘sish, [NRR](/uz/nrr).
- **ARR** — miqyos va baholash haqidagi suhbat. Yosh SaaS uchun T2D3 mo‘ljali foydali: $1–2M ARR’dan keyin ketma-ket ikki yil uch baravar, so‘ng uch yil ikki baravar o‘sish.
- **Tushum** — hisobot, soliqlar, yalpi marja va foyda.
- **Tushumlar (cash)** — pulga tegishli hamma narsa: runway va burn rate. Yillik oldindan to‘lovlar cash’ni yaxshilaydi, lekin MRR’ni emas.

## Odatiy xatolar

### 1. Yillik to‘lovni MRR’ga to‘liq kiritish
Eng ko‘p uchraydigan xato. Yillik shartnomalar uzaytiriladigan oy rekorddek, keyingisi esa qulashdek ko‘rinadi. 12 ga normallashtiring.

### 2. Bir martalik to‘lovlarni ARR’ga kiritish
$50 000 lik joriy etish takrorlanmaydi. Xizmatlarni alohida qatorda ko‘rsating — ularning marjasi ham boshqa.

### 3. ARR’ni eng yaxshi oy tushumidan hisoblash
«Dekabr × 12» — ARR emas, eng optimistik ssenariy. ARR aniq sanadagi MRR’dan hisoblanadi.

### 4. Chegirmalarni ayirmaslik
Preyskurant bo‘yicha $200, 30% chegirma bilan to‘laydigan mijoz $200 emas, $140 MRR beradi.

### 5. Allaqachon bekor qilingan obunalar MRR’ini hisoblash
Mijoz oy oxirida tugaydigan qilib «bekor qilish»ni bosgan bo‘lsa, ko‘p jamoalar uni prognoz MRR’dan darhol chiqaradi. Asosiysi — yagona qoida va izchillik.

### 6. ARR va shartnoma qiymatini adashtirish
Imzolangan, lekin hali boshlanmagan shartnoma — ARR emas. Ayrim kompaniyalar uni «shartnomalangan ARR» sifatida alohida ko‘rsatadi, lekin ularni bitta raqamda aralashtirmang.

## Ko‘p beriladigan savollar

### ARR — bu yillik tushummi?
Yo‘q. ARR — sanadagi takroriy tushum surati, 12 ga ko‘paytirilgan. Yillik haqiqiy tushum kamroq ham (o‘sish yil oxiriga to‘g‘ri kelgan bo‘lsa), ko‘proq ham (bir martalik xizmatlar bo‘lgan bo‘lsa) bo‘lishi mumkin.

### Barcha mijozlar oylik tarifda bo‘lsa, ARR kerakmi?
Boshqaruv metrikasi sifatida — yo‘q, MRR yetarli. Lekin investorlar va bozor bilan solishtirish uchun ARR — standart miqyos birligi.

## Xulosa

MRR va ARR — turli miqyosdagi bitta takroriy tushum. P&L’dagi tushum va tushumlar (cash) — boshqa raqamlar, har birining o‘z vazifasi bor. Halol ARR = MRR × 12, bir martalik to‘lovlarsiz, «shu ondagi» yillik oldindan to‘lovlarsiz va chegirmalar ayirilgan holda.

**MRR’ingizni quyidagi kalkulyatorda hisoblang**, keyin ARR va Net New MRR’ni. MRR, ARR, NRR va yana 66 ta metrikaning formula va chegaralari bepul [PDF-shpargalkada](/uz/benchmarks) jamlangan.

---

### Qo‘shimcha resurslar

- [/uz/arr](/uz/arr) — ARR kalkulyatori
- [/uz/netNewMrr](/uz/netNewMrr) — Net New MRR
- [/uz/mrrGrowthRate](/uz/mrrGrowthRate) — MRR o‘sish sur’ati
- [/uz/nrr](/uz/nrr) — Net Revenue Retention
- [/uz/blog/mrr-growth-rate-yc](/uz/blog/mrr-growth-rate-yc) — qanday MRR o‘sishi yaxshi hisoblanadi
