'use strict';
/* ============ Paramètres, sauvegarde, restauration ============ */
var Settings = {
  profileModal: function () {
    var p = db.profile;
    modalForm({
      title: 'Mon profil', intro: 'Ces informations servent aux calculs (IMC, masse grasse estimée, besoins caloriques).',
      fields: [{ name: 'nom', label: 'Prénom (facultatif)', type: 'text', value: p.nom }, { name: 'sexe', label: 'Sexe', type: 'select', options: [['homme', 'Homme'], ['femme', 'Femme']], value: p.sexe, w: 'half' }, { name: 'age', label: 'Âge', type: 'number', int: true, min: 10, max: 110, value: p.age, w: 'half', suffix: 'ans' }, { name: 'taille', label: 'Taille', type: 'number', suffix: lUnit(), value: isNum(p.taille) ? dispL(p.taille, 1) : '', w: 'half' }, { name: 'poidsDepart', label: 'Poids de départ (référence)', type: 'number', suffix: wUnit(), value: isNum(p.poidsDepart) ? dispW(p.poidsDepart, 1) : '', w: 'half', hint: 'Vide : première pesée' }, { name: 'poidsObjectif', label: 'Objectif de poids', type: 'number', suffix: wUnit(), value: isNum(p.poidsObjectif) ? dispW(p.poidsObjectif, 1) : '', w: 'half' }, { name: 'dateDepart', label: 'Date de départ', type: 'date', value: p.dateDepart || '', w: 'half' }, { name: 'seancesSemaine', label: 'Séances par semaine visées', type: 'number', int: true, min: 0, max: 14, value: p.seancesSemaine, w: 'half' }, { name: 'pas', label: 'Objectif de pas par jour', type: 'number', int: true, min: 0, max: 60000, value: p.pas, w: 'half' }],
      onSubmit: function (v) {
        var cm = v.taille != null ? dispToCm(v.taille) : null, kg0 = v.poidsDepart != null ? dispToKg(v.poidsDepart) : null, kgT = v.poidsObjectif != null ? dispToKg(v.poidsObjectif) : null;
        if (cm != null && (cm < 100 || cm > 250)) return 'Taille hors limites (100 à 250 cm)';
        if ((kg0 != null && (kg0 < 20 || kg0 > 400)) || (kgT != null && (kgT < 20 || kgT > 400))) return 'Poids hors limites';
        p.nom = v.nom; p.sexe = v.sexe; p.age = v.age != null ? Math.round(v.age) : null; p.taille = cm != null ? round(cm, 1) : null; p.poidsDepart = kg0 != null ? round(kg0, 2) : null; p.poidsObjectif = kgT != null ? round(kgT, 2) : null;
        p.dateDepart = v.dateDepart || (kg0 != null && !p.dateDepart ? today() : p.dateDepart); p.seancesSemaine = v.seancesSemaine; p.pas = v.pas;
        save(); render(); toast('Profil enregistré', 'ok');
      }
    });
  },
  targetsModal: function () {
    var p = db.profile;
    modalForm({
      title: 'Objectifs nutritionnels', intro: 'Valeurs par jour. Le calculateur peut te proposer des repères, mais tout reste modifiable ici.',
      fields: [{ name: 'kcal', label: 'Calories', type: 'number', int: true, min: 500, max: 10000, suffix: 'kcal', value: p.kcal }, { name: 'prot', label: 'Protéines', type: 'number', int: true, min: 0, max: 600, suffix: 'g', value: p.prot, w: 'half' }, { name: 'gluc', label: 'Glucides', type: 'number', int: true, min: 0, max: 1200, suffix: 'g', value: p.gluc, w: 'half' }, { name: 'lip', label: 'Lipides', type: 'number', int: true, min: 0, max: 400, suffix: 'g', value: p.lip, w: 'half' }, { name: 'fib', label: 'Fibres', type: 'number', int: true, min: 0, max: 150, suffix: 'g', value: p.fib, w: 'half' }],
      onSubmit: function (v) { p.kcal = v.kcal; p.prot = v.prot; p.gluc = v.gluc; p.lip = v.lip; p.fib = v.fib; save(); render(); toast('Objectifs enregistrés', 'ok'); }
    });
  },
  payload: function (withPhotos) {
    var data = { app: 'fitness-tracker-pro', version: 1, exportedAt: new Date().toISOString(), db: db };
    if (!withPhotos) return Promise.resolve(data);
    return Photos.all().then(function (list) { data.photos = list; return data; }, function () { return data; });
  },
  exportJSON: function (withPhotos) {
    Settings.payload(withPhotos).then(function (d) { db.profile.lastExport = today(); save(); download('fitness-tracker-sauvegarde-' + today() + '.json', 'application/json', JSON.stringify(d)); toast('Sauvegarde téléchargée', 'ok'); });
  },
  importFile: function (file) {
    var rd = new FileReader();
    rd.onerror = function () { toast('Lecture du fichier impossible', 'err'); };
    rd.onload = function () {
      var d; try { d = JSON.parse(rd.result); } catch (e) { toast('Ce fichier n’est pas une sauvegarde valide (JSON illisible)', 'err'); return; }
      var data = d && d.db ? d.db : d;
      if (!data || !Array.isArray(data.weights) || !data.profile) { toast('Ce fichier ne ressemble pas à une sauvegarde Muscu Lgrs', 'err'); return; }
      var n = data.weights.length + data.nutrition.length + data.sessions.length;
      confirmBox('Restaurer cette sauvegarde ? Elle remplacera toutes les données actuelles de cet appareil (' + n + ' enregistrements dans la sauvegarde).', { ok: 'Restaurer', danger: false, title: 'Restauration' }).then(function (ok) {
        if (!ok) return;
        db = migrate(data); save();
        var done = function () { render(); toast('Sauvegarde restaurée', 'ok'); };
        if (Array.isArray(d.photos)) Photos.clear().then(function () { return Promise.all(d.photos.map(function (p) { return Photos.add(p); })); }).then(done, done); else done();
      });
    };
    rd.readAsText(file);
  },
  reset: function () {
    confirmBox('Effacer toutes tes données (pesées, séances, repas, objectifs, photos) ? Cette action est définitive. Pense à exporter une sauvegarde avant.', { ok: 'Continuer', title: 'Tout effacer' }).then(function (ok) {
      if (!ok) return;
      confirmBox('Dernière confirmation : tout sera supprimé de cet appareil.', { ok: 'Oui, tout effacer', title: 'Es-tu sûr ?' }).then(function (ok2) {
        if (!ok2) return;
        db = newDB(); save(); Photos.clear().catch(function () { }); App.state = {}; stopRest(); go('dashboard'); render(); toast('Données effacées');
      });
    });
  },
  storageInfo: function () {
    var el = $('#storage-info'); if (!el || !navigator.storage || !navigator.storage.estimate) return;
    navigator.storage.estimate().then(function (e) { el.textContent = 'Espace utilisé par l’application : ' + fmtN(e.usage / 1048576, 1) + ' Mo.'; }).catch(function () { });
    if (navigator.storage.persisted) navigator.storage.persisted().then(function (p) { var b = $('#persist-info'); if (b) b.textContent = p ? 'Stockage protégé contre l’effacement automatique : oui.' : 'Stockage protégé contre l’effacement automatique : non accordé par le navigateur. Fais des sauvegardes régulières.'; });
  }
};
App.views.reglages = {
  title: 'Paramètres',
  render: function () {
    var p = db.profile, row = function (l, v) { return '<div class="list-i"><span class="grow muted">' + l + '</span><b>' + v + '</b></div>'; };
    var profil = card('Profil', row('Prénom', esc(p.nom || '—')) + row('Sexe', p.sexe === 'femme' ? 'Femme' : 'Homme') + row('Âge', p.age ? p.age + ' ans' : '—') + row('Taille', fmtL(p.taille)) + row('Poids de départ', fmtW(p.poidsDepart)) + row('Objectif de poids', fmtW(p.poidsObjectif)) + row('Séances par semaine', p.seancesSemaine != null ? p.seancesSemaine : '—') + row('Objectif de pas', p.pas ? fmtN(p.pas, 0) : '—'), { right: btn('Modifier', 'set.profile', { cls: 'sm primary', icon: 'edit' }) });
    var nutri = card('Calories et macros', row('Calories', p.kcal ? fmtN(p.kcal, 0) + ' kcal' : '—') + row('Protéines', p.prot != null ? p.prot + ' g' : '—') + row('Glucides', p.gluc != null ? p.gluc + ' g' : '—') + row('Lipides', p.lip != null ? p.lip + ' g' : '—') + row('Fibres', p.fib != null ? p.fib + ' g' : '—'), { right: '<a class="btn sm" href="#/calc">Calculateur</a>' + btn('Modifier', 'set.targets', { cls: 'sm primary', icon: 'edit' }) });
    var u = card('Unités et affichage', '<div class="fld"><label>Unité de poids</label><div class="chips">' + [['kg', 'Kilogrammes'], ['lb', 'Livres']].map(function (x) { return '<button type="button" class="chip ' + (p.unites.poids === x[0] ? 'on' : '') + '" data-act="set.unit" data-k="poids" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div><div class="fld"><label>Unité de longueur</label><div class="chips">' + [['cm', 'Centimètres'], ['in', 'Pouces']].map(function (x) { return '<button type="button" class="chip ' + (p.unites.longueur === x[0] ? 'on' : '') + '" data-act="set.unit" data-k="longueur" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div><div class="fld mb0"><label>Couleur d’accent</label><div class="chips">' + [['rouge', 'Rouge'], ['vert', 'Vert'], ['bleu', 'Bleu électrique']].map(function (x) { return '<button type="button" class="chip ' + (p.accent === x[0] ? 'on' : '') + '" data-act="set.accent" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div><div class="note">Les données restent enregistrées en kg et en cm : changer d’unité modifie seulement l’affichage.</div>');
    var logoCard = card('Logo de l’application', '<p class="muted">Choisis le logo affiché en haut à gauche et dans le menu.</p><div class="logo-grid">' + LOGOS.map(function (l) { return '<button type="button" class="logo-opt ' + (p.logo === l[0] ? 'on' : '') + '" data-act="set.logo" data-v="' + l[0] + '">' + logoHtml(52, l[0]) + '<span>' + l[1] + '</span></button>'; }).join('') + (p.logoImg ? '<button type="button" class="logo-opt ' + (p.logo === 'custom' ? 'on' : '') + '" data-act="set.logo" data-v="custom">' + '<img class="logo" src="' + p.logoImg + '" width="52" height="52" alt="" style="border-radius:12px;object-fit:cover"><span>Mon image</span></button>' : '') + '</div><div class="row mt"><label class="btn" style="margin:0;cursor:pointer;color:var(--text)">' + icon('upload', 16) + '<span>Utiliser ma propre image</span><input type="file" accept="image/*" data-chg="set.logoimg" hidden></label></div><p class="muted mt mb0">L’icône de l’écran d’accueil suit ton logo, mais iPhone la fige à l’ajout : supprime l’ancien raccourci puis refais « Sur l’écran d’accueil » après avoir choisi ton logo.</p>');
    var prog = card('Programmes et exercices', '<div class="row"><a class="btn" href="#/training">Mes programmes (' + db.programs.length + ')</a><a class="btn" href="#/training/exercices">Mes exercices (' + db.exercises.length + ')</a><a class="btn" href="#/objectifs">Mes objectifs (' + db.goals.length + ')</a></div>');
    var data = card('Sauvegarde et restauration', '<p class="muted">Tes données sont stockées uniquement sur cet appareil. Si tu changes de téléphone ou si le navigateur est réinitialisé, elles seraient perdues : exporte une sauvegarde régulièrement.</p><label class="chk"><input type="checkbox" id="bk-photos"><span>Inclure les photos de progression (fichier plus lourd)</span></label><div class="row">' + btn('Exporter une sauvegarde', 'set.export', { cls: 'primary', icon: 'download' }) + '<label class="btn" style="margin:0;cursor:pointer;color:var(--text)">' + icon('upload', 16) + '<span>Restaurer une sauvegarde</span><input type="file" accept="application/json,.json" data-chg="set.import" hidden></label>' + btn('Tout effacer', 'set.reset', { cls: 'danger', icon: 'trash' }) + '</div><p class="muted mt mb0" id="storage-info"></p><p class="muted mb0" id="persist-info"></p>');
    var hist = card('Historique et présentation', '<p class="muted">Importe tes séances depuis Hevy ou Strong (fichier CSV), ou refais les questions de départ pour générer un nouveau plan.</p><div class="row">' + btn('Importer un historique', 'imp.open', { icon: 'upload' }) + btn('Refaire la présentation', 'set.onb', { icon: 'play' }) + '</div>');
    var inst = card('Installer sur l’écran d’accueil', '<p><b>Android (Chrome)</b> : menu ⋮ puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».</p><p><b>iPhone (Safari)</b> : bouton Partager puis « Sur l’écran d’accueil ».</p><p class="muted mb0">Une fois installée, l’application fonctionne aussi sans connexion (hors recherche d’aliments en ligne).</p>');
    var health = card('Santé connectée', '<p class="muted mb0">La synchronisation automatique des pas (Health Connect) existe seulement dans l’application Android. Sur le site, importe tes pas depuis Santé dans l’onglet Activité, ou saisis-les à la main.</p>');
    return pageHead('Paramètres') + '<div class="grid g-2">' + profil + nutri + '</div><div style="height:14px"></div>' + logoCard + u + hist + prog + Plus.remindCard() + data + inst + health;
  },
  mount: function () { Settings.storageInfo(); }
};
App.act['set.profile'] = function () { Settings.profileModal(); };
App.act['set.profileModal'] = function () { Settings.profileModal(); };
App.act['set.targets'] = function () { Settings.targetsModal(); };
App.act['set.unit'] = function (el) { db.profile.unites[el.dataset.k] = el.dataset.v; save(); render(); toast('Unité modifiée', 'ok'); };
App.act['set.accent'] = function (el) { db.profile.accent = el.dataset.v; save(); render(); };
App.act['set.export'] = function () { Settings.exportJSON(!!($('#bk-photos') || {}).checked); };
App.chg['set.import'] = function (el) { if (el.files && el.files[0]) Settings.importFile(el.files[0]); el.value = ''; };
App.act['set.reset'] = function () { Settings.reset(); };
App.act['set.logo'] = function (el) { db.profile.logo = el.dataset.v; save(); render(); toast('Logo modifié', 'ok'); };
App.chg['set.logoimg'] = function (el) {
  var f = el.files && el.files[0]; el.value = ''; if (!f) return;
  resizeImage(f, 400, 0.9).then(function (url) { db.profile.logoImg = url; db.profile.logo = 'custom'; save(); render(); toast('Logo modifié', 'ok'); }, function () { toast('Image illisible', 'err'); });
};
App.act['set.onb'] = function () { confirmBox('Refaire la présentation ? Ton nouveau plan sera ajouté (l’ancien programme actif est archivé) et ton poids de départ sera mis à jour. Tes séances et pesées restent intactes.', { ok: 'Refaire', danger: false, title: 'Présentation' }).then(function (ok) { if (ok) Onb.start(); }); };
