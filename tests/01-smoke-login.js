/**
 * TESTE SMOKE
 * 
 * Objetivo:
 * Validar rapidamente se o endpoint de login está funcionando.
 * 
 * O que este teste verifica:
 * - Se a API responde corretamente ao login
 * - Se o status HTTP retornado é 200
 * - Se o token JWT é retornado
 * 
 * Quando usar:
 * - Após subir a aplicação
 * - Após deploy
 * - Em pipelines CI/CD
 * - Antes de executar testes maiores
 */
import { login } from '../helpers/auth.js';

export const options = {
  vus: 1,
  iterations: 1,
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<1000'],
  },
};

export default function () {
  login();
}
