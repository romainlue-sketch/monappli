'use strict';
/* ============ Générateur de programme ============
   Choisit uniquement dans le catalogue (js/catalogue.js), selon des motifs de mouvement (js/rules.js).
   Étapes : gabarit de séances → choix des exercices → prescription par rôle et objectif → durée → volume effectif par muscle.
   Drapeaux d'une ligne : e = accessible aux débutants, h = convient aux charges lourdes (3 à 6 répétitions). */
/* Composés aux haltères adaptés à des séries de 5 à 8 répétitions en force */
var GEN_LOADABLE = ['Développé au sol haltères', 'Développé couché haltères', 'Développé incliné haltères', 'Rowing haltères penché deux bras', 'Rowing haltère un bras banc', 'Soulevé de terre roumain haltères', 'Développé épaules haltères assis', 'Développé épaules haltères debout', 'Squat haltères sur les épaules'];
var GEN_CUR = {
  hpush: { salle: ['Développé couché barre|h', 'Développé couché haltères|e', 'Développé couché Smith|eh', 'Développé couché machine convergente|e', 'Presse pectorale assis|e'], materiel: ['Développé au sol haltères|e', 'Pompes|e', 'Développé couché haltères|e'], sans: ['Pompes inclinées (mains surélevées)|e', 'Pompes|e', 'Pompes tempo lent (4 secondes)|e', 'Pompes larges'] },
  ipush: { salle: ['Développé incliné haltères|e', 'Développé incliné barre|h', 'Développé incliné Smith|eh', 'Développé incliné machine|e'], materiel: ['Développé incliné haltères|e', 'Pompes déclinées (pieds surélevés)'], sans: ['Pompes déclinées (pieds surélevés)', 'Pompes larges|e', 'Pompes|e'] },
  pecfly: { salle: ['Écartés poulie vis-à-vis haut vers bas|e', 'Pec deck|e', 'Écartés haltères banc plat', 'Écartés haltères inclinés'], materiel: ['Écartés au sol haltères|e', 'Écartés haltères banc plat'], sans: [] },
  vpull: { salle: ['Tractions pronation|h', 'Tirage vertical prise large|e', 'Tirage vertical prise neutre|e', 'Tirage vertical machine convergente|e', 'Tirage vertical prise serrée|e'], materiel: ['Tractions pronation|h', 'Tractions prise neutre', 'Tractions assistées à l’élastique|e', 'Tractions supination (chin-up)'], sans: [] },
  hpull: { salle: ['Rowing barre penché|h', 'Tirage horizontal poulie prise serrée|e', 'Rowing machine assis|e', 'Rowing haltère un bras banc|e', 'Tirage horizontal poulie prise neutre|e', 'Rowing T-bar'], materiel: ['Rowing haltère un bras banc|e', 'Rowing haltères penché deux bras', 'Rowing kettlebell un bras|e', 'Rowing élastique|e'], sans: ['Superman|e', 'Nage au sol (swimmer)|e', 'Superman alterné|e'] },
  vpush: { salle: ['Développé militaire barre debout|h', 'Développé épaules haltères assis|e', 'Développé épaules machine|e', 'Développé épaules Smith|eh', 'Développé Arnold'], materiel: ['Développé épaules haltères debout|e', 'Développé épaules haltères assis|e', 'Développé kettlebell un bras', 'Développé Arnold'], sans: ['Pompes pike|e', 'Pompes pike pieds surélevés'] },
  lat: { salle: ['Élévations latérales haltères|e', 'Élévations latérales poulie basse un bras|e', 'Élévations latérales machine|e', 'Élévations latérales poulie deux bras'], materiel: ['Élévations latérales haltères|e', 'Élévations latérales haltères assis|e'], sans: [] },
  rear: { salle: ['Oiseau machine (reverse pec deck)|e', 'Face pull poulie corde|e', 'Oiseau haltères penché', 'Oiseau poulie vis-à-vis'], materiel: ['Oiseau haltères penché|e', 'Face pull élastique|e', 'Élévations en T au sol'], sans: ['Élévations en T au sol|e', 'Élévations en Y au sol|e'] },
  curl: { salle: ['Curl barre EZ|e', 'Curl haltères alterné|e', 'Curl incliné haltères', 'Curl pupitre machine|e', 'Curl poulie basse barre|e'], materiel: ['Curl haltères alterné|e', 'Curl haltères assis|e', 'Curl incliné haltères', 'Curl concentration'], sans: ['Curl serviette en isométrie|e'] },
  curl_n: { salle: ['Curl marteau|e', 'Curl marteau corde poulie basse|e', 'Curl marteau incliné'], materiel: ['Curl marteau|e', 'Curl marteau alterné', 'Curl marteau croisé devant le torse'], sans: [] },
  tri_ext: { salle: ['Extension poulie haute corde|e', 'Extension poulie haute barre V|e', 'Barre au front barre EZ', 'Extension nuque poulie corde', 'Extension triceps machine|e'], materiel: ['Extension nuque haltère deux mains|e', 'Extension triceps au sol haltères|e', 'Kickback haltère', 'Barre au front haltères'], sans: ['Dips entre bancs (bench dips)|e'] },
  tri_press: { salle: ['Dips machine|e', 'Développé couché prise serrée triceps|h', 'Développé prise serrée Smith', 'Dips triceps (buste droit)'], materiel: ['Développé prise serrée haltères|e', 'Pompes prise serrée|e', 'Pompes diamant'], sans: ['Pompes prise serrée|e', 'Pompes diamant'] },
  squat: { salle: ['Squat barre|h', 'Presse à cuisses|eh', 'Hack squat machine|eh', 'Squat Smith|eh', 'Squat gobelet haltère|e'], materiel: ['Squat gobelet haltère|e', 'Squat gobelet kettlebell|e', 'Squat haltères sur les épaules', 'Squat tempo avec haltère'], sans: ['Squat poids du corps|e', 'Squat tempo lent|e', 'Squat avec pause en bas|e'] },
  lunge: { salle: ['Fentes marchées haltères|e', 'Squat bulgare haltères', 'Fentes arrière haltères|e', 'Step-up banc haltères|e', 'Squat bulgare Smith'], materiel: ['Squat bulgare haltères', 'Fentes arrière haltères|e', 'Fentes marchées haltères|e', 'Step-up banc haltères|e'], sans: ['Fentes marchées poids du corps|e', 'Squat bulgare poids du corps', 'Step-up poids du corps|e'] },
  quadext: { salle: ['Leg extension|e', 'Leg extension unilatéral'], materiel: [], sans: [] },
  hinge: { salle: ['Soulevé de terre roumain barre|h', 'Soulevé de terre roumain haltères|e', 'Soulevé de terre roumain Smith|e'], materiel: ['Soulevé de terre roumain haltères|e', 'Soulevé de terre roumain un bras', 'Soulevé de terre unilatéral kettlebell'], sans: ['Good morning poids du corps|e', 'Pont ischio talons surélevés|e'] },
  legcurl: { salle: ['Leg curl allongé|e', 'Leg curl assis|e', 'Leg curl allongé unilatéral'], materiel: ['Leg curl haltère entre les pieds', 'Pont ischio talons surélevés|e'], sans: ['Pont ischio talons surélevés|e', 'Curl ischio sur sliders'] },
  hipthrust: { salle: ['Hip thrust barre|h', 'Hip thrust machine|e', 'Hip thrust Smith|eh', 'Hip thrust haltère|e'], materiel: ['Hip thrust haltère|e', 'Pont fessier lesté|e', 'Hip thrust une jambe haltère'], sans: ['Pont fessier|e', 'Pont fessier une jambe', 'Hip thrust poids du corps|e'] },
  glute: { salle: ['Kickback poulie fessier|e', 'Abduction machine|e', 'Fentes arrière fessiers (buste penché)'], materiel: ['Fentes arrière fessiers (buste penché)', 'Squat sumo haltère|e'], sans: ['Pont fessier pieds surélevés|e', 'Clamshell|e'] },
  calf: { salle: ['Mollets debout machine|e', 'Mollets assis machine|e', 'Mollets à la presse|e', 'Mollets debout Smith'], materiel: ['Mollets debout haltère un bras|e', 'Mollets une jambe sur marche|e'], sans: ['Mollets une jambe sur marche|e', 'Mollets debout poids du corps|e'] },
  core: { salle: ['Crunch poulie haute à genoux|e', 'Gainage planche|e', 'Dead bug|e', 'Pallof press poulie', 'Relevé de jambes suspendu'], materiel: ['Gainage planche|e', 'Dead bug|e', 'Crunch|e', 'Roue abdominale à genoux'], sans: ['Gainage planche|e', 'Dead bug|e', 'Crunch|e', 'Bird dog|e'] }
};
/* Gabarits : une liste de variantes par type de séance (une par occurrence dans la semaine) ;
   un créneau = [motifs en rotation, rôle] ; « extras » servent à compléter le temps et le volume. */
