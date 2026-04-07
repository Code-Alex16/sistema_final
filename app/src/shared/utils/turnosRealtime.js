export const normalizeArea = (area) => {
  if (!area) return 'TRIAGE';
  return String(area).toUpperCase();
};

export const getTurnoKey = (turno = {}) => {
  return (
    turno.id_turno ||
    turno.id_llamado ||
    turno.id ||
    turno.id_turno_diario ||
    turno.id_evento ||
    null
  );
};

export const getTurnoCodigo = (turno = {}) => {
  return turno.turno_codigo || turno.codigo || turno.numero || '---';
};

export const getTurnoReactKey = (turno = {}, index = 0) => {
  const primaryKey = getTurnoKey(turno);
  if (primaryKey) return String(primaryKey);

  const codigo = getTurnoCodigo(turno);
  const modulo = turno?.modulo_nombre || turno?.modulo || turno?.area_codigo || 'sin-modulo';
  const estado = turno?.estado || turno?.payload?.estado || 'sin-estado';
  const createdAt = turno?.created_at || turno?.fecha || turno?.hora || index;

  return `${codigo}-${modulo}-${estado}-${createdAt}-${index}`;
};

export const dedupeTurnos = (turnos = []) => {
  const seen = new Set();

  return turnos.filter((turno) => {
    const key = getTurnoKey(turno) || getTurnoCodigo(turno);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export const filterBoardTurnos = (turnos = []) => {
  const safeTurnos = Array.isArray(turnos) ? turnos : [];

  return dedupeTurnos(
    safeTurnos.filter((turno) => {
      const estado = turno?.estado || 'en_espera';
      return estado !== 'atendido' && estado !== 'cancelado';
    })
  );
};

export const extractBoardFromResponse = (response) => {
  return response?.data || response?.board || response || [];
};

export const mergeTurnoWithBoard = (payload = {}, board = []) => {
  const codigoPayload = getTurnoCodigo(payload);
  const idPayload = payload?.id_llamado || payload?.id || payload?.id_turno || payload?.id_turno_diario;

  const match = board.find((turno) => {
    const codigoTurno = getTurnoCodigo(turno);
    const idTurno = turno?.id_llamado || turno?.id || turno?.id_turno || turno?.id_turno_diario;

    return (codigoPayload !== '---' && codigoTurno === codigoPayload) || (idPayload && idTurno === idPayload);
  });

  return {
    ...(match || {}),
    ...payload,
    turno_codigo: payload?.turno_codigo || payload?.codigo || match?.turno_codigo || match?.codigo,
  };
};
