/**
 * TESTE DE SPIKE
 * 
 * Objetivo:
 * Simular um pico repentino de acessos.
 * 
 * O que este teste verifica:
 * - Reação da aplicação a explosões de tráfego
 * - Recuperação após pico
 * - Escalabilidade
 * - Estabilidade em acessos repentinos
 * 
 * Exemplo real:
 * - Promoção
 * - Evento ao vivo
 * - Liberação de matrícula
 * - Grande quantidade de logins simultâneos
 */
import http from 'k6/http';
import { BASE_URL } from '../config/environments.js';
import { login, authHeaders } from '../helpers/auth.js';
import { checkJsonResponse } from '../helpers/checks.js';

export const options = {
  stages: [
    { duration: '10s', target: 5 },
    { duration: '10s', target: 50 },
    { duration: '20s', target: 50 },
    { duration: '10s', target: 5 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.10'],
    http_req_duration: ['p(95)<5000'],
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
      tipo: 'spike',
    },
  });

  checkJsonResponse(response, 200, 'listar usuários');
}
