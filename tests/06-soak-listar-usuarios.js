/**
 * TESTE SOAK (LONGA DURAÇÃO)
 * 
 * Objetivo:
 * Manter carga constante por muito tempo
 * para detectar problemas acumulativos.
 * 
 * O que este teste verifica:
 * - Vazamento de memória
 * - Consumo crescente de recursos
 * - Estabilidade prolongada
 * - Queda gradual de desempenho
 * 
 * Quando usar:
 * - Validar estabilidade de produção
 * - Detectar memory leaks
 * - Testar aplicações críticas
 */
import http from 'k6/http';
import { sleep } from 'k6';
import { BASE_URL } from '../config/environments.js';
import { login, authHeaders } from '../helpers/auth.js';
import { checkJsonResponse } from '../helpers/checks.js';

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '5m', target: 10 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1500'],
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
      tipo: 'soak',
    },
  });

  checkJsonResponse(response, 200, 'listar usuários');

  sleep(1);
}
