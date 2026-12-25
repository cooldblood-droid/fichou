// Shows the workout carried by the link (after "#") and hands it to the app. Nothing is sent anywhere: the
// browser keeps the part after "#" to itself. Text goes in through textContent only, never as HTML.
(function () {
  'use strict';
  const byId = id => document.getElementById(id);
  const code = (location.hash.slice(1) || new URLSearchParams(location.search).get('c') || '').replace(/[^A-Za-z0-9_-]/g, '');
  const text = (value, max) => String(value == null || typeof value === 'object' ? '' : value)
    .replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, '')
    .replace(/\b(?:https?:\/\/|www\.)\S*/gi, '').trim().slice(0, max);
  function decode() {
    if (!code.endsWith('E') || code.length > 60000) return null;
    const body = code.slice(0, -1).replace(/-/g, '+').replace(/_/g, '/');
    const raw = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body + '==='.slice((body.length + 3) % 4)), c => c.charCodeAt(0))));
    if (!Array.isArray(raw) || raw[0] !== 2 || !Array.isArray(raw[3])) return null;
    const days = raw[3].slice(0, 7).map(day => ({name: text(day && day[0], 40) || 'Treino', items: (Array.isArray(day && day[2]) ? day[2] : []).slice(0, 40).filter(Array.isArray)}))
      .filter(day => day.items.length);
    return days.length ? {title: text(raw[1], 60) || 'Ficha de treino', coach: text(raw[2], 40), days: days} : null;
  }
  function add(parent, tag, value) {
    const el = document.createElement(tag);
    el.textContent = value;
    parent.appendChild(el);
    return el;
  }
  let workout = null;
  try { workout = decode(); } catch (e) { workout = null; }
  if (!workout) {
    byId('titulo').textContent = 'Este link veio incompleto';
    byId('resumo').textContent = 'Peça para enviarem a ficha de novo e toque no link inteiro.';
    return;
  }
  const names = window.FICHOU_EXERCICIOS || {};
  const total = workout.days.reduce((sum, day) => sum + day.items.length, 0);
  document.title = workout.title + ' · Fichou!';
  byId('titulo').textContent = workout.title;
  if (workout.coach) byId('de').textContent = 'Enviada por ' + workout.coach;
  byId('resumo').textContent = (workout.days.length > 1 ? workout.days.length + ' fichas, ' : '') + total + (total === 1 ? ' exercício' : ' exercícios');
  workout.days.forEach(day => {
    const box = document.createElement('section');
    box.className = 'dia';
    add(box, 'h2', day.name);
    const list = document.createElement('ol');
    day.items.forEach(item => {
      const own = Array.isArray(item[0]) ? text(item[0][0], 80) : '';
      const li = add(list, 'li', own || (Object.prototype.hasOwnProperty.call(names, item[0]) ? names[item[0]] : 'Exercício'));
      add(li, 'span', (parseInt(item[1], 10) || 3) + ' × ' + (text(item[2], 30) || '—') + ' · descanso ' + (text(item[3], 20) || '2 min') + (text(item[4], 60) ? ' · ' + text(item[4], 60) : ''));
      if (text(item[5], 160)) add(li, 'span', text(item[5], 160));
      if (item[6] === 1) add(li, 'em', 'Junto com o próximo, sem descanso');
    });
    box.appendChild(list);
    byId('fichas').appendChild(box);
  });
  byId('acoes').hidden = false;
  byId('rodape').hidden = false;
  const store = 'https://play.google.com/store/apps/details?id=com.treinoatlas.app';
  if (/Android/i.test(navigator.userAgent)) {
    // Goes from the browser straight to the app; "?c=" is read by the app and never requested from the site.
    byId('abrir').href = 'intent://appfichou.com/t/?c=' + code + '#Intent;scheme=https;package=com.treinoatlas.app;S.browser_fallback_url=' + encodeURIComponent(store) + ';end';
  } else {
    byId('abrir').hidden = true;
    byId('ajuda').textContent = /iPhone|iPad/i.test(navigator.userAgent)
      ? 'O Fichou! para iPhone ainda não chegou. Por enquanto, use a lista abaixo para treinar.'
      : 'Para usar a ficha no app, abra este link no celular Android em que o Fichou! está instalado.';
  }
}());
