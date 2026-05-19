/**
 * TESTE DE CADASTRO
 * 
 * Objetivo:
 * Validar o endpoint de cadastro de usuários.
 * 
 * O que este teste verifica:
 * - Criação de usuários
 * - Requisição multipart/form-data
 * - Validação do endpoint POST
 * - Tempo de resposta do cadastro
 * 
 * Observação:
 * Este teste utiliza dados dinâmicos para evitar
 * conflitos de e-mail e CPF duplicados.
 */
import http from 'k6/http';
import { BASE_URL } from '../config/environments.js';
import { gerarCadastroPublico } from '../helpers/payloads.js';
import { checkJsonResponse } from '../helpers/checks.js';

export const options = {
  vus: 2,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<2000'],
  },
};

export default function () {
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

  const response = http.post(`${BASE_URL}/usuarios/cadastro`, multipartPayload, {
    tags: {
      endpoint: 'cadastro-publico',
      tipo: 'post-multipart',
    },
  });

  checkJsonResponse(response, 201, 'cadastro público');
}