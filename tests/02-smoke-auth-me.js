import http from 'k6/http';
import { BASE_URL } from '../config/environments.js';
import { login, authHeaders } from '../helpers/auth.js';
import { checkJsonResponse } from '../helpers/checks.js';

export const options = {
  vus: 1,
  iterations: 1,
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1000'],
  },
};

export function setup() {
  return login();
}

export default function (tokens) {
  const response = http.get(`${BASE_URL}/auth/me`, {
    ...authHeaders(tokens.accessToken),
    tags: {
      endpoint: 'auth-me',
      tipo: 'consulta-autenticada',
    },
  });

  checkJsonResponse(response, 200, 'auth/me');
}
