import { DEFAULT_PASSWORD, DEFAULT_TIPO_USUARIO, DEFAULT_CURSO_ID } from '../config/environments.js';

export function gerarEmailUnico(prefixo = 'aluno') {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000000);
  return `${prefixo}.${timestamp}.${random}@teste.com`;
}

export function gerarCadastroPublico() {
  const email = gerarEmailUnico('cadastro.k6');

  const form = {
    nome: `Professor K6 ${Date.now()}`,
    email,
    senha: DEFAULT_PASSWORD,
    tipoUsuario: DEFAULT_TIPO_USUARIO,
  };

  if (DEFAULT_CURSO_ID) {
    form.cursoId = DEFAULT_CURSO_ID;
  }

  return form;
}

export function gerarUsuarioAdminCompleto() {
  const email = gerarEmailUnico('admin.criado.k6');
  const random = Math.floor(Math.random() * 1000000000);

  return {
    nome: `Usuário Criado via K6 ${random}`,
    email,
    cpf: `${String(random).padStart(9, '0').slice(0, 3)}.${String(random).padStart(9, '0').slice(3, 6)}.${String(random).padStart(9, '0').slice(6, 9)}-00`,
    senha: DEFAULT_PASSWORD,
    role: 'ALUNO',
    tipoUsuario: 'ALUNO',
    statusCadastro: 'APROVADO',
    cursoId: DEFAULT_CURSO_ID || null,
    turmaId: null,
    matricula: `K6${random}`,
  };
}
