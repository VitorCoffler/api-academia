import express, { type Request, type Response } from "express";
import * as repositorioProduto from "../repositorios/planos.repositorio";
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
} from "../validacao/produto.validacao";
import { ErroHttp } from "../middlewares/erros/erro-http";

type RequisicaoComId = Request<{id:string}>;

export function obterId(req:RequisicaoComId):number {
    const id = lerId(req.params.id);

    if (id === undefined) {
        throw new ErroHttp(HttpStatus.badRequest, 'id inválido');
    }
    return id;
}

export function listarProdutos(req: Request, res: Response): void {
  const pagina = lerInteiro(req.query.pagina, 1);
  const limite = lerInteiro(req.query.limite, 10);
  const precoMin = lerNumero(req.query.precoMin);
  const precoMax = lerNumero(req.query.precoMax);
  const ordem = lerTexto(req.query.ordem);
  const direcao = lerTexto(req.query.direcao) ?? "asc";
  const emEstoque = ehBoolean(req.query.emEstoque);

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

  if (typeof emEstoque !== "boolean") {
    throw new ErroHttp(HttpStatus.badRequest, 'emEstoque deve ser boolean')
  }

  const resultado = repositorioProduto.pesquisar({
    busca: lerTexto(req.query.busca),
    precoMin,
    precoMax,
    ordem,
    direcao,
    pagina,
    limite,
  });

  res.status(HttpStatus.ok).json(resultado);
}


export function estatisticaProdutos(req: Request, res: Response): void {
  const valorEmEstoque = repositorioProduto
    .listar()
    .reduce((total, produto) => total + produto.valorMensal * produto.duracaoMeses, 0);
  res
    .status(HttpStatus.ok)
    .json({ Total: repositorioProduto.listar().length, valorEmEstoque });
}

/*function listarProdutos(req: Request, res: Response): void {
  res.status(httpStatus.ok).json(repositorioProduto.listar());
}
*/


export function buscarProduto(req: Request<{ id: string }>, res: Response): void {
  const id = lerId(req.params.id);

  if (id === undefined) {
    throw new ErroHttp(HttpStatus.badRequest, "Id inválido");
  }

  const produto = repositorioProduto.buscarId(id);

  if (!produto) {
    throw new ErroHttp(HttpStatus.notFound, "Produto não encontrado");
  }

  res.status(HttpStatus.ok).json(produto);
}

export function criarProduto(req: Request, res: Response): void {
  const corpo: unknown = req.body;

  if (!ehPlanoNovo(corpo)) {
    res.status(HttpStatus.badRequest).json({ erro: "Corpo inválido" });
  }

  /*const novo: Planos = repositorioProduto.criar({
    ...(corpo as PlanosNovo),
    estoque: 0,
  });*/

  //res.status(HttpStatus.created).location(`/produtos/${novo.id}`).json(novo);
}

export function substituirProduto(req: Request<{ id: string }>, res: Response) {
  const idProduto = lerId(req.params.id);
  const corpo: unknown = req.body;

  if (!idProduto) {
    throw new ErroHttp(HttpStatus.badRequest, 'Id inválido');
  }

  if (!ehPlanoNovo(corpo)) {
    throw new ErroHttp(HttpStatus.invalidEntity, 'corpo inválido');
  }

  const produto = repositorioProduto.substituir(idProduto, corpo);

  if (!produto) {
    throw new ErroHttp(HttpStatus.notFound, 'produto não encontrado');
  }
  res.status(HttpStatus.ok).json(produto);
}

export function atualizarProduto(req: Request<{ id: string }>, res: Response): void {
  const id = lerId(req.params.id);
  const body: unknown = ehPlanoParcial(req.params);

  if (!id) {
    throw new ErroHttp(HttpStatus.badRequest, 'Id inválido');
  }

  if (!body) {
    throw new ErroHttp(HttpStatus.invalidEntity, 'corpo inválido')
  }

  const produtoAtualizado = repositorioProduto.atualizar(id, body);

  if (!produtoAtualizado) {
    throw new ErroHttp(HttpStatus.notFound, 'produto não encontrado');
  }

  res.status(HttpStatus.ok).json(produtoAtualizado);
}

export function remover(req: Request<{ id: string }>, res: Response): void {
  const id = lerId(req.params.id);

  if (!id) {
    throw new ErroHttp(HttpStatus.badRequest, 'Id inválido');
  }

  if (!repositorioProduto.remover(id)) {
    throw new ErroHttp(HttpStatus.notFound, 'produto não encontrado');
  }

  res.status(HttpStatus.noContent).end();
}
