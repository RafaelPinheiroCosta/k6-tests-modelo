import http from 'k6/http';
import { BASE_URL } from '../config/environments.js';
import { login, authHeaders } from '../helpers/auth.js';
import { checkJsonResponse } from '../helpers/checks.js';

export const options = {
  stages: [
    { duration: '20s', target: 5 },
    { duration: '40s', target: 5 },
    { duration: '20s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1000'],
    'http_req_duration{endpoint:listar-usuarios}': ['p(95)<1000'],
  },
};

export function setup() {
  return login();
}

export default function (tokens) {
  const response = http.get(`${BASE_URL}/usuarios`, {
    ...authHeaders(tokens.accessToken),
    tags: {
      endpoint: 'listar-usuarios',
      tipo: 'consulta-autenticada',
    },
  });

  checkJsonResponse(response, 200, 'listar usuários');
}
