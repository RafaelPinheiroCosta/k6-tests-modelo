/**
 * TESTE DE STRESS
 * 
 * Objetivo:
 * Forçar a aplicação além da carga normal
 * para identificar limites e gargalos.
 * 
 * O que este teste verifica:
 * - Comportamento sob alta carga
 * - Lentidão extrema
 * - Erros HTTP
 * - Ponto de degradação do sistema
 * 
 * Quando usar:
 * - Descobrir limite da infraestrutura
 * - Identificar gargalos
 * - Validar resiliência da API
 */
import http from 'k6/http';
import { BASE_URL } from '../config/environments.js';
import { login, authHeaders } from '../helpers/auth.js';
import { checkJsonResponse } from '../helpers/checks.js';

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '30s', target: 20 },
    { duration: '30s', target: 40 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<3000'],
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
      tipo: 'stress',
    },
  });

  checkJsonResponse(response, 200, 'listar usuários');
}
