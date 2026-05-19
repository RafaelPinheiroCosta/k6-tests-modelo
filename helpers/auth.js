import http from 'k6/http';
import { check, fail } from 'k6';
import { BASE_URL, ADMIN_EMAIL, ADMIN_SENHA } from '../config/environments.js';

export function login(email = ADMIN_EMAIL, senha = ADMIN_SENHA) {
  const payload = JSON.stringify({ email, senha });

  const response = http.post(`${BASE_URL}/auth/login`, payload, {
    headers: {
      'Content-Type': 'application/json',
    },
    tags: {
      endpoint: 'auth-login',
      tipo: 'autenticacao',
    },
  });

  const ok = check(response, {
    'login: status 200': (r) => r.status === 200,
    'login: retornou accessToken': (r) => !!r.json('accessToken'),
    'login: retornou refreshToken': (r) => !!r.json('refreshToken'),
  });

  if (!ok) {
    console.log(`LOGIN STATUS: ${response.status}`);
    console.log(`LOGIN BODY: ${response.body}`);
    fail('Falha no login. Verifique BASE_URL, ADMIN_EMAIL, ADMIN_SENHA e o endpoint /auth/login.');
  }

  return {
    accessToken: response.json('accessToken'),
    refreshToken: response.json('refreshToken'),
  };
}

export function authHeaders(token) {
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
}

export function authJsonHeaders(token) {
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  };
}
