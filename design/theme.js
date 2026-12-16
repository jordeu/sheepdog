(function () {
  'use strict';

  const key = 'sheepdog-theme';
  const root = document.documentElement;
  let preference = 'system';
  let darkQuery;
  let lightQuery;
  let select;

  function normalize(value) {
    return value === 'light' || value === 'dark' ? value : 'system';
  }

  try {
    preference = normalize(window.localStorage.getItem(key));
  } catch (_) {
    // Theme switching still works when storage is unavailable.
  }

  try {
    darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
    lightQuery = window.matchMedia('(prefers-color-scheme: light)');
  } catch (_) {
    // Unsupported or inaccessible preferences fall back to dark.
  }

  function apply() {
    const systemTheme = darkQuery && darkQuery.matches ? 'dark'
      : lightQuery && lightQuery.matches ? 'light' : 'dark';
    root.dataset.theme = preference === 'system' ? systemTheme : preference;
    if (select) select.value = preference;
  }

  // Run in the head, before styles paint, to avoid a flash of the wrong theme.
  apply();

  for (const query of [darkQuery, lightQuery]) {
    if (query && typeof query.addEventListener === 'function') {
      query.addEventListener('change', apply);
    } else if (query && typeof query.addListener === 'function') {
      query.addListener(apply);
    }
  }

  window.addEventListener('storage', function (event) {
    if (event.key === key || event.key === null) {
      preference = normalize(event.newValue);
      apply();
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    select = document.getElementById('theme-select');
    if (!select) return;
    select.closest('.theme-control').hidden = false;
    apply();
    select.addEventListener('change', function () {
      preference = normalize(select.value);
      try {
        if (preference === 'system') window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, preference);
      } catch (_) {
        // Retain this session's choice even if it cannot be persisted.
      }
      apply();
    });
  });
})();
