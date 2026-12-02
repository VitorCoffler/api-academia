import {
  Planos,
  PlanosNovo,
  PlanosParcial,
  FiltrosPlanos,
  Pagina,
} from "../tipos/plano";
import { ehPlanoNovo } from "../validacao/produto.validacao";

const planos: Planos[] = [
  { id: 1, nome: "Plano Básico", valorMensal: 100, duracaoMeses: 1, descricao: "Acesso à musculação em horário comercial.", ativo: true },
  { id: 2, nome: "Plano Premium", valorMensal: 280, duracaoMeses: 3, descricao: "Musculação e acesso livre aos equipamentos.", ativo: true },
  { id: 3, nome: "Plano Black", valorMensal: 200, duracaoMeses: 1, descricao: "Acesso à musculação, piscina e sauna.", ativo: true },
  { id: 4, nome: "Plano Estudante", valorMensal: 80, duracaoMeses: 1, descricao: "Acesso à musculação em horário comercial.", ativo: true },
  { id: 5, nome: "Plano Família", valorMensal: 450, duracaoMeses: 1, descricao: "Acesso à musculação e aulas em grupo para toda a família. Maximo 5 pessoas.", ativo: true },
  { id: 6, nome: "Plano Cardio", valorMensal: 79, duracaoMeses: 1, descricao: "Acesso aos equipamentos cardiovasculares.", ativo: false },
];

let proximoId = 7;

export function listar(): Planos[] {
  return planos;
}

export function adicionar(plano: Planos): Planos {
  planos.push(plano);
  return plano;
}

export function buscarId(id: number): Planos | undefined {
  return planos.find((p) => p.id === id);
}

export function criar(dados: PlanosNovo): Planos {
  const novo: Planos = { id: proximoId, ...dados };
  planos.push(novo);
  return novo;
}

export function remover(id: number): boolean {
  const indice = planos.findIndex((p) => p.id === id);

  if (indice == -1) {
    return false;
  }

  planos.splice(indice, 1);
  return true;
}

export function atualizar(
  id: number,
  dados: PlanosParcial,
): Planos | undefined {
  const plano = buscarId(id);

  if (plano === undefined) {
    return undefined;
  }

  const produtoAtualizado: Planos = { ...plano, ...dados, id };
  planos[plano.id] = produtoAtualizado;
  return produtoAtualizado;
}

export function substituir(
  id: number,
  dados: PlanosNovo,
): Planos | undefined {
  const plano = buscarId(id);

  if (!plano) {
    return undefined;
  }

  planos[plano.id] = { id: plano.id, ...dados };
  return planos[plano.id];
}

export function pesquisar(filtros: FiltrosPlanos): Pagina<Planos> {
  const resultado = planos.filter((plano) => {
    if (
      filtros.busca &&
      !plano.nome.toLowerCase().includes(filtros.busca.toLowerCase()) &&
      !plano.descricao?.toLowerCase().includes(filtros.busca.toLowerCase())
    ) {
      return false;
    }


    if (filtros.precoMin !== undefined && plano.valorMensal < filtros.precoMin) {
      console.log("a")
      return false;
    }

    if (filtros.precoMax !== undefined && plano.valorMensal > filtros.precoMax) {
      console.log("b")
      return false;
    }

    if (filtros.ativo == false && plano.ativo == false) {
      return true;
    }

    if (filtros.ativo === true && plano.ativo === false) {
      return false;
    }
    return true;
  });

  if (filtros.ordem) {
    const campo = filtros.ordem;
    const fator = filtros.direcao === "desc" ? -1 : 1;

    resultado.sort((a, b) => {
      if (a[campo] < b[campo]) {
        return -1 * fator;
      }
      if (a[campo] > b[campo]) {
        return 1 * fator;
      }

      return 0;
    });
  }
  const inicio = (filtros.pagina - 1) * filtros.limite;

  return {
    dados: resultado.slice(inicio, inicio + filtros.limite),
    total: resultado.length,
    pagina: filtros.pagina,
    limite: filtros.limite,
  };
}
