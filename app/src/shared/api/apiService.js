/**
 * Servicios de API para el sistema de turnos
 * Proporciona métodos para autenticación, pantallas, streaming, sincronización, llamadas y turnos
 * @module shared/api/apiService
 */

import config from '../../config/config.json';
import { httpGet, httpPost, httpPatch, setAuthToken, setUserFoto, getAuthToken, clearAuth } from './httpClient';

/**
 * Reemplaza los parámetros en la URL
 * @param {string} endpoint - Endpoint con placeholders {param}
 * @param {object} params - Objeto con los valores a reemplazar
 * @returns {string}
 */
const buildUrl = (endpoint, params = {}) => {
  let url = endpoint;
  Object.keys(params).forEach((key) => {
    url = url.replace(`{${key}}`, params[key]);
  });
  return url;
};

/**
 * API de autenticación
 * @namespace authApi
 */
export const authApi = {
  /**
   * Inicia sesión con credenciales de personales
   * @param {string} cedula - Número de cédula del usuario
   * @param {string} password - Contraseña del usuario
   * @returns {Promise<{message: string, token: string, foto: string}>}
   */
  login: async (cedula, password) => {
    const response = await httpPost(
      config.endpoints.auth.login,
      { cedula, password },
      false
    );

    if (response?.token) {
      setAuthToken(response.token);
      if (response?.foto) {
        setUserFoto(response.foto);
      }
    }

    return response;
  },

  /**
   * Cierra la sesión del usuario
   */
  logout: () => {
    clearAuth();
  },

  /**
   * Obtiene el token de autenticación actual
   * @returns {string|null}
   */
  getToken: getAuthToken,
};

/**
 * API de pantallas
 * @namespace screensApi
 */
export const screensApi = {
  /**
   * Lista todas las pantallas
   * @returns {Promise<any>}
   */
  list: async () => {
    return await httpGet(config.endpoints.screens.list, true);
  },

  /**
   * Obtiene una pantalla por su código
   * @param {string} codigo - Código de la pantalla
   * @returns {Promise<any>}
   */
  byCode: async (codigo) => {
    return await httpGet(buildUrl(config.endpoints.screens.byCode, { codigo }), true);
  },

  /**
   * Envía un heartbeat para mantener la pantalla activa
   * @param {string} codigo - Código de la pantalla
   * @returns {Promise<any>}
   */
  heartbeat: async (codigo) => {
    return await httpPost(buildUrl(config.endpoints.screens.heartbeat, { codigo }), {});
  },
};

/**
 * API de streaming
 * @namespace streamApi
 */
export const streamApi = {
  /**
   * Obtiene la configuración de streaming de una pantalla
   * @param {string} codigo - Código de la pantalla
   * @returns {Promise<any>}
   */
  config: async (codigo) => {
    return await httpGet(`${config.endpoints.stream.config}?codigo=${codigo}`, false);
  },

  /**
   * Obtiene la playlist de una pantalla o canal
   * @param {object} options - Opciones de la playlist
   * @param {string} [options.codigo] - Código de la pantalla
   * @param {string} [options.canal] - Nombre del canal
   * @returns {Promise<any>}
   */
  playlist: async ({ codigo, canal } = {}) => {
    const params = codigo ? `codigo=${codigo}` : '';
    const canalParams = canal ? `canal=${canal}` : '';
    const query = [params, canalParams].filter(Boolean).join('&');
    const url = `${config.endpoints.stream.playlist}${query ? `?${query}` : ''}`;
    return await httpGet(url, false);
  },
};

/**
 * API de sincronización
 * @namespace syncApi
 */
export const syncApi = {
  /**
   * Obtiene el estado actual de sincronización
   * @returns {Promise<any>}
   */
  status: async () => {
    return await httpGet(config.endpoints.sync.status, true);
  },

  /**
   * Activa la sincronización por video
   * @param {number} idVideo - ID del video a reproducir
   * @param {number} [volumen=50] - Volumen de reproducción (0-100)
   * @returns {Promise<any>}
   */
  video: async (idVideo, volumen = 50) => {
    return await httpPost(config.endpoints.sync.video, { id_video: idVideo, volumen }, true);
  },

  /**
   * Activa la sincronización por playlist
   * @param {number} [volumen=50] - Volumen de reproducción (0-100)
   * @param {Array<{id_video: number, orden: number}>} items - Lista de videos
   * @returns {Promise<any>}
   */
  playlist: async (volumen = 50, items = []) => {
    return await httpPost(config.endpoints.sync.playlist, { volumen, items }, true);
  },

  /**
   * Desactiva la sincronización
   * @returns {Promise<any>}
   */
  off: async () => {
    return await httpPost(config.endpoints.sync.off, {}, true);
  },
};

