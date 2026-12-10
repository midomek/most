# Word error rate of Most's live pipeline (segmentation + Whisper) on the test lessons, clean and with classroom noise.
# Reference = the exact text read by the Windows TTS voice (Microsoft Paulina, pl-PL) that produced each sample.
# Normalisation: lower case, no punctuation, numbers in words are compared as written by the recogniser (so "112" vs
# "sto dwanaście" counts as an error - a deliberate, strict choice).
import json, re, sys, glob, os
REF = {
    'biologia': 'Dzisiaj na lekcji biologii omówimy fotosyntezę. Rośliny pobierają z powietrza dwutlenek węgla, a z gleby wodę. Za pomocą energii światła słonecznego wytwarzają glukozę i tlen. Ten proces zachodzi w chloroplastach, które zawierają zielony barwnik, czyli chlorofil. Na sprawdzianie w piątek będzie zadanie z równania fotosyntezy.',
    'matematyka': 'Dzień dobry. Dzisiaj zaczynamy nowy dział, czyli równania kwadratowe. Równanie kwadratowe ma postać a x kwadrat plus b x plus c równa się zero. Najpierw obliczamy wyróżnik, czyli deltę. Jeżeli delta jest większa od zera, równanie ma dwa rozwiązania. Na jutro zróbcie zadania od pierwszego do piątego ze strony sto dwanaście. W czwartek będzie kartkówka z obliczania delty.',
}
NUM = {'0': 'zero', '112': 'sto dwanaście'}
def norm(s):
    s = s.lower()
    for k, v in NUM.items(): s = re.sub(rf'\b{k}\b', v, s)
    return re.findall(r'[a-ząćęłńóśźż0-9]+', s)
def wer(ref, hyp):
    r, h = norm(ref), norm(hyp); d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        prev, d[0] = d[0], i
        for j in range(1, len(h) + 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] != h[j - 1])); prev, d[j] = d[j], cur
    return d[len(h)] / len(r), len(r)
here = os.path.dirname(__file__); rows = []
for f in sorted(glob.glob(os.path.join(here, 'run-*.log'))):
    name = os.path.basename(f)[4:-4]; base = name.split('-')[0]
    txt = open(f, encoding='utf-8').read(); i = txt.find('{\n')
    if i < 0: continue
    out = json.loads(txt[i:txt.rfind('}') + 1]); hyp = ' '.join(s['pl'] for s in out['sent'])
    w, n = wer(REF[base], hyp); imp = sum(1 for s in out['sent'] if s['imp'])
    rows.append((name, w, n, len(out['sent']), imp, out['stats'], hyp))
sys.stdout.reconfigure(encoding='utf-8')
print('| Sample | Noise | WER | Sentences | Important flagged | Speed |')
print('|---|---|---|---|---|---|')
for name, w, n, ns, imp, stats, hyp in rows:
    noise = 'none' if '-snr' not in name else name.split('-snr')[1] + ' dB SNR'
    sp = re.search(r'speech-to-text ([\d.]+)', stats); print(f'| {name.split("-")[0]} | {noise} | {w*100:.1f}% ({n} words) | {ns} | {imp} | {sp.group(1) if sp else "-"}x real time |')
print()
for name, w, *_ , hyp in rows: print(f'{name}: {hyp}')
