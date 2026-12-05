import express, { type Request, type Response } from "express";
import * as repositorioPlano from "../repositorios/planos.repositorio";
import { tratarErros } from "../middlewares/tratar-erros";
import { exigirJson } from "../middlewares/exigir-json";
import { registrarRequisicao } from "../middlewares/registrar-requisicao";
import {Planos, PlanosParcial, PlanosNovo } from "../tipos/plano";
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

type RequisicaoComId = Request<{id:string}>;

export function obterId(req:RequisicaoComId):number {
    const id = lerId(req.params.id);

    if (id === undefined) {
        throw new ErroHttp(HttpStatus.badRequest, 'id inválido');
    }
    return id;
}

export function listarPlanos(req: Request, res: Response): void {
  const pagina = lerInteiro(req.query.pagina, 1);
  const limite = lerInteiro(req.query.limite, 10);
  const precoMin = lerNumero(req.query.precoMin);
  const precoMax = lerNumero(req.query.precoMax);
  const ordem = lerTexto(req.query.ordem);
  const direcao = lerTexto(req.query.direcao) ?? "asc";
  const ativo = ehBoolean(req.query.ativo);

  if (pagina === undefined || limite === undefined || limite > 100) {
    throw new ErroHttp(HttpStatus.badRequest,'pagina e limite devem ser inteiros positivos (limite máximo: 100)' );
  }

  if (Number.isNaN(precoMin) || Number.isNaN(precoMax)) {
    throw new ErroHttp(HttpStatus.badRequest, 'precoMin e precoMax devem ser números');
  }

  if (ordem !== undefined && !ehCampoOrdenacao(ordem)) {
    throw new ErroHttp(HttpStatus.badRequest, 'ordem deve ser nome, preco ou estoque');
  }

  if (direcao !== "asc" && direcao !== "desc") {
    throw new ErroHttp(HttpStatus.badRequest, 'direcao deve ser asc ou desc');
  }

  if (req.query.ativo !== undefined && typeof ativo !== "boolean") {
    throw new ErroHttp(HttpStatus.badRequest, 'ativo deve ser boolean')
  }

  const resultado = repositorioPlano.pesquisar({
    busca: lerTexto(req.query.busca),
    precoMin,
    precoMax,
    ordem,
    ativo,
    direcao,
    pagina,
    limite,
  });

  res.status(HttpStatus.ok).json(resultado);
}


export function estatisticaPlanos(req: Request, res: Response): void {
  const valorEmEstoque = repositorioPlano
    .listar()
    .reduce((total, plano) => total + plano.valorMensal * plano.duracaoMeses, 0);
  res
    .status(HttpStatus.ok)
    .json({ Total: repositorioPlano.listar().length, valorEmEstoque });
}

/*function listarPlanos(req: Request, res: Response): void {
  res.status(httpStatus.ok).json(repositorioPlano.listar());
}
*/


export function buscarPlano(req: Request<{ id: string }>, res: Response): void {
  const id = lerId(req.params.id);

  if (id === undefined) {
    throw new ErroHttp(HttpStatus.badRequest, "Id inválido");
  }

  const plano = repositorioPlano.buscarId(id);

  if (!plano) {
    throw new ErroHttp(HttpStatus.notFound, "Plano não encontrado");
  }

  res.status(HttpStatus.ok).json(plano);
}

export function criarPlano(req: Request, res: Response): void {
  const corpo: unknown = req.body;

  if (!ehPlanoNovo(corpo)) {
    res.status(HttpStatus.badRequest).json({ erro: "Corpo inválido" });
  }

  const novo: Planos = repositorioPlano.criar({
    ...(corpo as PlanosNovo),
    duracaoMeses: 0,
  });

  res.status(HttpStatus.created).location(`/produtos/${novo.id}`).json(novo);
}

export function substituirPlano(req: Request<{ id: string }>, res: Response) {
  const idPlano = lerId(req.params.id);
  const corpo: unknown = req.body;

  if (!idPlano) {
    throw new ErroHttp(HttpStatus.badRequest, 'Id inválido');
  }

  if (!ehPlanoNovo(corpo)) {
    throw new ErroHttp(HttpStatus.invalidEntity, 'corpo inválido');
  }

  const plano = repositorioPlano.substituir(idPlano, corpo);

  if (!plano) {
    throw new ErroHttp(HttpStatus.notFound, 'plano não encontrado');
  }
  res.status(HttpStatus.ok).json(plano);
}

export function atualizarPlano(req: Request<{ id: string }>, res: Response): void {
  const id = lerId(req.params.id);
  const body: unknown = ehPlanoParcial(req.params);

  if (!id) {
    throw new ErroHttp(HttpStatus.badRequest, 'Id inválido');
  }

  if (!body) {
    throw new ErroHttp(HttpStatus.invalidEntity, 'corpo inválido')
  }

  const planoAtualizado = repositorioPlano.atualizar(id, body);

  if (!planoAtualizado) {
    throw new ErroHttp(HttpStatus.notFound, 'plano não encontrado');
  }

  res.status(HttpStatus.ok).json(planoAtualizado);
}

export function remover(req: Request<{ id: string }>, res: Response): void {
  const id = lerId(req.params.id);

  if (!id) {
    throw new ErroHttp(HttpStatus.badRequest, 'Id inválido');
  }

  if (!repositorioPlano.remover(id)) {
    throw new ErroHttp(HttpStatus.notFound, 'plano não encontrado');
  }

  res.status(HttpStatus.noContent).end();
}