/**
 * API de llamadas de pacientes
 * @namespace callsApi
 */
export const callsApi = {
  /**
   * Crea un nuevo llamado de paciente
   * @param {object} data - Datos del llamado
   * @returns {Promise<any>}
   */
  create: async (data) => {
    return await httpPost(config.endpoints.calls.create, data, true);
  },

  /**
   * Obtiene los llamados de un área
   * @param {string} areaCodigo - Código del área
   * @returns {Promise<any>}
   */
  byArea: async (areaCodigo) => {
    return await httpGet(buildUrl(config.endpoints.calls.byArea, { area_codigo: areaCodigo }), true);
  },
};

/**
 * API de turnos
 * @namespace turnsApi
 */
export const turnsApi = {
  callPublicTurno: async (turno, data = {}) => {
    const idLlamado = turno?.id_llamado || turno?.id;
    const codigo = turno?.turno_codigo || turno?.codigo;
    const idTurnoDiario = turno?.id_turno_diario;

    if (idLlamado) {
      return await turnsApi.call(idLlamado, data);
    }

    if (codigo) {
      return await turnsApi.callByCode(codigo, data);
    }

    if (idTurnoDiario) {
      return await turnsApi.callById(idTurnoDiario, data);
    }

    throw new Error('No se pudo determinar el identificador publico del turno');
  },

  call: async (idLlamado, data = {}) => {
    return await httpPost(buildUrl(config.endpoints.turns.call, { id: idLlamado }), data, false);
  },

  /**
   * Crea un turno diario de emergencia
   * @param {object} data - Datos del turno
   * @returns {Promise<any>}
   */
  createEmergency: async (data) => {
    return await httpPost(config.endpoints.turns.emergency, data);
    //return await httpPost('http://172.20.30.71:8080/turnero_git/api/backend_api/public/index.php/api/v1/turns/daily/emergency', data);
  },

  /**
   * Llama un turno por su ID
   * @param {number} idTurno - ID del turno
   * @param {object} [data={}] - Datos adicionales del llamado
   * @returns {Promise<any>}
   */
  callById: async (idTurno, data = {}) => {
    return await httpPost(buildUrl(config.endpoints.turns.callById, { id: idTurno }), data, false);
  },

  /**
   * Llama un turno por su código
   * @param {string} codigo - Código del turno (ej: ET-001)
   * @param {object} [data={}] - Datos adicionales del llamado
   * @returns {Promise<any>}
   */
  callByCode: async (codigo, data = {}) => {
    return await httpPost(buildUrl(config.endpoints.turns.callByCode, { codigo }), data, false);
  },

  /**
   * Obtiene el tablero de turnos de un área
   * @param {string} area - Código del área
   * @returns {Promise<any>}
   */
  board: async (area) => {
    return await httpGet(buildUrl(config.endpoints.turns.board, { area }));
  },

  /**
   * Obtiene el stream de turnos de un área (SSE)
   * @param {string} area - Código del área
   * @param {boolean} [fromNow=true] - Si obtener solo turnos actuales
   * @returns {Promise<any>}
   */
  stream: async (area, fromNow = true) => {
    return await httpGet(`${buildUrl(config.endpoints.turns.stream, { area })}?from_now=${fromNow ? 1 : 0}`);
  },

  /**
   * Cambia el estado de un turno
   * @param {number} idTurno - ID del turno
   * @param {string} estado - Nuevo estado (en_espera, llamado, atendido, cancelado, ausente)
   * @returns {Promise<any>}
   */
  updateStatus: async (idTurno, estado) => {
    return await httpPatch(buildUrl(config.endpoints.turns.updateStatus, { id: idTurno }), { estado });
  },
};
