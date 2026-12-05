#!/usr/bin/env python3
"""Tests de l'appli Muscu Lgrs (générateur, volume, progression, nutrition, récupération, hors ligne, export/import).

Lancement :  python3 tests/run.py            (compare aux plans de référence)
             python3 tests/run.py --update   (réécrit tests/ref/plans.json après relecture d'un changement voulu)
Prérequis : python3 -m pip install playwright && python3 -m playwright install chromium ; node (vérification de syntaxe).
Chaque test affiche OK ou ECHEC ; le code de sortie est non nul s'il y a un échec."""
import glob, http.server, json, os, socketserver, subprocess, sys, threading, functools

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPDATE = '--update' in sys.argv
results = []


def check(name, cond, detail=''):
    results.append((name, bool(cond), detail))
    print(('OK     ' if cond else 'ECHEC  ') + name + ((' : ' + str(detail)) if (detail and not cond) else ''))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    handler = functools.partial(Quiet, directory=ROOT)
    srv = socketserver.TCPServer(('127.0.0.1', 0), handler)
    srv.allow_reuse_address = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


BASE = dict(sexe='homme', age='30', taille=178, poids=78, objectif='masse', morpho='moyenne', cible=82, lieu='salle', niveau='inter', seances=4, duree=60, limites=[], limiteTxt='', exclus=[], activite='1.3')
PROFILES = {
    'A homme 25 ans, 178 cm, 72 kg, intermédiaire, muscle, salle, 4x60': dict(age='25', poids=72, objectif='masse', niveau='inter', seances=4, duree=60),
    'B femme 34 ans, 165 cm, 68 kg, débutante, perte, salle, 3x60': dict(sexe='femme', age='34', taille=165, poids=68, objectif='perte', niveau='debutant', seances=3, duree=60, cible=60),
    'C homme 58 ans, 175 cm, 90 kg, intermédiaire, force, maison haltères et barre, 3x60': dict(age='58', taille=175, poids=90, objectif='force', niveau='inter', lieu='materiel', seances=3, duree=60, cible=82, morpho='enveloppee'),
    'D débutant 2 séances': dict(niveau='debutant', seances=2, duree=45, age='28'),
    'E débutant 3 séances': dict(niveau='debutant', seances=3, duree=60),
    'F intermédiaire 4 séances': dict(niveau='inter', seances=4, duree=60),
    'G avancé 5 séances': dict(niveau='avance', seances=5, duree=75),
    'H avancé 6 séances': dict(niveau='avance', seances=6, duree=90),
    'I limites épaule + genou': dict(niveau='inter', seances=4, limites=['epaule', 'genou']),
    'J sans matériel': dict(niveau='debutant', seances=3, lieu='sans'),
    'K 55 ans prise de muscle': dict(age='55', niveau='inter', seances=3, objectif='masse'),
    'L perte de gras IMC élevé': dict(age='40', taille=170, poids=110, objectif='perte', niveau='debutant', seances=3, morpho='enveloppee', cible=90),
    'M force salle intermédiaire': dict(objectif='force', niveau='inter', seances=4),
    'N santé 60 ans': dict(objectif='sante', age='60', niveau='debutant', seances=3, lieu='materiel'),
    'O force avancé salle 5x75': dict(objectif='force', niveau='avance', seances=5, duree=75),
    'P cœur signalé': dict(limites=['coeur'], niveau='inter', seances=3),
    'Q moins de 18 ans': dict(age='16', niveau='debutant', seances=3, poids=60, taille=172),
    'R durée libre': dict(niveau='inter', seances=4, duree=0),
}
EXTRA_PLAN_JS = """c => {
  Onb.start(); Object.assign(Onb.state.d, c);
  var d = Onb.state.d, pl = Onb.plan(d), t = Onb.targets(d);
  return { d: d, plan: pl.map(function (x) { return { nom: x.nom, minutes: x.minutes, exos: x.exos }; }), volInfo: pl.volInfo, sous: pl.sousRepere, kcal: Math.round(t.target), prot: Math.round(t.prot), carbs: Math.round(t.carbs), lip: Math.round(t.lip), bmr: Math.round(t.bmr), tdee: Math.round(t.tdee) };
}"""


