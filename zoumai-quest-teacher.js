/* Tableau enseignant : projection en lecture seule des résultats Quest autorisés. */
(() => {
  'use strict';
  function node(tag, label, cls) {
    const el = document.createElement(tag);
    if (label !== undefined) el.textContent = label;
    if (cls) el.className = cls;
    return el;
  }
  function evaluate(pupil) {
    if (!Array.isArray(pupil?.byActivity) || !window.ZoumaiQuest?.evaluate) return null;
    return window.ZoumaiQuest.evaluate(pupil);
  }
  function bar(value, max, label) {
    const el = node('progress');
    el.max = Math.max(1, max);
    el.value = value;
    el.setAttribute('aria-label', label);
    return el;
  }
  function pathStyle(el, path) {
    if (/^#[0-9a-f]{6}$/i.test(path.color)) el.style.setProperty('--sq-color', path.color);
  }

  function renderClass(root, pupils) {
    root.replaceChildren();
    const actualPupils = pupils.filter(p => p.active && !p.isTest);
    if (!actualPupils.length) {
      root.append(node('p', 'Aucun compte élève actif.', 'muted'));
      return;
    }
    const views = actualPupils.map(evaluate);
    if (views.some(v => !v)) {
      root.append(node('p', 'Le suivi par parcours n’est pas disponible pour toute la classe.', 'muted'));
      return;
    }
    root.append(node('p', 'Élèves ayant au moins un résultat, puis élèves au niveau bronze ou plus dans au moins une compétence. Les ouvertures de page ne comptent pas.', 'muted'));
    const grid = node('div', undefined, 'sq-grid');
    for (const path of views[0].paths) {
      const current = views.map(v => v.paths.find(p => p.id === path.id));
      if (current.some(p => !p)) continue;
      const seen = current.filter(p => p.activities.some(a => a.stats.attempts > 0)).length;
      const bronze = current.filter(p => p.activities.some(a => a.level >= 2)).length;
      const panel = node('article', undefined, 'sq-card');
      pathStyle(panel, path);
      panel.append(
        node('h4', path.title),
        node('p', seen + ' / ' + current.length + ' avec un résultat'),
        bar(seen, current.length, path.title + ' : élèves avec résultat'),
        node('p', bronze + ' / ' + current.length + ' au bronze ou plus'),
        bar(bronze, current.length, path.title + ' : élèves au bronze ou plus')
      );
      grid.append(panel);
    }
    root.append(grid);
  }

  function renderStudent(pupil) {
    const section = node('details', undefined, 'sq-student');
    section.append(node('summary', 'ZouMaï Quest · Progression par parcours'));
    const view = evaluate(pupil);
    if (!view) {
      section.append(node('p', 'Suivi par parcours indisponible.', 'muted'));
      return section;
    }
    section.append(node('p', 'Les paliers ci-dessous indiquent la maîtrise d’après les résultats enregistrés. Les récompenses débloquées sont conservées séparément.', 'muted'));
    const snapshots = node('div', undefined, 'sq-snapshots');
    function badge(value, label) {
      const tile = node('div', undefined, 'sq-card');
      tile.append(node('strong', value), node('small', label));
      snapshots.append(tile);
    }
    const scored = view.paths.reduce((p, path) => p + path.activities.filter(a => a.stats.attempts > 0).length, 0);
    badge(String(scored), 'Compétences avec résultat');
    if (Number.isSafeInteger(pupil.quest?.days) && pupil.quest.days >= 0)
      badge(String(pupil.quest.days), 'Jours distincts avec résultat');
    else
      badge('Non disponible', 'Régularité');
    if (Array.isArray(pupil.quest?.earned))
      badge(String(new Set(pupil.quest.earned).size), 'Récompenses Quest conservées');
    else
      badge('Non disponible', 'Récompenses Quest');
    section.append(snapshots);
    const grid = node('div', undefined, 'sq-grid');
    const levels = ['', 'Découverte', 'Bronze', 'Argent', 'Or'];
    for (const path of view.paths) {
      const tile = node('details', undefined, 'sq-card');
      pathStyle(tile, path);
      const played = path.activities.filter(a => a.stats.attempts > 0);
      const bronze = path.activities.filter(a => a.level >= 2).length;
      const summary = node('summary');
      summary.append(node('strong', path.title), node('small', played.length
        ? bronze + ' / ' + path.activities.length + ' au bronze ou plus'
        : 'Aucun résultat dans ce parcours'));
      tile.append(summary);
      if (played.length) {
        const list = node('ul');
        for (const entry of played) {
          const s = entry.stats;
          const rate = s.possible > 0 ? Math.round(100 * s.scored / s.possible) + ' %' : 'Pas de taux';
          const item = node('li');
          item.append(node('strong', entry.label), node('small',
            [levels[entry.level], s.attempts + ' résultat(s)', rate].filter(Boolean).join(' · ')
          ));
          list.append(item);
        }
        tile.append(list);
      } else {
        tile.append(node('p', 'Les prochaines activités enregistrées s’afficheront ici.', 'muted'));
      }
      grid.append(tile);
    }
    section.append(grid);
    return section;
  }

  window.ZoumaiQuestTeacher = { renderClass, renderStudent };
})();