var GEN_DAYS = {
  full: { nom: 'Corps entier', groupe: 'Corps entier', slots: [[['squat'], 'principal'], [['hpush', 'ipush'], 'principal'], [['vpull', 'hpull'], 'principal'], [['hinge', 'hipthrust'], 'secondaire'], [['vpush', 'lat'], 'secondaire'], [['hpull', 'vpull'], 'secondaire'], [['core'], 'accessoire']], extras: [[['curl', 'tri_ext'], 'accessoire'], [['lat', 'rear'], 'accessoire'], [['calf'], 'accessoire'], [['lunge', 'quadext'], 'secondaire'], [['tri_ext', 'curl'], 'accessoire']] },
  upper: { nom: 'Haut du corps', groupe: 'Haut du corps', slots: [[['hpush', 'ipush'], 'principal'], [['vpull', 'hpull'], 'principal'], [['vpush', 'ipush'], 'secondaire'], [['hpull', 'vpull'], 'secondaire'], [['lat', 'rear'], 'accessoire'], [['curl', 'curl_n'], 'accessoire'], [['tri_ext', 'tri_press'], 'accessoire']], extras: [[['rear', 'lat'], 'accessoire'], [['pecfly'], 'accessoire'], [['curl_n', 'curl'], 'accessoire'], [['core'], 'accessoire']] },
  lower: { nom: 'Bas du corps', groupe: 'Bas du corps', slots: [[['squat', 'hinge'], 'principal'], [['hinge', 'squat'], 'secondaire'], [['lunge', 'hipthrust'], 'secondaire'], [['legcurl', 'quadext'], 'accessoire'], [['calf'], 'accessoire'], [['core'], 'accessoire']], extras: [[['glute'], 'accessoire'], [['quadext', 'legcurl'], 'accessoire'], [['hipthrust', 'lunge'], 'secondaire'], [['calf'], 'accessoire'], [['core'], 'accessoire']] },
  push: { nom: 'Push (pecs, épaules, triceps)', groupe: 'Haut du corps', slots: [[['hpush', 'ipush'], 'principal'], [['ipush', 'hpush'], 'secondaire'], [['vpush'], 'secondaire'], [['lat'], 'accessoire'], [['tri_ext', 'tri_press'], 'accessoire']], extras: [[['pecfly'], 'accessoire'], [['tri_press', 'tri_ext'], 'accessoire']] },
  pull: { nom: 'Pull (dos, biceps)', groupe: 'Haut du corps', slots: [[['vpull', 'hpull'], 'principal'], [['hpull', 'vpull'], 'principal'], [['rear'], 'accessoire'], [['curl', 'curl_n'], 'accessoire'], [['core'], 'accessoire']], extras: [[['curl_n', 'curl'], 'accessoire'], [['vpull', 'hpull'], 'secondaire']] },
  legs: { nom: 'Jambes', groupe: 'Bas du corps', slots: [[['squat', 'hinge'], 'principal'], [['hinge', 'squat'], 'secondaire'], [['lunge', 'hipthrust'], 'secondaire'], [['legcurl', 'quadext'], 'accessoire'], [['calf'], 'accessoire'], [['core'], 'accessoire']], extras: [[['glute'], 'accessoire'], [['quadext', 'legcurl'], 'accessoire']] }
};
var GEN_SPLIT = { 2: ['full', 'full'], 3: ['full', 'full', 'full'], 4: ['upper', 'lower', 'upper', 'lower'], 5: ['push', 'pull', 'legs', 'upper', 'lower'], 6: ['push', 'pull', 'legs', 'push', 'pull', 'legs'] };
var GEN_ALT = { Pectoraux: ['hpush', 'ipush', 'pecfly', 'dip', 'tri_press'], Dos: ['vpull', 'hpull'] };
/* Compléments quand un créneau reste vide faute de matériel ou à cause d'une limite */
var GEN_FALLBACK = { vpull: ['hpull'], hpull: ['vpull'], vpush: ['lat'], ipush: ['hpush'], hpush: ['ipush'], squat: ['lunge'], lunge: ['squat'], hinge: ['hipthrust', 'legcurl'], hipthrust: ['glute', 'hinge'], legcurl: ['hinge'], curl_n: ['curl'], tri_press: ['tri_ext'], lat: ['rear'], rear: ['lat'], quadext: ['squat', 'lunge'], pecfly: ['hpush'], glute: ['hipthrust'], calf: [] };

