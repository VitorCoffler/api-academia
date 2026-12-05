import { NextFunction, Request, Response } from "express";
import { ErroHttp } from "./erros/erro-http";
import { HttpStatus } from "../tipos/http";
import { ambiente } from '../config/ambiente';



export function tratarErros(erro: unknown, req: Request, res: Response, next: NextFunction): void {

    if (res.headersSent) {
        next(erro);
        return;
    }

    if (erro instanceof ErroHttp) {
        res.status(erro.status).json({ erro: erro.message });
        return;
    }

    // 3. Qualquer outra coisa é uma falha inesperada
    console.error(erro);
    if (ambiente.emProducao) {
        res.status(HttpStatus.internalError).json({ erro: 'Erro interno do servidor' });
        return;
    }
    // Só em desenvolvimento: ajuda a depurar sem abrir o terminal
    res.status(HttpStatus.internalError).json({
        erro: 'Erro interno do servidor',
        detalhe: String(erro),
    });
}
