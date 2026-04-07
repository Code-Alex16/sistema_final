const listenersBySlug = new Map();

export function subscribePantalla(slug, callback) {
  if (!slug || typeof callback !== 'function') {
    return () => {};
  }

  if (!listenersBySlug.has(slug)) {
    listenersBySlug.set(slug, new Set());
  }

  const listeners = listenersBySlug.get(slug);
  listeners.add(callback);

  return () => {
    listeners.delete(callback);

    if (listeners.size === 0) {
      listenersBySlug.delete(slug);
    }
  };
}

export function publishPantallaUpdate(slug, payload) {
  const listeners = listenersBySlug.get(slug);

  if (!listeners || listeners.size === 0) {
    return;
  }

  listeners.forEach((callback) => {
    callback(payload);
  });
}