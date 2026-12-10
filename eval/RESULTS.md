# Evaluation (10.12.2026, laptop RTX 3060, Edge, Whisper-small WebGPU + NLLB-600M WASM)

Strict word error rate (WER) of the full live pipeline (voice-activity cut + Whisper) on two TTS lessons, clean and with synthetic classroom noise (rumble + chatter bursts). Numbers written as digits count as errors.

| Sample | Noise | WER | Sentences | Important flagged | Speed |
|---|---|---|---|---|---|
| biologia | 10 dB SNR | 28.9% (45 words) | 5 | 1 | 0.40x real time |
| biologia | 5 dB SNR | 33.3% (45 words) | 5 | 1 | 0.39x real time |
| biologia | none | 20.0% (45 words) | 5 | 1 | 0.84x real time |
| matematyka | 10 dB SNR | 25.9% (58 words) | 8 | 2 | 0.43x real time |
| matematyka | 5 dB SNR | 37.9% (58 words) | 6 | 2 | 0.44x real time |
| matematyka | none | 15.5% (58 words) | 7 | 2 | 0.86x real time |

biologia-snr10: Dzisiaj na lekcji wiołowi owówimy Rośliny pobierają w powietrza dwóplenek węgla, a zgleby wodę. Za pomocą energii światła słonecznego wytwarzają dwukozy i tlen. Ten proces zachodzi w chloroplastach, które zawierają zielony barwnik, czyli chlorofil. Nas prawdzianie piątek będzie zadanie zrównania fotosyntezy.
biologia-snr5: Dzisiaj na lekcji ziolowi omówimy to, co Rośnimy pobierają z powietrza dwóch lęk węgla, a zgleby wodę. Za pomocą energii światła słonecznego wytwarzają ziółkozy i plen. Ten proces zachodzi w chloroplastach, które zabierają zielony barwnik, czyli chlorophyll. Na sprawdzianie piątek będzie zadanie zrównania fotosyntezy.
biologia: Dzisiaj na lekcji biologii omówimy fotosynty. Rośliny pobierają z powietrza dwutlenek węgla, a zgleby wodę. Za pomocą energii światła słonecznego wytwarzają glukozy i tlen. Ten proces zachodzi w chloroplastach, które zawierają zielony barwnik, czyli chlorophyll. Nas prawdzianie w piątek będzie zadanie zrównania fotosyntezy.
matematyka-snr10: Dzień dobry. Dzisiaj zaczynamy nowy dział, czyli równania kwadratowe. Równanie kwadratowe ma postać AX2+ Wym. Równanie kwadratowe ma postać AX2+ WX+ Najpierw obliczamy wyróżnik, czyli Delta. Jeżeli Delta jest większa od zera, równanie ma dwa rozwiązania. Naj jutro zróbcie zadania od pierwszego do piątego ze strony 112. Czwartek będzie kartkówka z obliczenia delty.
matematyka-snr5: Dzisiaj zaczynamy nowy dział, czyli równania kwadratowe. Równanie kwadratowe ma postać AX-2BX+ prąd na się zero. Najpierw obliczany wyróżnik w przywiję. Jeżeli Delta jest większa od zera, to na nie ma dwa rozwiązania. Najlepiej zróbcie zadania od pierwszego do piątego ze strony 112. Czwartek będzie kartkówka z obliczenia delzy.
matematyka: Dzień dobry. Dzisiaj zaczynamy nowy dział, czyli równania kwadratowe. Równanie kwadratowe ma postać ax2bxbx+c równa się 0. Najpierw obliczamy wyróżnik, czyli Delta. Jeżeli Delta jest większa od zera, równanie ma dwa rozwiązania. Na jutro zróbcie zadania od pierwszego do piątego ze strony 112. W czwartek będzie kartkówka z obliczenia delty.
