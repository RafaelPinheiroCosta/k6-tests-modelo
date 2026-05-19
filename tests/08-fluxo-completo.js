/**
 * TESTE END-TO-END (FLUXO COMPLETO)
 * 
 * Objetivo:
 * Simular um fluxo real completo de uso da API.
 * 
 * Fluxo executado:
 * - Login
 * - Autenticação JWT
 * - Consulta de usuário autenticado
 * - Listagem de usuários
 * - Cadastro de novo usuário
 * 
 * O que este teste verifica:
 * - Integração entre endpoints
 * - Funcionamento do fluxo completo
 * - Tempo total da operação
 * - Estabilidade geral da API
 */

import http from 'k6/http';
import { sleep } from 'k6';
import { BASE_URL } from '../config/environments.js';
import { login, authHeaders } from '../helpers/auth.js';
import { gerarCadastroPublico } from '../helpers/payloads.js';
import { checkJsonResponse } from '../helpers/checks.js';

export const options = {
  vus: 3,
  duration: '1m',
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<3000'],
    'http_req_duration{endpoint:auth-me}': ['p(95)<1500'],
    'http_req_duration{endpoint:listar-usuarios}': ['p(95)<1500'],
    'http_req_duration{endpoint:cadastro-publico}': ['p(95)<3000'],
  },
};

export function setup() {
  return login();
}

export default function (tokens) {
  const meResponse = http.get(`${BASE_URL}/auth/me`, {
    ...authHeaders(tokens.accessToken),
    tags: {
      endpoint: 'auth-me',
      tipo: 'fluxo-completo',
    },
  });

  checkJsonResponse(meResponse, 200, 'auth/me');

  const usuariosResponse = http.get(`${BASE_URL}/usuarios`, {
    ...authHeaders(tokens.accessToken),
    tags: {
      endpoint: 'listar-usuarios',
      tipo: 'fluxo-completo',
    },
  });

  checkJsonResponse(usuariosResponse, 200, 'listar usuários');

  const form = gerarCadastroPublico();

const multipartPayload = {
  nome: http.file(String(form.nome), 'nome.txt', 'text/plain'),
  email: http.file(String(form.email), 'email.txt', 'text/plain'),
  senha: http.file(String(form.senha), 'senha.txt', 'text/plain'),
  tipoUsuario: http.file(String(form.tipoUsuario), 'tipoUsuario.txt', 'text/plain'),
};

if (form.cursoId) {
  multipartPayload.cursoId = http.file(String(form.cursoId), 'cursoId.txt', 'text/plain');
}

const cadastroResponse = http.post(`${BASE_URL}/usuarios/cadastro`, multipartPayload, {
  tags: {
    endpoint: 'cadastro-publico',
    tipo: 'fluxo-completo',
  },
});

  checkJsonResponse(cadastroResponse, 201, 'cadastro público');

  sleep(1);
}
