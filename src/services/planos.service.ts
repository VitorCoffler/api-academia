import { ErroNegocio } from '../erro/erro-negocio';
import * as repositorio from '../repositorios/planos.repositorio';
import {
    Estatisticas, FiltrosPlanos, Pagina, Planos, PlanosNovo, PlanosParcial,
} from '../tipos/plano';

// ---------- Regras auxiliares (não exportadas) ----------

function garantirEncontrado(plano: Planos | undefined): Planos {
    if (!plano) {
        throw new ErroNegocio('nao-encontrado', 'Plano não encontrado');
    }
    return plano;
}

function validarValorMensal(valorMensal: number | undefined): void {
    if (valorMensal !== undefined && valorMensal <= 0) {
        throw new ErroNegocio('regra-violada', 'O valor mensal deve ser maior que zero');
    }
}

function validarDuracao(duracaoMeses: number | undefined): void {
    if (duracaoMeses !== undefined && (duracaoMeses < 1 || duracaoMeses > 24)) {
        throw new ErroNegocio('regra-violada', 'A duração deve ser entre 1 e 24 meses');
    }
}

async function garantirNomeDisponivel(nome: string | undefined, idAtual?: number): Promise<void> {
    if (nome === undefined) {
        return;
    }

    const existente = await repositorio.buscarPorNome(nome);

    if (existente && existente.id !== idAtual) {
        throw new ErroNegocio('conflito', `Já existe um plano com o nome "${nome}"`);
    }
}

// ---------- Operações ----------

export function pesquisar(filtros: FiltrosPlanos): Promise<Pagina<Planos>> {
    return repositorio.pesquisar(filtros);
}

export async function buscar(id: number): Promise<Planos> {
    return garantirEncontrado(await repositorio.buscar(id));
}

export async function criar(dados: PlanosNovo): Promise<Planos> {
    validarValorMensal(dados.valorMensal);
    validarDuracao(dados.duracaoMeses);
    await garantirNomeDisponivel(dados.nome);

    return repositorio.criar({
        ...dados,
        ativo: dados.ativo ?? true,
    });
}

export async function substituir(id: number, dados: PlanosNovo): Promise<Planos> {
    await buscar(id);
    validarValorMensal(dados.valorMensal);
    validarDuracao(dados.duracaoMeses);
    await garantirNomeDisponivel(dados.nome, id);

    return garantirEncontrado(
        await repositorio.substituir(id, {
            ...dados,
            ativo: dados.ativo ?? true,
        })
    );
}

export async function atualizar(id: number, dados: PlanosParcial): Promise<Planos> {
    await buscar(id);
    validarValorMensal(dados.valorMensal);
    validarDuracao(dados.duracaoMeses);
    await garantirNomeDisponivel(dados.nome, id);

    return garantirEncontrado(await repositorio.atualizar(id, dados));
}

export async function remover(id: number): Promise<void> {
    const plano = await buscar(id);

    if (plano.ativo) {
        throw new ErroNegocio(
            'conflito',
            'Plano ativo não pode ser removido. Desative o plano antes.'
        );
    }

    await repositorio.remover(id);
}

export async function estatisticas(): Promise<Estatisticas> {
    const planos = await repositorio.listar();

    return {
        total: planos.length,
        valorEmEstoque: planos.reduce(
            (total, plano) => total + Number(plano.valorMensal) * plano.duracaoMeses,
            0
        ),
    };
}