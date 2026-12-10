# Translation spot-check (Polish → Ukrainian, NLLB-200-distilled-600M, clean test lessons, 10.12.2026)

The input is the live recogniser's Polish output (including its errors), so this measures the whole pipeline.
**Ratings are by the developer with an AI assistant, not by a native Ukrainian speaker**; a native check is planned.

| # | Polish (as recognised) | Ukrainian (model) | Meaning kept? | Dictionary chips under the sentence |
|---|---|---|---|---|
| B1 | Dzisiaj na lekcji biologii omówimy fotosynty. | Сьогодні в уроку біології ми будемо говорити про фотосинтети. | ✅ yes (small grammar slips) | fotosynteza = фотосинтез |
| B2 | Rośliny pobierają z powietrza dwutlenek węgla, a zgleby wodę. | Растіни витягують вуглекислый газ з повітря, а вони витягують воду. | ⚠️ partly ("from the soil" lost; Russian-like spelling) | dwutlenek węgla = вуглекислий газ |
| B3 | Za pomocą energii światła słonecznego wytwarzają glukozy i tlen. | За допомогою сонячного світла вони виробляють глюкозу і кисню. | ✅ yes | glukoza = глюкоза, tlen = кисень |
| B4 | Ten proces zachodzi w chloroplastach, które zawierają zielony barwnik, czyli chlorophyll. | Це відбувається у хлоропластах, які містять зелений фарб, хлорофіл. | ✅ yes ("фарб" ≈ dye) | chloroplast, barwnik = пігмент, chlorofil |
| B5 | Nas prawdzianie w piątek będzie zadanie zrównania fotosyntezy. | Наше вівто в п'ятницю буде завдання срівняти фотосинтез. | ❌ "test" lost (recogniser split the word) | **sprawdzian = контрольна робота**, piątek = п’ятниця, zadanie = завдання |
| M1 | Dzień dobry. | Добрий день. | ✅ (fixed classroom phrase) | |
| M2 | Dzisiaj zaczynamy nowy dział, czyli równania kwadratowe. | Сьогодні ми починаємо новий розділ, тобто квадратні рівняння. | ✅ yes | równanie kwadratowe = квадратне рівняння |
| M3 | Równanie kwadratowe ma postać ax2bxbx+c równa się 0. | Квадратне рівняння має форму ax2bxbx+c, що дорівнює 0. | ✅ yes (formula garbled by the recogniser) | równanie kwadratowe |
| M4 | Najpierw obliczamy wyróżnik, czyli Delta. | Перше, ми розраховуємо розрізняч, тобто Делта. | ❌ term wrong ("розрізняч" is not the maths term) | **wyróżnik = дискримінант**, delta |
| M5 | Jeżeli Delta jest większa od zera, równanie ma dwa rozwiązania. | Якщо дельта більше нуля, то у рівняння є два варіанти. | ✅ yes ("варіанти" ≈ solutions) | delta, równanie, rozwiązanie = розв’язок |
| M6 | Na jutro zróbcie zadania od pierwszego do piątego ze strony 112. | Завтра виконайте завдання з 1 до 5 з сторінки 112. | ✅ yes | jutro = завтра, zadanie, strona = сторінка |
| M7 | W czwartek będzie kartkówka z obliczenia delty. | У четвер буде дельта-ліцензійна картка. | ❌ "quiz" lost (models do not know "kartkówka") | **kartkówka = коротка контрольна**, czwartek = четвер, delta |

**Summary:**
- **8 of 12** sentences keep their meaning, **1** keeps it partly and **3** are wrong.
- **In all 3 wrong sentences, the key school word is still shown correctly by the hand-checked dictionary chip.** These are the "test", "quiz" and the maths term, exactly the words a student must not miss.

This is why Most shows dictionary chips under every caption instead of trusting the model alone.

**Known model limits:**
- NLLB-600M sometimes uses Russian-like spellings ("Растіни" for рослини, "вуглекислый").
- It does not know school slang such as "kartkówka".
- It occasionally drops a clause.
