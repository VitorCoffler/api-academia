
import { type Request, type Response } from "express";
import * as servico from '../services/planos.service';
import { PlanosParcial, FiltrosPlanos } from "../tipos/plano";
import { HttpStatus } from "../tipos/http";
import {
  ehPlanoNovo,
  ehPlanoParcial,
  lerId,
  ehCampoOrdenacao,
  lerInteiro,
  lerNumero,
  lerTexto,
  ehBoolean,
} from "../validacao/plano.validacao";
import { ErroHttp } from "../middlewares/erros/erro-http";

type RequisicaoComId = Request<{ id: string }>;

// ---------- Leitura de HTTP ----------

export function obterId(req: RequisicaoComId): number {
    const id = lerId(req.params.id);

    if (id === undefined) {
        throw new ErroHttp(HttpStatus.badRequest, 'id inválido');
    }

    return id;
}

export function obterFiltros(query: Request["query"]): FiltrosPlanos {
    const pagina = lerInteiro(query.pagina, 1);
    const limite = lerInteiro(query.limite, 10);
    const precoMin = lerNumero(query.precoMin);
    const precoMax = lerNumero(query.precoMax);
    const ordem = lerTexto(query.ordem);
    const direcao = lerTexto(query.direcao) ?? "asc";
    const ativo = ehBoolean(query.ativo);

    if (pagina === undefined || limite === undefined || limite > 100) {
        throw new ErroHttp(
            HttpStatus.badRequest,
            'pagina e limite devem ser inteiros positivos (limite máximo: 100)'
        );
    }

    if (Number.isNaN(precoMin) || Number.isNaN(precoMax)) {
        throw new ErroHttp(
            HttpStatus.badRequest,
            'precoMin e precoMax devem ser números'
        );
    }

    if (ordem !== undefined && !ehCampoOrdenacao(ordem)) {
        throw new ErroHttp(
            HttpStatus.badRequest,
            'ordem inválida'
        );
    }

    if (direcao !== "asc" && direcao !== "desc") {
        throw new ErroHttp(
            HttpStatus.badRequest,
            'direcao deve ser asc ou desc'
        );
    }

    if (query.ativo !== undefined && typeof ativo !== "boolean") {
        throw new ErroHttp(
            HttpStatus.badRequest,
            'ativo deve ser boolean'
        );
    }

    return {
        busca: lerTexto(query.busca),
        precoMin,
        precoMax,
        ordem,
        ativo,
        direcao,
        pagina,
        limite,
    };
}

// ---------- Handlers ----------

export async function listarPlanos(req: Request, res: Response): Promise<void> {
    const resultado = await servico.pesquisar(obterFiltros(req.query));

    res.status(HttpStatus.ok).json(resultado);
}

export async function buscarPlano(req: RequisicaoComId, res: Response): Promise<void> {
    const plano = await servico.buscar(obterId(req));

    res.status(HttpStatus.ok).json(plano);
}

export async function criarPlano(req: Request, res: Response): Promise<void> {
    const corpo: unknown = req.body;

    if (!ehPlanoNovo(corpo)) {
        throw new ErroHttp(
            HttpStatus.invalidEntity,
            'Campos obrigatórios: nome, valorMensal e duracaoMeses'
        );
    }

    const novo = await servico.criar(corpo);

    res.status(HttpStatus.created)
        .location(`/planos/${novo.id}`)
        .json(novo);
}

export async function substituirPlano(req: RequisicaoComId, res: Response): Promise<void> {
    const id = obterId(req);
    const corpo: unknown = req.body;

    if (!ehPlanoNovo(corpo)) {
        throw new ErroHttp(
            HttpStatus.invalidEntity,
            'Campos obrigatórios: nome, valorMensal e duracaoMeses'
        );
    }

    res.status(HttpStatus.ok).json(await servico.substituir(id, corpo));
}

export async function atualizarPlano(req: RequisicaoComId, res: Response): Promise<void> {
    const id = obterId(req);
    const corpo: unknown = req.body;

    if (!ehPlanoParcial(corpo)) {
        throw new ErroHttp(
            HttpStatus.invalidEntity,
            'Campos com tipo inválido'
        );
    }

    res.status(HttpStatus.ok).json(
        await servico.atualizar(id, corpo as PlanosParcial)
    );
}

export async function remover(req: RequisicaoComId, res: Response): Promise<void> {
    await servico.remover(obterId(req));

    res.status(HttpStatus.noContent).end();
}

export async function estatisticaPlanos(req: Request, res: Response): Promise<void> {
    res.status(HttpStatus.ok).json(await servico.estatisticas());
}