var Gen = {
  /* ---- candidats d'un motif ---- */
  cands: function (pat, d, niv, ctx) {
    var lieu = d.lieu || 'salle', raw = (GEN_CUR[pat] || {})[lieu] || [], out = [];
    raw.forEach(function (line) {
      var p = line.split('|'), nom = p[0], fl = p[1] || '', e = Catalogue.find(nom); if (!e) return;
      if (CAT_LOC[e.eq].indexOf(lieu) < 0) return;
      if (!Catalogue.okMat(e, d)) return;
      if (niv === 'debutant' && e.adv) return;
      if (!Sante.okLim(nom, d)) return;
      if (Sante.isExcl(nom, d)) return;
      out.push({ nom: nom, groupe: e.groupe, eq: e.eq, e: fl.indexOf('e') >= 0, h: fl.indexOf('h') >= 0 && niv !== 'debutant' && !ctx.noHeavy, ld: GEN_LOADABLE.indexOf(nom) >= 0 && niv !== 'debutant' && !ctx.noHeavy, pat: pat });
    });
    if (niv === 'debutant' && out.some(function (c) { return c.e; })) out = out.filter(function (c) { return c.e; });
    return out;
  },
  /* ---- choix pour un créneau ---- */
  choose: function (pat, role, d, niv, ctx, occ, usedDay) {
    var list = Gen.cands(pat, d, niv, ctx).filter(function (c) { return !usedDay[c.nom]; });
    if (!list.length) return null;
    var force = d.objectif === 'force' && role === 'principal', sante = d.objectif === 'sante';
    if (force) { var hv = list.filter(function (c) { return c.h; }); if (hv.length) list = hv.concat(list.filter(function (c) { return !c.h; })); }
    else if (sante) { list = list.filter(function (c) { return c.e; }).concat(list.filter(function (c) { return !c.e; })); }
    else if (niv !== 'debutant') { /* deux variantes dans la semaine : celle de base, puis une autre */ }
    var vars = niv === 'debutant' ? [list[0]] : [list[0], list[1] || list[0]];
    var week = ctx.week[pat] = ctx.week[pat] || [];
    var pick = vars[(ctx.occ[pat] = (ctx.occ[pat] || 0)) % vars.length];
    ctx.occ[pat]++;
    if (usedDay[pick.nom]) pick = list[0];
    if (week.indexOf(pick.nom) < 0) week.push(pick.nom);
    return pick;
  },
  /* ---- prescription ---- */
  prescrire: function (c, role, d, niv, P, coeur) {
    var R = RULES, depart = R.roles[role].depart[niv], max = R.roles[role].max[niv], obj = d.objectif, reps, repos, series = depart;
    if (Rules.isGainage(c.nom)) { return { series: Math.min(series, 3), reps: R.reps.gainage[0][0] + 10, repsMax: R.reps.gainage[0][1], repos: R.reps.gainage[1] }; }
    var heavy = obj === 'force' && role === 'principal' && c.h && !coeur && !P.ado;
    if (obj === 'force') {
      if (niv === 'debutant') { var f = R.reps.forceDeb[role]; reps = f[0]; repos = f[1]; }
      else if (heavy) { var fl = P.s50 ? R.reps.forceLourd.age50 : R.reps.forceLourd[niv]; reps = fl[0]; repos = fl[1]; series = max; }
      else if (role === 'principal' && c.ld && !coeur && !P.ado) { reps = R.reps.forceHalteres[0]; repos = R.reps.forceHalteres[1]; }
      else if (role === 'principal') { reps = R.reps.forcePrincipalLeger[0]; repos = R.reps.forcePrincipalLeger[1]; }
      else if (role === 'secondaire') { reps = R.reps.forceSecondaire[0]; repos = R.reps.forceSecondaire[1]; }
      else { reps = R.reps.forceAccessoire[0]; repos = R.reps.forceAccessoire[1]; }
    } else if (obj === 'sante') {
      var s = R.reps.sante[role]; reps = s[0]; repos = s[1]; series = Math.min(series, R.plafonds.sante); if (role !== 'principal') series = Math.min(series, 2);
    } else {
      var h = niv === 'debutant' ? R.reps.hyperDeb[role] : R.reps.hyper[role]; reps = h[0]; repos = h[1];
    }
    reps = reps.slice();
    if (P.ado) { series = Math.min(series, R.plafonds.mineur); reps[0] = Math.max(reps[0], R.prudence.mineurRepsMin); reps[1] = Math.max(reps[1], reps[0] + 3); }
    if (coeur) { series = Math.min(series, R.plafonds.coeur); reps[0] = Math.max(reps[0], R.prudence.coeurRepsMin); reps[1] = Math.max(reps[1], reps[0] + 3); repos = Math.max(repos, R.prudence.coeurRepos); }
    return { series: series, reps: reps[0], repsMax: reps[1], repos: repos, heavy: heavy };
  },
  /* ---- construction ---- */
  build: function (d) {
    var kinds = GEN_SPLIT[d.seances] || GEN_SPLIT[3], niv = Rules.niveau(d.niveau), P = Onb.profil(d), act = Sante.active(d), coeur = act.indexOf('coeur') >= 0;
    var T = d.duree > 0 ? d.duree : RULES.temps.sansLimite, ctx = { week: {}, occ: {}, noHeavy: P.ado || coeur };
    var cnt = {}, days = [], R = RULES.temps;
    kinds.forEach(function (k, di) {
      var tpl = GEN_DAYS[k], occ = cnt[k] = (cnt[k] || 0) + 1, o = occ - 1, usedDay = {}, usedPat = {}, exos = [];
      var place = function (slot, extra) {
        var pats = slot[0], role = slot[1], order = [], i;
        for (i = 0; i < pats.length; i++) order.push(pats[(o + i) % pats.length]);
        order.forEach(function (p) { (GEN_FALLBACK[p] || []).forEach(function (f) { if (order.indexOf(f) < 0) order.push(f); }); });
        for (i = 0; i < order.length; i++) {
          var pat = order[i]; if (usedPat[pat]) continue;
          var c = Gen.choose(pat, role, d, niv, ctx, o, usedDay); if (!c) continue;
          usedPat[pat] = 1; usedDay[c.nom] = 1;
          var rx = Gen.prescrire(c, role, d, niv, P, coeur);
          exos.push({ nom: c.nom, groupe: c.groupe, pat: pat, role: role, series: rx.series, reps: rx.reps, repsMax: rx.repsMax, repos: rx.repos, heavy: !!rx.heavy, extra: !!extra });
          return true;
        }
        return false;
      };
      tpl.slots.forEach(function (s) { place(s, false); });
      days.push({ nom: k === 'full' ? 'Corps entier ' + String.fromCharCode(65 + (di % 3)) : (kinds.filter(function (x) { return x === k; }).length > 1 && k !== 'push' && k !== 'pull' && k !== 'legs' ? tpl.nom + ' ' + String.fromCharCode(64 + occ) : tpl.nom), groupe: tpl.groupe, exos: exos, _k: k, _place: place, _extras: tpl.extras.slice(), _T: T });
    });
    Gen.fitTime(days, T, niv, d.dureePref);
    Gen.fitVolume(days, d, niv);
    return Gen.finish(days, d, niv);
  },
  mins: function (day) { return Rules.dayMinutes(day.exos); },
  /* Réduit si la séance dépasse la durée demandée de plus de 10 %, complète si elle est très en dessous */
  fitTime: function (days, T, niv, pref) {
    var R = RULES.temps, fill = RULES.temps.remplissage[pref] != null ? RULES.temps.remplissage[pref] : RULES.temps.remplissage.equilibre;
    days.forEach(function (day) {
      var guard = 40;
      while (Gen.mins(day) > T * R.tolerance && guard--) {
        var ex = day.exos, idx = -1, i;
        for (i = ex.length - 1; i >= 0; i--) if (ex[i].role === 'accessoire' || ex[i].extra) { idx = i; break; }
        if (idx < 0) for (i = ex.length - 1; i >= 0; i--) if (ex[i].role === 'secondaire') { idx = i; break; }
        if (idx >= 0) { if (ex[idx].series > 2) ex[idx].series--; else ex.splice(idx, 1); continue; }
        var p = ex.filter(function (x) { return x.series > 3; })[0]; if (p) { p.series--; continue; }
        if (ex.length > 2) { ex.pop(); continue; } break;
      }
      guard = 8;
      while (fill > 0 && Gen.mins(day) < T * fill && day._extras.length && guard--) {
        var s = day._extras.shift(), allE = []; days.forEach(function (x) { x.exos.forEach(function (e) { allE.push(e); }); });
        var vNow = Rules.weeklyVolume(allE), grp = GEN_PAT_GROUP(s[0][0]);
        if (grp && (vNow[grp] || 0) >= Rules.range(niv, grp)[1]) continue;
        if (day._place(s, true)) { if (Gen.mins(day) > T * 1.05) { day.exos.pop(); break; } }
      }
    });
  },
  fitVolume: function (days, d, niv) {
    var T = days.length ? days[0]._T : 60, tol = T * 1.05, allEx = function () { var l = []; days.forEach(function (x) { x.exos.forEach(function (e) { l.push(e); }); }); return l; };
    var cap = function (e) { return RULES.roles[e.role].max[niv]; };
    var order = ['Pectoraux', 'Dos', 'Quadriceps', 'Épaules', 'Ischio-jambiers', 'Fessiers', 'Biceps', 'Triceps', 'Mollets', 'Abdominaux'];
    var P = Onb.profil(d), limitCap = P.ado ? RULES.plafonds.mineur : 99, coeurCap = Sante.active(d).indexOf('coeur') >= 0 ? RULES.plafonds.coeur : 99, hardCap = Math.min(limitCap, coeurCap);
    var eff = function () { return Rules.weeklyVolume(allEx()); };
    order.forEach(function (m) {
      var r = Rules.range(niv, m), guard = 30, v, lo = r[0] + (RULES.temps.visee[d.dureePref] || 0) * (r[1] - r[0]);
      /* Trop peu : ajoute d'abord des séries (jamais au-delà du plafond du rôle), puis un exercice distinct */
      while ((v = eff()[m] || 0) < lo && guard--) {
        var done = false;
        days.some(function (day) {
          return day.exos.some(function (e) {
            if (e.groupe !== m || e.series >= Math.min(cap(e), hardCap)) return false;
            e.series++; if (Gen.mins(day) > tol) { e.series--; return false; } done = true; return true;
          });
        });
        if (done) continue;
        var added = false;
        days.some(function (day) {
          var idx = day._extras.findIndex(function (s) { return s[0].some(function (p) { return GEN_PAT_GROUP(p) === m; }); });
          if (idx < 0) return false;
          var s = day._extras.splice(idx, 1)[0];
          if (day._place(s, true)) { if (Gen.mins(day) > tol) { day.exos.pop(); return false; } added = true; return true; }
          return false;
        });
        if (!added) break;
      }
      /* Trop : retire d'abord les séries des accessoires, puis des secondaires */
      guard = 30;
      while ((eff()[m] || 0) > r[1] + RULES.margeHaut && guard--) {
        var cut = false;
        ['accessoire', 'secondaire', 'principal'].some(function (role) {
          return days.slice().reverse().some(function (day) {
            return day.exos.slice().reverse().some(function (e) { if (e.groupe !== m || e.role !== role || e.series <= 2) return false; e.series--; cut = true; return true; });
          });
        });
        if (!cut) {
          /* Plus de séries à retirer : supprime un exercice non principal à 2 séries (jamais le seul du muscle) */
          var rm = false;
          ['accessoire', 'secondaire'].some(function (role) {
            return days.slice().reverse().some(function (day) {
              var same = day.exos.filter(function (e) { return e.groupe === m; });
              if (day.exos.length <= 3) return false;
              return day.exos.slice().reverse().some(function (e, ri) {
                if (e.groupe !== m || e.role !== role || e.series > 2) return false;
                var idx = day.exos.lastIndexOf(e), others = 0; days.forEach(function (dd) { dd.exos.forEach(function (x) { if (x.groupe === m && x !== e) others++; }); });
                if (!others && (eff()[m] || 0) - e.series < r[0]) return false;
                day.exos.splice(idx, 1); rm = true; return true;
              });
            });
          });
          if (!rm) break;
        }
      }
    });
  },
  finish: function (days, d, niv) {
    var all = []; days.forEach(function (day) { day.exos.forEach(function (e) { all.push(e); }); });
    var vol = Rules.weeklyVolume(all), info = {}, warn = [];
    Object.keys(RULES.taille).forEach(function (m) {
      var r = Rules.range(niv, m), v = vol[m] || 0, st = v < r[0] ? 'bas' : v > r[1] + RULES.margeHaut ? 'haut' : 'ok';
      var direct = all.filter(function (e) { return e.groupe === m; }).reduce(function (a, e) { return a + e.series; }, 0);
      info[m] = { eff: v, direct: direct, min: r[0], max: r[1], etat: st };
      if (st === 'bas' && r[0] > 0) warn.push(m);
    });
    var out = days.map(function (day) { return { nom: day.nom, groupe: day.groupe, exos: day.exos.map(function (e) { return { nom: e.nom, groupe: e.groupe, role: e.role, pat: e.pat, series: e.series, reps: e.reps, repsMax: e.repsMax, repos: e.repos }; }), minutes: Math.round(Gen.mins(day)) }; });
    out.vol = {}; Object.keys(vol).forEach(function (m) { out.vol[m] = vol[m]; });
    out.volInfo = info; out.sousRepere = warn;
    return out;
  }
};
function GEN_PAT_GROUP(p) { return RULES_PAT[p] ? RULES_PAT[p].g : ''; }
