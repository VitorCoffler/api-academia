import { prisma } from '../config/banco';
import { Plano as ProdutoBanco } from '../generated/prisma/client';
import { FiltrosPlanos, Pagina, Planos, PlanosNovo, PlanosParcial } from '../tipos/plano';

// Mapeia o registro do banco para o tipo da aplicação (Aula 16)
function paraProduto(registro: ProdutoBanco): Planos {

  return {
    id: registro.id,
    nome: registro.nome,
    valorMensal: Number(registro.valorMensal),
    duracaoMeses: registro.duracaoMeses,
    descricao: registro.descricao ?? undefined,
    ativo: registro.ativo,
  };
}

export async function listar(): Promise<Planos[]> {
  const registros = await prisma.plano.findMany({ orderBy: { id: 'asc' } });
  return registros.map(paraProduto);
}

export async function buscar(id: number): Promise<Planos | undefined> {
  const registro = await prisma.plano.findUnique({ where: { id } });
  return registro ? paraProduto(registro) : undefined;
}

export async function criar(dados: PlanosNovo): Promise<Planos> {
  const registro = await prisma.plano.create({
    data: {
      nome: dados.nome,
      valorMensal: dados.valorMensal,
      duracaoMeses: dados.duracaoMeses,
      descricao: dados.descricao,
      ativo: dados.ativo,
    },
  });
  return paraProduto(registro);
}

export async function buscarPorNome(nome: string): Promise<Planos | undefined> {
  const registro = await prisma.plano.findFirst({ where: { nome } });
  return registro ? paraProduto(registro) : undefined;
}

export async function substituir(id: number, dados: PlanosNovo): Promise<Planos | undefined> {
  if (!(await buscar(id))) {
    return undefined;
  }
  const registro = await prisma.plano.update({
    where: { id },
    data: {
      nome: dados.nome,
      valorMensal: dados.valorMensal,
      duracaoMeses: dados.duracaoMeses,
      descricao: dados.descricao ?? null, // PUT: o que não veio é apagado
      ativo: dados.ativo,
    },
  });
  return paraProduto(registro);
}

export async function atualizar(id: number, dados: PlanosParcial): Promise<Planos | undefined> {
  if (!(await buscar(id))) {
    return undefined;
  }
  const registro = await prisma.plano.update({
    where: { id },
    data: {
      nome: dados.nome,
      valorMensal: dados.valorMensal,
      duracaoMeses: dados.duracaoMeses,
      descricao: dados.descricao, // PATCH: undefined não altera a coluna
      ativo: dados.ativo,
    },
  });
  return paraProduto(registro);
}
export async function remover(id: number): Promise<boolean> {
  const resultado = await prisma.plano.deleteMany({ where: { id } });
  return resultado.count > 0;
}

export async function pesquisar(filtros: FiltrosPlanos): Promise<Pagina<Planos>> {
  const where = {
    nome: filtros.busca ? { contains: filtros.busca } : undefined,
    // valorMensal: { gte: filtros.valorMin, lte: filtros.valorMax },
  };
  const [registros, total] = await Promise.all([
    prisma.plano.findMany({
      where,
      orderBy: filtros.ordem ? { [filtros.ordem]: filtros.direcao } : { id: 'asc' },
      skip: (filtros.pagina - 1) * filtros.limite,
      take: filtros.limite,
    }),
    prisma.plano.count({ where }),
  ]);
  return {
    dados: registros.map(paraProduto),
    total,
    pagina: filtros.pagina,
    limite: filtros.limite,
  };
}