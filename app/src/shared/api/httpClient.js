/**
 * Cliente HTTP basado en fetch nativo
 * Maneja automáticamente el token de autenticación en las peticiones
 * @module shared/api/httpClient
 */

import config from '../../config/config.json';

const API_HOST = config.apiHost;
const API_BASE = config.apiBase;

const TOKEN_KEY = 'jwt_token';
const FOTO_KEY = 'user_foto';

export const buildApiUrl = (endpoint) => `${API_HOST}${API_BASE}${endpoint}`;

/**
 * Obtiene el token de autenticación del localStorage
 * @returns {string|null}
 */
export const getAuthToken = () => localStorage.getItem(TOKEN_KEY);

/**
 * Obtiene la foto del usuario del localStorage
 * @returns {string|null}
 */
export const getUserFoto = () => localStorage.getItem(FOTO_KEY);

/**
 * Establece el token de autenticación en el localStorage
 * @param {string|null} token
 */
export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

/**
 * Establece la foto del usuario en el localStorage
 * @param {string|null} foto
 */
export const setUserFoto = (foto) => {
  if (foto) {
    localStorage.setItem(FOTO_KEY, foto);
  } else {
    localStorage.removeItem(FOTO_KEY);
  }
};

/**
 * Limpia los datos de autenticación (token y foto)
 */
export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(FOTO_KEY);
};

/**
 * Construye los headers para la petición
 * @param {boolean} includeAuth - Si debe incluir el token de autorización
 * @returns {Headers}
 */
const buildHeaders = (includeAuth = true) => {
  const headers = new Headers({
    'Content-Type': 'application/json',
  });

  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  return headers;
};

/**
 * Realiza una petición GET
 * @param {string} endpoint - Endpoint de la API
 * @param {boolean} includeAuth - Si debe incluir token de autorización
 * @returns {Promise<any>}
 */
export const httpGet = async (endpoint, includeAuth = false) => {
  const response = await fetch(buildApiUrl(endpoint), {
    method: 'GET',
    headers: buildHeaders(includeAuth),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw { status: response.status, ...error };
  }

  return response.json();
};

/**
 * Realiza una petición POST
 * @param {string} endpoint - Endpoint de la API
 * @param {object} data - Datos a enviar en el body
 * @param {boolean} includeAuth - Si debe incluir token de autorización
 * @returns {Promise<any>}
 */
export const httpPost = async (endpoint, data = {}, includeAuth = false) => {
  const response = await fetch(buildApiUrl(endpoint), {
    method: 'POST',
    headers: buildHeaders(includeAuth),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw { status: response.status, ...error };
  }

  const contentType = response.headers.get("content-type");
  if (response.status === 204 || !contentType || !contentType.includes("application/json")) {
    return { status: response.status, success: true };
  }

  return response.json();
};

/**
 * Realiza una petición PUT
 * @param {string} endpoint - Endpoint de la API
 * @param {object} data - Datos a enviar en el body
 * @param {boolean} includeAuth - Si debe incluir token de autorización
 * @returns {Promise<any>}
 */
export const httpPut = async (endpoint, data = {}, includeAuth = false) => {
  const response = await fetch(buildApiUrl(endpoint), {
    method: 'PUT',
    headers: buildHeaders(includeAuth),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw { status: response.status, ...error };
  }

  return response.json();
};

/**
 * Realiza una petición DELETE
 * @param {string} endpoint - Endpoint de la API
 * @param {boolean} includeAuth - Si debe incluir token de autorización
 * @returns {Promise<any>}
 */
export const httpDelete = async (endpoint, includeAuth = false) => {
  const response = await fetch(buildApiUrl(endpoint), {
    method: 'DELETE',
    headers: buildHeaders(includeAuth),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw { status: response.status, ...error };
  }

  return response.json();
};

/**
 * Realiza una petición PATCH
 * @param {string} endpoint - Endpoint de la API
 * @param {object} data - Datos a enviar en el body
 * @param {boolean} includeAuth - Si debe incluir token de autorización
 * @returns {Promise<any>}
 */
export const httpPatch = async (endpoint, data = {}, includeAuth = true) => {
  const response = await fetch(buildApiUrl(endpoint), {
    method: 'PATCH',
    headers: buildHeaders(includeAuth),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw { status: response.status, ...error };
  }

  return response.json();
};

export default {
  get: httpGet,
  post: httpPost,
  put: httpPut,
  delete: httpDelete,
  patch: httpPatch,
};