def run():
    from playwright.sync_api import sync_playwright
    # --- 1. syntaxe ---
    bad = []
    for f in sorted(glob.glob(os.path.join(ROOT, 'js', '*.js'))) + [os.path.join(ROOT, 'sw.js')]:
        if subprocess.run(['node', '--check', f], capture_output=True).returncode != 0:
            bad.append(os.path.basename(f))
    check('syntaxe JavaScript de tous les fichiers', not bad, bad)

    srv, port = serve()
    url = 'http://127.0.0.1:%d/' % port
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={'width': 390, 'height': 844})
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(url)
        pg.wait_for_timeout(800)
        check('chargement sans erreur JavaScript', not errs, errs[:3])

        # --- lecteur de codes-barres (sans BarcodeDetector) ---
        r = pg.evaluate("""() => {
          const L = ['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
          const PAR = ['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
          const comp = s => s.replace(/./g, c => c === '0' ? '1' : '0');
          function ean13(code) { const p = PAR[+code[0]]; let m = '101';
            for (let i = 1; i <= 6; i++) { const l = L[+code[i]]; m += p[i - 1] === 'L' ? l : comp(l).split('').reverse().join(''); }
            m += '01010'; for (let i = 7; i <= 12; i++) m += comp(L[+code[i]]); return m + '101'; }
          function img(code, unit, tilt) { const W = 640, H = 480, g = new Uint8Array(W * H).fill(200), m = ean13(code), x0 = (W - m.length * unit) >> 1;
            for (let y = 150; y < 330; y++) for (let i = 0; i < m.length; i++) if (m[i] === '1') for (let k = 0; k < unit; k++) g[y * W + x0 + i * unit + k + Math.round((y - 240) * tilt)] = 40;
            return g; }
          const out = {};
          ['3017620422003', '5449000000996', '8000500310427'].forEach(c => { const f = Barcode.decode(img(c, 3, 0.05), 640, 480), n = {}; f.forEach(x => n[x] = (n[x] || 0) + 1); out[c] = n[c] || 0; });
          return out; }""")
        check('code-barres : EAN-13 lus par le lecteur intégré (sans BarcodeDetector)', all(v >= 3 for v in r.values()), r)

        # --- groupes Combat et Explosivité ---
        r = pg.evaluate("""() => {
          const c = Catalogue.list.filter(e => e.groupe === 'Combat'), x = Catalogue.list.filter(e => e.groupe === 'Explosivité');
          const sansConseil = c.concat(x).filter(e => !Catalogue.tipFor(e.nom)).map(e => e.nom);
          const noms = c.concat(x).map(e => e.nom.toLowerCase()), dup = noms.filter((n, i) => noms.indexOf(n) !== i);
          const horsGen = ['debutant', 'inter', 'avance'].every(n => ['sans', 'materiel', 'salle'].every(l => GROUPES.every(g => Catalogue.pool(g, l, n).every(nm => { const e = Catalogue.find(nm); return e.groupe !== 'Combat' && e.groupe !== 'Explosivité'; }))));
          return { nc: c.length, nx: x.length, sansConseil, dup, horsGen, couleur: groupColor('Combat') !== groupColor('Pectoraux') }; }""")
        check('catalogue : groupes Combat et Explosivité fournis, sans doublon, avec conseils', r['nc'] >= 60 and r['nx'] >= 40 and not r['sansConseil'] and not r['dup'] and r['horsGen'] and r['couleur'], r)

        # --- 2. catalogue et règles ---
        r = pg.evaluate("""() => {
          var miss = [], noPat = [], cur = 0;
          Object.keys(GEN_CUR).forEach(function (p) { Object.keys(GEN_CUR[p]).forEach(function (l) { GEN_CUR[p][l].forEach(function (line) { cur++; var n = line.split('|')[0], e = Catalogue.find(n); if (!e) miss.push(p + '/' + l + ': ' + n); else if (CAT_LOC[e.eq].indexOf(l) < 0) miss.push('matériel ' + n + ' interdit en ' + l); }); }); });
          Catalogue.list.forEach(function (e) { var q = Rules.pattern(e.nom, e.groupe); if (!RULES_PAT[q]) noPat.push(e.nom); });
          var knee = ['Presse à cuisses', 'Hack squat machine', 'Squat gobelet haltère', 'Fentes marchées haltères', 'Leg extension'].filter(function (n) { return Sante.tags(n).indexOf('genou') < 0; });
          return { miss: miss, noPat: noPat, cur: cur, kneeMissing: knee, n: Catalogue.list.length };
        }""")
        check('chaque exercice du générateur existe dans le catalogue et au bon endroit (%d lignes)' % r['cur'], not r['miss'], r['miss'][:5])
        check('chaque exercice du catalogue (%d) a un motif de mouvement' % r['n'], not r['noPat'], r['noPat'][:5])
        check('limites : les exercices de jambes sollicitent bien le genou (presse, hack, squat, fentes, extension)', not r['kneeMissing'], r['kneeMissing'])

        # --- 3. calcul du volume direct et indirect ---
        v = pg.evaluate("() => ({ a: Rules.weeklyVolume([{ nom: 'Développé couché barre', groupe: 'Pectoraux', series: 4 }]), b: Rules.weeklyVolume([{ nom: 'Développé couché barre', groupe: 'Pectoraux', sets: [{}, {}, { t: 'f' }, { t: 'd' }, { t: 'd' }] }]), c: Rules.weeklyVolume([{ nom: 'Tractions pronation', groupe: 'Dos', series: 3 }]), d: Rules.weeklyVolume([{ nom: 'Squat barre', groupe: 'Quadriceps', series: 4 }, { nom: 'Soulevé de terre roumain barre', groupe: 'Ischio-jambiers', series: 3 }]) })")
        check('volume : 4 séries de développé couché = 4 pectoraux, 2 triceps, 1,2 épaules', v['a'] == {'Pectoraux': 4, 'Triceps': 2, 'Épaules': 1.2}, v['a'])
        check('volume : série en échec compte 1, séries dégressives comptent 0 (3 séries comptées sur 5)', v['b'].get('Pectoraux') == 3, v['b'])
        check('volume : 3 séries de tractions = 3 dos, 1,5 biceps', v['c'] == {'Dos': 3, 'Biceps': 1.5}, v['c'])
        check('volume : squat et roumain donnent des fessiers indirects (4×0,3 + 3×0,5 = 2,7)', abs(v['d'].get('Fessiers', 0) - 2.7) < 0.01, v['d'])

        # --- 4. plans des profils ---
        plans = {}
        for name, c in PROFILES.items():
            cc = dict(BASE); cc.update(c)
            plans[name] = pg.evaluate(EXTRA_PLAN_JS, cc)
        eqok = {'salle': 'BHSCMKPTEZ', 'materiel': 'PHKTEZ', 'sans': 'P'}
        for name, R in plans.items():
            d = R['d']; T = d['duree'] if d['duree'] else 85; niv = d['niveau']
            exos = [e for day in R['plan'] for e in day['exos']]
            info = pg.evaluate("""R => { var out = { miss: [], badEq: [], lim: [], dayDup: [], patDup: [], week: {}, caps: [], heavyBad: [], unsuit: [] };
              var act = Sante.active(R.d), niv = Rules.niveau(R.d.niveau);
              R.plan.forEach(function (day) { var seen = {}, pats = {}; day.exos.forEach(function (x) {
                var e = Catalogue.find(x.nom); if (!e) { out.miss.push(x.nom); return; }
                if (CAT_LOC[e.eq].indexOf(R.d.lieu) < 0) out.badEq.push(x.nom + '[' + e.eq + ']');
                if (Sante.tags(x.nom).some(function (t) { return act.indexOf(t) >= 0; })) out.lim.push(x.nom);
                if (seen[x.nom]) out.dayDup.push(x.nom); seen[x.nom] = 1;
                if (pats[x.pat]) out.patDup.push(day.nom + ':' + x.pat); pats[x.pat] = 1;
                (out.week[x.pat] = out.week[x.pat] || {})[x.nom] = 1;
                var cap = RULES.roles[x.role].max[niv]; if (x.series > cap || x.series < 2) out.caps.push(x.nom + ' ' + x.series);
                if (e.adv && niv === 'debutant') out.unsuit.push('avancé pour débutant : ' + x.nom);
                if (x.repsMax && x.repsMax <= 6) { var line = null; Object.keys(GEN_CUR).forEach(function (p) { Object.keys(GEN_CUR[p]).forEach(function (l) { GEN_CUR[p][l].forEach(function (s) { if (s.split('|')[0] === x.nom && (s.split('|')[1] || '').indexOf('h') >= 0) line = 1; }); }); }); if (!line || x.role !== 'principal') out.heavyBad.push(x.nom + ' ' + x.reps + '-' + x.repsMax); }
              }); });
              var wk = []; Object.keys(out.week).forEach(function (p) { if (Object.keys(out.week[p]).length > 2) wk.push(p + ': ' + Object.keys(out.week[p]).join(' / ')); });
              out.wkBad = wk; delete out.week; return out; }""", R)
            lab = name.split(' ')[0] + ' ' + name.split(' ', 1)[1][:24] if ' ' in name else name
            check('[%s] nombre de séances = %d' % (name[:34], d['seances']), len(R['plan']) == d['seances'])
            mins = [x['minutes'] for x in R['plan']]
            lim = bool(d['limites'])
            if d['duree']:
                check('[%s] durée estimée : aucune séance au-delà de 110 %% et moyenne ≥ %d %% de %d min (%s)' % (name[:34], 60 if lim else (50 if d['duree'] >= 90 else 70), d['duree'], mins), max(mins) <= d['duree'] * 1.1 + 0.5 and sum(mins) / len(mins) >= d['duree'] * (0.6 if lim else (0.5 if d['duree'] >= 90 else 0.7)), mins)
            else:
                check('[%s] durée libre : séances entre 30 et 95 min (%s)' % (name[:34], mins), all(30 <= m <= 95 for m in mins), mins)
            check('[%s] exercices du catalogue, matériel du lieu (%s) respecté' % (name[:34], d['lieu']), not info['miss'] and not info['badEq'], info['miss'] + info['badEq'])
            check('[%s] aucun exercice sur une zone déclarée en limite' % name[:34], not info['lim'], info['lim'])
            check('[%s] pas de doublon de mouvement dans une séance, au plus 2 variantes par mouvement dans la semaine' % name[:34], not info['dayDup'] and not info['patDup'] and not info['wkBad'], info['dayDup'] + info['patDup'] + info['wkBad'])
            check('[%s] séries entre 2 et le plafond du rôle, rien d\'inadapté au niveau' % name[:34], not info['caps'] and not info['unsuit'], info['caps'] + info['unsuit'])
            vi = R['volInfo']
            haut = [m for m in vi if vi[m]['etat'] == 'haut']
            bas_grand = [m for m in ['Pectoraux', 'Dos', 'Quadriceps', 'Épaules'] if vi[m]['eff'] < vi[m]['min'] - 2.01 and not (lim and m in ('Quadriceps', 'Pectoraux', 'Épaules'))]
            check('[%s] volume effectif : aucun muscle au-dessus du repère, grands muscles à moins de 2 séries du minimum' % name[:34], not haut and not bas_grand, {'haut': haut, 'bas': bas_grand})
            obj = d['objectif']
            reps_ok = True; det = []
            for e in exos:
                mn, mx = e['reps'], e['repsMax']
                if 'Gainage' in e['nom'] or 'Dead bug' in e['nom'] or 'Bird dog' in e['nom']: continue
                if obj in ('masse', 'perte', 'recomp') and not (6 <= mn and mx <= 15): reps_ok = False; det.append((e['nom'], mn, mx))
                if obj == 'sante' and not (8 <= mn and mx <= 15): reps_ok = False; det.append((e['nom'], mn, mx))
                if obj == 'force' and mn < 3: reps_ok = False; det.append((e['nom'], mn, mx))
            check('[%s] répétitions cohérentes avec l\'objectif (%s) et charges lourdes seulement sur exercices adaptés' % (name[:34], obj), reps_ok and not info['heavyBad'], det + info['heavyBad'])
            if d['age'] and int(d['age']) < 18:
                check('[%s] mineur : au plus 3 séries et 8 répétitions minimum' % name[:34], all(e['series'] <= 3 and e['reps'] >= 8 for e in exos))
            if 'coeur' in d['limites']:
                check('[%s] cœur signalé : au plus 3 séries, 10 répétitions minimum, repos ≥ 120 s' % name[:34], all(e['series'] <= 3 and e['reps'] >= 10 and e['repos'] >= 120 for e in exos if 'Gainage' not in e['nom']))
        # cas particuliers demandés
        C = plans['C homme 58 ans, 175 cm, 90 kg, intermédiaire, force, maison haltères et barre, 3x60']
        ce = [e for day in C['plan'] for e in day['exos']]
        goblet = [e for e in ce if 'gobelet' in e['nom'].lower()]
        check('profil C (58 ans, force, maison) : squat gobelet jamais à 5 répétitions ni en 5 reps (fourchette 6 à 10, 4 séries au plus)', goblet and all(e['reps'] >= 6 and e['series'] <= 4 for e in goblet), goblet[:2])
        check('profil C : au moins un exercice principal de force avec fourchette 5 à 8 (>= 50 ans)', any(e['role'] == 'principal' and e['reps'] == 5 and e['repsMax'] == 8 for e in ce))
        Fm = plans['F intermédiaire 4 séances']
        cc = dict(BASE); cc.update(PROFILES['F intermédiaire 4 séances']); cc['objectif'] = 'perte'
        Pp = pg.evaluate(EXTRA_PLAN_JS, cc)
        strip = lambda R: [[(e['nom'], e['series'], e['reps'], e['repsMax'], e['repos']) for e in day['exos']] for day in R['plan']]
        check('perte de gras : mêmes exercices et même volume que la prise de muscle (pas de volume ajouté pour « brûler plus »)', strip(Pp) == strip(Fm))
        cc['objectif'] = 'force'; Pf = pg.evaluate(EXTRA_PLAN_JS, cc)
        check('force et prise de muscle : les exercices principaux et les répétitions diffèrent', strip(Pf) != strip(Fm))

        html_plan = pg.evaluate("() => { var d = Object.assign({}, Onb.state.d, { duree: 90, seances: 3, niveau: 'inter', objectif: 'masse', lieu: 'salle' }); Onb.state.d = d; Onb.state.plan = null; return Onb.planHtml(); }")
        import re as _re
        mins_shown = _re.findall(r'≈ (\d+) min', html_plan)
        check('affichage : durée demandée présentée comme maximale, minutes estimées affichées pour chaque séance', 'durée maximale demandée : 90 min' in html_plan and len(mins_shown) == 3 and all(int(m) <= 100 for m in mins_shown), (mins_shown, html_plan[:200]))

        # --- 5. nutrition ---
        n = pg.evaluate("""() => {
          var o = {};
          o.bmr = Calc.compute({ sexe: 'homme', age: 30, taille: 180, poids: 80, seances: 0, niveau: '1.2', objectif: 'maintien', adj: 0, protKg: 1.8, lipKg: 0.9 });
          o.pal = [Rules.pal(1.2, 0, 60), Rules.pal(1.2, 4, 60), Rules.pal(1.4, 3, 90), Rules.pal(1.3, 8, 60)];
          var ref = function (imc, m) { var h = 1.75, w = imc * h * h; return Math.round(Rules.poidsRef(w, 175, m) * 10) / 10 - Math.round(w * 10) / 10; };
          o.ref = { imc24: ref(24, 'moyenne'), imc28: ref(28, 'moyenne'), imc31: ref(31, 'moyenne'), imc31m: ref(31, 'musclee'), imc31v: Math.round(Rules.poidsRef(31 * 1.75 * 1.75, 175, 'moyenne') * 100) / 100 };
          o.prot = [Rules.proteinesKg({ objectif: 'masse', age: 30, poids: 75, taille: 175, morpho: 'moyenne' }), Rules.proteinesKg({ objectif: 'perte', age: 30, poids: 75, taille: 175, morpho: 'moyenne' }), Rules.proteinesKg({ objectif: 'masse', age: 62, poids: 75, taille: 175, morpho: 'moyenne' }), Rules.proteinesKg({ objectif: 'masse', age: 52, poids: 75, taille: 175, morpho: 'moyenne' })];
          o.protObese = Rules.proteinesKg({ objectif: 'perte', age: 40, poids: 110, taille: 170, morpho: 'enveloppee' }) * 110;
          o.adj = [Rules.ajustement({ objectif: 'perte', poids: 75, taille: 175, morpho: 'moyenne' }), Rules.ajustement({ objectif: 'perte', poids: 110, taille: 170, morpho: 'enveloppee' }), Rules.ajustement({ objectif: 'masse', poids: 75, taille: 175, morpho: 'moyenne' }), Rules.ajustement({ objectif: 'masse', poids: 58, taille: 178, morpho: 'maigre' }), Rules.ajustement({ objectif: 'perte', poids: 90, taille: 175, morpho: 'musclee' })];
          return o; }""")
        check('nutrition : Mifflin-St Jeor homme 80 kg, 180 cm, 30 ans = 1 780 kcal', round(n['bmr']['bmr']) == 1780, n['bmr']['bmr'])
        check('nutrition : coefficients d\'activité (1,2 / 1,2+4×0,03 / 1,4+3×0,03×1,5 / plafonné à 6 séances)', [round(x, 3) for x in n['pal']] == [1.2, 1.32, 1.535, 1.48], n['pal'])
        check('nutrition : poids de référence = poids réel sauf IMC ≥ 30 sans morphologie musclée (plafonné à IMC 27)', n['ref']['imc24'] == 0 and n['ref']['imc28'] == 0 and n['ref']['imc31m'] == 0 and abs(n['ref']['imc31v'] - 27 * 1.75 * 1.75) < 0.05, n['ref'])
        check('nutrition : protéines 1,8 g/kg (masse), 2,0 (perte), +0,2 à 60 ans et plus, rien de plus à 52 ans', [round(x, 2) for x in n['prot']] == [1.8, 2.0, 2.0, 1.8], n['prot'])
        check('nutrition : IMC élevé non musclé, 110 kg : protéines calculées sur le poids de référence (≈ 156 g)', 150 <= n['protObese'] <= 160, n['protObese'])
        check('nutrition : ajustements calorique (perte −15 / −20 si IMC élevé enveloppé / masse +10 / +15 maigre / perte −10 musclé)', n['adj'] == [-15, -20, 10, 15, -10], n['adj'])
        for name in ('A homme 25 ans, 178 cm, 72 kg, intermédiaire, muscle, salle, 4x60', 'B femme 34 ans, 165 cm, 68 kg, débutante, perte, salle, 3x60', 'C homme 58 ans, 175 cm, 90 kg, intermédiaire, force, maison haltères et barre, 3x60', 'L perte de gras IMC élevé'):
            R = plans[name]; kc = R['prot'] * 4 + R['carbs'] * 4 + R['lip'] * 9
            check('[%s] macros = calories cibles à ±12 kcal près (%d vs %d), cible ≥ métabolisme basal' % (name[:12], kc, R['kcal']), abs(kc - R['kcal']) <= 12 and R['kcal'] >= R['bmr'] - 1, (kc, R['kcal'], R['bmr']))
        a = pg.evaluate("""() => {
          var mk = function (n, perDay, noise) { var pts = [], i; for (i = 0; i < n; i++) pts.push({ x: i, kg: 80 + perDay * i + (noise ? noise(i) : 0) }); return pts; };
          var days = function (n) { var a = [], i; for (i = 0; i < n; i++) a.push(2000); return a; };
          var base = mk(28, -0.5 / 7), out = mk(28, -0.5 / 7, function (i) { return i === 14 ? 2 : 0; });
          var sparse = mk(5, -0.5 / 7);
          return { base: Rules.adaptiveTdee(base, days(28)), out: Rules.adaptiveTdee(out, days(28)), short: Rules.adaptiveTdee(base, days(10)), sparse: Rules.adaptiveTdee(sparse, days(28)) };
        }""")
        check('dépense adaptative : −0,5 kg/semaine avec 2 000 kcal/jour = 2 550 kcal (±30)', a['base']['ok'] and abs(a['base']['tdee'] - 2550) <= 30, a['base'])
        check('dépense adaptative : une pesée aberrante (+2 kg) change l\'estimation de 40 kcal au plus', a['out']['ok'] and abs(a['out']['tdee'] - a['base']['tdee']) <= 40, a['out'])
        check('dépense adaptative : moins de 14 jours de repas ou trop peu de pesées = aucune estimation', not a['short']['ok'] and not a['sparse']['ok'])
        check('dépense adaptative : une plage est donnée autour de l\'estimation', a['base']['bas'] <= a['base']['tdee'] <= a['base']['haut'])
        check('dépense adaptative : la plage inclut l\'erreur de saisie et de densité (jamais moins de 200 kcal)', a['base']['marge'] >= 200 and a['base']['marge'] > a['base']['margeStat'] * 2, (a['base']['marge'], a['base']['margeStat']))


        # --- 5b. activité, plage adaptative affichée, matériel, force, préférence de durée ---
        z = pg.evaluate("""() => {
          var o = {};
          db.profile.activite = '1.55'; db.profile.dureeSeance = 60; o.auto = Calc.autoPal(4);
          db.profile.activite = '1.2'; o.autoBase = Calc.autoPal(4);
          o.alert = Calc.resultHtml({ sexe: 'homme', age: 30, taille: 180, poids: 80, seances: 6, niveau: '1.9', objectif: 'maintien', adj: 0, protKg: 1.8, lipKg: 0.9 }).indexOf('très élevé') >= 0;
          o.noAlert = Calc.resultHtml({ sexe: 'homme', age: 30, taille: 180, poids: 80, seances: 4, niveau: '1.55', objectif: 'maintien', adj: 0, protKg: 1.8, lipKg: 0.9 }).indexOf('très élevé') < 0;
          db.profile.sexe = 'homme'; db.profile.age = 30; db.profile.taille = 180; db.profile.seancesSemaine = 4; db.profile.objectif = 'perte'; db.profile.activite = '1.3';
          db.weights = []; db.nutrition = [];
          var kg = [80.4, 80.1, 80.3, 79.8, 79.7, 80.9, 79.4, 79.3, 79.2, 78.9, 78.8, 78.9, 78.4], dd = [0, 2, 4, 7, 9, 11, 14, 16, 18, 21, 23, 25, 28], i;
          for (i = 0; i < dd.length; i++) db.weights.push({ id: 'w' + i, date: addDays(today(), -(28 - dd[i])), time: '', kg: kg[i], note: '' });
          for (i = 1; i <= 28; i++) db.nutrition.push({ id: 'n' + i, date: addDays(today(), -i), kcal: 2150 + (i % 5) * 60, nom: 'repas', repas: 'dej' });
          var a = Plus.adaptive(), card = Plus.adaptiveCard();
          o.ad = { ok: a.ok, tdee: a.tdee, marge: a.marge }; o.card = card; o.formule = Plus.formulaTdee();
          return o; }""")
        check('activité : le mode automatique du calculateur part de l\'activité de base du profil (1,55 + 4×0,03 = 1,67)', abs(z['auto'] - 1.67) < 0.005 and abs(z['autoBase'] - 1.32) < 0.005, (z['auto'], z['autoBase']))
        check('activité : alerte au-delà de 1,8, aucune alerte à 1,55', z['alert'] and z['noAlert'])
        check('plage adaptative affichée : « environ … (± …) », au moins ±200, mention de cohérence et de saisie incomplète', z['ad']['ok'] and z['ad']['marge'] >= 200 and '±' in z['card'] and 'cohérence des données' in z['card'] and 'jours non saisis' in z['card'].lower().replace('les jours non saisis', 'jours non saisis'), (z['ad'], z['card'][:160]))

        # matériel : chaque combinaison donne un plan sans exercice impossible
        mats = {'haltères seuls': ['halteres'], 'haltères + traction (défaut)': ['halteres', 'traction'], 'haltères + banc plat': ['halteres', 'banc'], 'haltères + banc inclinable + traction': ['halteres', 'banc_incl', 'traction'], 'kettlebell seul': ['kettlebell'], 'élastiques + traction': ['elastiques', 'traction'], 'tout': ['halteres', 'kettlebell', 'banc', 'banc_incl', 'traction', 'elastiques', 'accessoires'], 'rien': []}
        banc_ex = pg.evaluate("() => ({ b: CAT_BANC.b.filter(function (n) { return !Catalogue.find(n); }), i: CAT_BANC.i.filter(function (n) { return !Catalogue.find(n); }), ld: GEN_LOADABLE.filter(function (n) { return !Catalogue.find(n); }) })")
        check('matériel : tous les exercices marqués « banc » et « chargeables » existent dans le catalogue', not (banc_ex['b'] or banc_ex['i'] or banc_ex['ld']), banc_ex)
        for mname, own in mats.items():
            for obj, niv in (('masse', 'inter'), ('force', 'inter'), ('sante', 'debutant')):
                cc = dict(BASE); cc.update(dict(lieu='materiel', materiel=own, objectif=obj, niveau=niv, seances=3, duree=60, age='40'))
                Rr = pg.evaluate(EXTRA_PLAN_JS, cc)
                bad = pg.evaluate("""(R) => { var d = R.d, bad = []; R.plan.forEach(function (day) { day.exos.forEach(function (x) { var e = Catalogue.find(x.nom); if (!e || !Catalogue.okMat(e, d)) bad.push(x.nom + ' [' + (e ? e.eq + (e.banc || '') : '?') + ']'); }); }); return bad; }""", Rr)
                n_ex = sum(len(dd['exos']) for dd in Rr['plan'])
                check('matériel « %s » (%s) : %d exercices, tous réalisables avec ce matériel' % (mname, obj, n_ex), not bad and n_ex >= 10, bad[:4])
        Cc = dict(BASE); Cc.update(PROFILES['C homme 58 ans, 175 cm, 90 kg, intermédiaire, force, maison haltères et barre, 3x60'])
        RC = pg.evaluate(EXTRA_PLAN_JS, Cc)
        namesC = ' '.join(e['nom'].lower() for day in RC['plan'] for e in day['exos'])
        check('profil C (haltères + barre de traction) : ni kettlebell, ni banc, ni élastique dans le plan', 'kettlebell' not in namesC and 'banc' not in namesC and 'élastique' not in namesC and 'incliné haltères' not in namesC and 'hip thrust' not in namesC and 'couché haltères' not in namesC, namesC)
        chargeables = [e for day in RC['plan'] for e in day['exos'] if e['role'] == 'principal' and e['nom'] in ('Développé au sol haltères', 'Rowing haltères penché deux bras', 'Squat haltères sur les épaules', 'Développé couché haltères')]
        check('force à la maison : les composés chargeables aux haltères sont en 5 à 8 répétitions avec 150 s de repos', chargeables and all(e['reps'] == 5 and e['repsMax'] == 8 and e['repos'] == 150 for e in chargeables), chargeables)
        exs = [e for day in RC['plan'] for e in day['exos'] if not any(w in e['nom'] for w in ('Gainage', 'Dead bug'))]
        low = sum(e['series'] for e in exs if e['repsMax'] <= 8); tot = sum(e['series'] for e in exs)
        check('force à la maison : au moins 20 %% des séries à 8 répétitions ou moins (%d sur %d)' % (low, tot), low / tot >= 0.2, (low, tot))
        Cs = dict(BASE); Cs.update(PROFILES['M force salle intermédiaire']); RS = pg.evaluate(EXTRA_PLAN_JS, Cs)
        exs = [e for day in RS['plan'] for e in day['exos']]; low = sum(e['series'] for e in exs if e['repsMax'] <= 8); tot = sum(e['series'] for e in exs)
        check('force en salle : au moins 20 %% des séries à 8 répétitions ou moins (%d sur %d)' % (low, tot), low / tot >= 0.2, (low, tot))

        # préférence de durée
        prefs = {}
        for pref in ('court', 'equilibre', 'long'):
            cc = dict(BASE); cc.update(PROFILES['A homme 25 ans, 178 cm, 72 kg, intermédiaire, muscle, salle, 4x60']); cc['dureePref'] = pref
            Rr = pg.evaluate(EXTRA_PLAN_JS, cc)
            prefs[pref] = dict(sets=sum(e['series'] for dd in Rr['plan'] for e in dd['exos']), mins=[dd['minutes'] for dd in Rr['plan']], haut=[m for m, v in Rr['volInfo'].items() if v['etat'] == 'haut'])
        check('préférence de durée : séries court ≤ équilibré ≤ long (%s)' % ' / '.join(str(prefs[k]['sets']) for k in prefs), prefs['court']['sets'] <= prefs['equilibre']['sets'] <= prefs['long']['sets'] and prefs['court']['sets'] < prefs['long']['sets'], prefs)
        check('préférence de durée : aucun muscle au-dessus du repère et aucune séance au-delà de 110 %% de 60 min, quelle que soit la préférence', all(not v['haut'] and max(v['mins']) <= 66.5 for v in prefs.values()), prefs)
        check('préférence de durée : durée moyenne court ≤ équilibré ≤ long', sum(prefs['court']['mins']) <= sum(prefs['equilibre']['mins']) + 0.5 and sum(prefs['equilibre']['mins']) <= sum(prefs['long']['mins']) + 0.5)
        scr = pg.evaluate("""() => { Onb.start(); Onb.state.i = 5; Onb.state.d.lieu = 'materiel'; Onb.draw(); var a = document.querySelector('#onb').innerHTML; Onb.state.d.materiel = ['halteres']; App.act['onb.mat']({ dataset: { v: 'banc' } }); App.act['onb.mat']({ dataset: { v: 'halteres' } }); var own = Onb.state.d.materiel.slice(); Onb.state.i = 11; Onb.draw(); var b = document.querySelector('#onb').innerHTML; return { mat: a.indexOf('Ton matériel') >= 0 && a.indexOf('Banc inclinable') >= 0 && a.indexOf('Kettlebell') >= 0, own: own, pref: b.indexOf('Plus complet') >= 0 && b.indexOf('Plus court') >= 0 }; }""")
        check('questionnaire : écran « Ton matériel » à la maison, cases cochables, préférence de séance proposée', scr['mat'] and scr['own'] == ['banc'] and scr['pref'], scr)

        # --- 6. progression de charge ---
        pr = pg.evaluate("""() => {
          var S = function (n, reps, kg, rir) { var a = [], i; for (i = 0; i < n; i++) { var s = { reps: reps, kg: kg }; if (rir != null) s.rir = rir; a.push(s); } return a; };
          var H = function () { return Array.prototype.slice.call(arguments).map(function (s) { return { sets: s }; }); };
          var o = {};
          o.bench = Rules.nextLoad({ history: H(S(3, 8, 60, 2)), range: [6, 8], eq: 'B', bas: false, unit: 'kg' });
          o.squat = Rules.nextLoad({ history: H(S(3, 8, 100, 2)), range: [6, 8], eq: 'B', bas: true, unit: 'kg' });
          o.db = Rules.nextLoad({ history: H(S(3, 12, 20, 1)), range: [8, 12], eq: 'H', bas: false, unit: 'kg' });
          o.mach = Rules.nextLoad({ history: H(S(3, 12, 50, 2)), range: [8, 12], eq: 'M', bas: false, unit: 'kg' });
          o.lb = Rules.nextLoad({ history: H(S(3, 8, 60, 2)), range: [6, 8], eq: 'B', bas: false, unit: 'lb' });
          o.missed = Rules.nextLoad({ history: H([{ reps: 6, kg: 60, rir: 1 }, { reps: 6, kg: 60, rir: 1 }, { reps: 5, kg: 60, rir: 0 }]), range: [6, 8], eq: 'B', bas: false, unit: 'kg' });
          o.norir = Rules.nextLoad({ history: H(S(3, 8, 60, null)), range: [6, 8], eq: 'B', bas: false, unit: 'kg' });
          o.fail = Rules.nextLoad({ history: H(S(3, 8, 60, 0)), range: [6, 8], eq: 'B', bas: false, unit: 'kg' });
          o.reps = Rules.nextLoad({ history: H(S(3, 7, 60, 2)), range: [6, 8], eq: 'B', bas: false, unit: 'kg' });
          o.drop = Rules.nextLoad({ history: H([{ reps: 5, kg: 100, rir: 0 }, { reps: 6, kg: 100, rir: 1 }], [{ reps: 5, kg: 100, rir: 0 }, { reps: 4, kg: 100, rir: 0 }]), range: [6, 8], eq: 'B', bas: true, unit: 'kg' });
          o.bw = Rules.nextLoad({ history: H(S(3, 12, 0, 2)), range: [8, 12], eq: 'T', bas: false, unit: 'kg' });
          o.none = Rules.nextLoad({ history: [], range: [6, 8], eq: 'B', unit: 'kg' });
          o.range = [Rules.repRange(8, 0), Rules.repRange(12, 15), Rules.repRange(5, 0)];
          return o; }""")
        check('progression : développé barre 60 kg, 3×8 avec 2 en réserve → 62,5 kg (pas de la barre)', pr['bench']['action'] == 'monte' and abs(pr['bench']['kg'] - 62.5) < 0.01, pr['bench'])
        check('progression : squat 100 kg (bas du corps, +5 %) → 105 kg', pr['squat']['action'] == 'monte' and abs(pr['squat']['kg'] - 105) < 0.01, pr['squat'])
        check('progression : haltères 20 kg → 22 kg (pas de 2 kg) ; machine 50 kg → 55 kg (pas de 5 kg)', abs(pr['db']['kg'] - 22) < 0.01 and abs(pr['mach']['kg'] - 55) < 0.01, (pr['db'], pr['mach']))
        check('progression : en livres, le pas est de 5 lb (60 kg ≈ 132,3 lb → 137,3 lb)', abs(pr['lb']['kg'] * 2.2046226 - 137.3) < 0.3, pr['lb'])
        check('progression : répétitions ratées → jamais d\'augmentation, on garde la charge', pr['missed']['action'] == 'garde' and pr['missed']['kg'] == 60, pr['missed'])
        check('progression : RIR non saisi → demande de confirmer, pas d\'augmentation automatique', pr['norir']['action'] == 'confirme', pr['norir'])
        check('progression : haut de la fourchette mais séries à l\'échec (RIR 0) → on garde', pr['fail']['action'] == 'garde', pr['fail'])
        check('progression : fourchette 6 à 8 avec 7 reps → même charge, viser 8 reps', pr['reps']['action'] == 'reps' and pr['reps']['reps'] == 8 and pr['reps']['kg'] == 60, pr['reps'])
        check('progression : deux séances de suite sous le bas de la fourchette → baisse de 5 à 10 % (92,5 kg)', pr['drop']['action'] == 'baisse' and abs(pr['drop']['kg'] - 92.5) < 0.01, pr['drop'])
        check('progression : poids du corps au haut de la fourchette → ajout de charge ou variante plus difficile', pr['bw']['action'] == 'reps' and 'lest' in pr['bw']['texte'], pr['bw'])
        check('progression : sans historique, aucune suggestion ; fourchette dérivée d\'un nombre unique (8→8-10, 12→12-15, 5→5-7)', pr['none'] is None and pr['range'] == [[8, 10], [12, 15], [5, 7]], pr['range'])

        # --- 7. récupération ---
        rc = pg.evaluate("""() => ({ none: Rules.recovery({ e1rmBaisse: 0.02, rirMoyen: 1.5, rirSeries: 30, sommeilMoyen: 7.5, sommeilNuits: 6, fatigue: 2, douleur: 1, semaines: 3 }),
          one: Rules.recovery({ e1rmBaisse: 0.08, rirMoyen: 1.5, rirSeries: 30, sommeilMoyen: 7.5, sommeilNuits: 6, fatigue: 2, douleur: 1, semaines: 3 }),
          two: Rules.recovery({ e1rmBaisse: 0.08, rirMoyen: 0.2, rirSeries: 30, sommeilMoyen: 7.5, sommeilNuits: 6, fatigue: 2, douleur: 1, semaines: 3 }),
          sleep: Rules.recovery({ e1rmBaisse: NaN, rirMoyen: NaN, rirSeries: 0, sommeilMoyen: 5.2, sommeilNuits: 6, fatigue: 5, douleur: 1, semaines: 7 }),
          pain: Rules.recovery({ e1rmBaisse: NaN, rirMoyen: NaN, rirSeries: 0, sommeilMoyen: 8, sommeilNuits: 6, fatigue: 2, douleur: 5, semaines: 2 }),
          fewSleep: Rules.recovery({ e1rmBaisse: NaN, rirMoyen: NaN, rirSeries: 0, sommeilMoyen: 4, sommeilNuits: 2, fatigue: NaN, douleur: NaN, semaines: 1 }) })""")
        check('récupération : aucun signal → aucune suggestion', not rc['none']['suggerer'] and not rc['none']['rouges'])
        check('récupération : un seul signal rouge → pas de décharge proposée', not rc['one']['suggerer'] and len(rc['one']['rouges']) == 1)
        check('récupération : deux signaux (performance + échec) → décharge proposée', rc['two']['suggerer'])
        check('récupération : sommeil court + fatigue + 7 semaines → proposée ; moins de 4 nuits de sommeil ignorées', rc['sleep']['suggerer'] and not rc['fewSleep']['rouges'])
        check('récupération : douleur forte signalée à part, sans décharge', rc['pain']['douleur'] and not rc['pain']['suggerer'])

        # --- 8. parcours séance : programme généré → séance → progression, récupération, bandeau, jamais de changement automatique ---
        flow = pg.evaluate("""() => {
          localStorage.clear(); db = newDB(); db.profile.onboarded = true; db.profile.niveau = 'inter'; db.profile.taille = 178; db.profile.sexe = 'homme'; db.profile.age = 30; db.profile.unites = { poids: 'kg', taille: 'cm' };
          db.weights.push({ id: 'w', date: today(), time: '', kg: 78, note: '' });
          Onb.start(); Object.assign(Onb.state.d, { sexe: 'homme', age: '30', taille: 178, poids: 78, objectif: 'masse', morpho: 'moyenne', cible: 82, lieu: 'salle', niveau: 'inter', seances: 3, duree: 60, activite: '1.3' }); Onb.finish('plan');
          var prog = db.programs.filter(function (p) { return p.statut === 'actif'; })[0], day = prog.days[0], progJson = JSON.stringify(prog);
          var firstEx = day.exos[0];
          Training.start(prog.id, day.id); var cs = db.currentSession;
          cs.exos[0].sets.forEach(function (s) { s.kg = 60; s.reps = cs.exos[0].repsMax || 8; s.rir = 2; s.done = true; });
          var rb = cs.exos[0].repsMax;
          Training.finish();
          var s = db.sessions[db.sessions.length - 1];
          App.act['sess.fb']({ dataset: { k: 'fatigue', v: '4' }, parentNode: document.body });
          var tip = Corps.progression({ nom: s.exos[0].nom, exoId: s.exos[0].exoId, repsMax: s.exos[0].repsMax, sets: [{ reps: firstEx.reps }] }, exoHistory(exoKey(s.exos[0])).slice(-1)[0]);
          return { repsMax: rb, saved: s.exos[0].repsMax, fatigue: s.fatigue, tip: tip, unchanged: JSON.stringify(db.programs.filter(function (p) { return p.statut === 'actif'; })[0]) === progJson, banner: Plus.deloadBanner(), nExo: day.exos.length, hasRange: day.exos.every(function (e) { return e.repsMax > e.reps || /gainage|planche/i.test(e.nom); }) };
        }""")
        check('séance : le programme généré garde la fourchette de répétitions et elle est copiée dans la séance', flow['repsMax'] and flow['saved'] == flow['repsMax'] and flow['hasRange'], flow)
        check('séance : fatigue enregistrée en un toucher', flow['fatigue'] == 4)
        check('séance : conseil de progression généré après une séance réussie', 'kg' in flow['tip'] and ('essaie' in flow['tip'] or 'Garde' in flow['tip'] or 'RIR' in flow['tip']), flow['tip'])
        check('séance : le programme n\'est jamais modifié automatiquement', flow['unchanged'])
        check('récupération : pas de bandeau de décharge après une seule séance', flow['banner'] == '')

        # --- 9. export / import ---
        ei = pg.evaluate("""() => Settings.payload(false).then(function (d) {
          var snap = JSON.stringify(d.db), n = { s: d.db.sessions.length, p: d.db.programs.length, w: d.db.weights.length };
          db = migrate(newDB()); save();
          var empty = db.sessions.length;
          db = migrate(JSON.parse(JSON.stringify(d)).db); save();
          return { same: JSON.stringify(db) === snap, empty: empty, n: n, now: { s: db.sessions.length, p: db.programs.length, w: db.weights.length } };
        })""")
        check('export puis import : séances, programmes et pesées restitués à l\'identique', ei['same'] and ei['empty'] == 0 and ei['n'] == ei['now'] and ei['n']['s'] >= 1, ei)

        # --- 10. parcours des écrans principaux ---
        errs2 = []
        pg.on('pageerror', lambda e: errs2.append(str(e)))
        for route in ['dashboard', 'training', 'training/bibliotheque', 'nutrition', 'nutrition/diete', 'calc', 'corps', 'corps/effort', 'corps/force', 'poids', 'activite', 'reglages']:
            pg.goto(url + '#/' + route)
            pg.wait_for_timeout(250)
        check('écrans principaux : aucune erreur JavaScript', not errs2, errs2[:3])
        calc_ok = pg.evaluate("() => { go('calc'); render(); var f = document.querySelector('#calc-form'); return f && f.elements.protKg.value && Number(f.elements.protKg.value) >= 1.6 }")
        check('calculateur : protéines par défaut issues des règles centralisées', calc_ok)

        # --- 11. fichiers : service worker aligné sur index.html ---
        html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
        sw = open(os.path.join(ROOT, 'sw.js'), encoding='utf-8').read()
        import re
        refs = re.findall(r'(?:src|href)="((?:js|css)/[^"]+)"', html)
        missing = [r_ for r_ in refs if "'" + r_ + "'" not in sw]
        check('service worker : tous les scripts et feuilles de style d\'index.html sont préchargés', not missing, missing)
        gone = [m for m in re.findall(r"'([^']+)'", sw.split('var CORE')[1].split('];')[0]) if m != './' and not os.path.exists(os.path.join(ROOT, m.split('?')[0]))]
        check('service worker : tous les fichiers préchargés existent', not gone, gone)

        # --- 12. hors ligne ---
        ctx2 = b.new_context(viewport={'width': 390, 'height': 844})
        pg2 = ctx2.new_page(); e3 = []
        pg2.on('pageerror', lambda e: e3.append(str(e)))
        pg2.goto(url.replace('127.0.0.1', 'localhost')); pg2.wait_for_timeout(500)
        pg2.evaluate("db.profile.onboarded = true; save();")
        pg2.wait_for_timeout(4000)
        reg = pg2.evaluate("navigator.serviceWorker.getRegistrations().then(function (r) { return r.length; })")
        cached = pg2.evaluate("caches.keys().then(function (k) { return caches.open(k[0]).then(function (c) { return c.keys().then(function (l) { return l.length; }); }); })")
        check('hors ligne : service worker installé et fichiers préchargés (%s)' % cached, reg >= 1 and cached >= 40, (reg, cached))
        ctx2.set_offline(True)
        pg2.reload(); pg2.wait_for_timeout(1200)
        txt = pg2.evaluate("document.body.innerText.length")
        check('hors ligne : rechargement sans réseau, l\'appli s\'affiche et fonctionne', txt > 100 and not e3, (txt, e3[:2]))
        pg2.evaluate("Onb.start()"); pg2.wait_for_timeout(300)
        pg2.evaluate("Onb.state.i = 7; Onb.state.d.sexe = 'femme'; Onb.draw()"); pg2.wait_for_timeout(600)
        imgs = pg2.evaluate("Array.prototype.slice.call(document.querySelectorAll('#onb img')).filter(function (i) { return i.complete && i.naturalWidth > 0; }).length")
        check('hors ligne : les photos de morphologie du questionnaire s\'affichent', imgs >= 4, imgs)
        ctx2.close()

        # --- 13. plans de référence ---
        ref_path = os.path.join(ROOT, 'tests', 'ref', 'plans.json')
        snap = {name: {'kcal': R['kcal'], 'prot': R['prot'], 'jours': [{'nom': day['nom'], 'min': day['minutes'], 'exos': ['%s %dx%s-%s/%ds [%s]' % (e['nom'], e['series'], e['reps'], e['repsMax'], e['repos'], e['role'][0]) for e in day['exos']]} for day in R['plan']]} for name, R in plans.items()}
        if UPDATE or not os.path.exists(ref_path):
            os.makedirs(os.path.dirname(ref_path), exist_ok=True)
            json.dump(snap, open(ref_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            check('plans de référence enregistrés (%d profils)' % len(snap), True)
        else:
            old = json.load(open(ref_path, encoding='utf-8'))
            diff = [k for k in snap if snap[k] != old.get(k)] + [k for k in old if k not in snap]
            check('plans de référence inchangés (sinon relire puis lancer avec --update) : %s' % (', '.join(x[:12] for x in diff)), not diff, diff)
        b.close()
    srv.shutdown()
    bad = [r_ for r_ in results if not r_[1]]
    print('\n%d tests, %d échec(s)' % (len(results), len(bad)))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    run()
