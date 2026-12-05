import { futimes } from "node:fs";
import { CampoOrdenacao, PlanosNovo, PlanosParcial } from "../tipos/plano";


export function lerId(text:String): number | undefined {
    const id = Number(text);

    if (id <= 0 || !Number.isInteger(id)) {
        return undefined;
    }

    return id;
}

export function ehPlanoParcial(valor: unknown): valor is PlanosParcial {
    if (typeof valor !== 'object' || valor == null) {
        return false;
    }

    const candidado = valor as Record<string, unknown>;

    return (
        (typeof candidado.nome === 'string' || candidado.nome === undefined) &&
        (typeof candidado.valorMensal === 'number' || candidado.valorMensal === undefined) &&
        (typeof candidado.duracaoMeses === 'number' || candidado.duracaoMeses === undefined) &&
        (typeof candidado.descricao === 'string' || candidado.descricao === undefined) &&
        (typeof candidado.ativo === 'boolean' || candidado.ativo === undefined)
    )
}

export function ehPlanoNovo(valor:unknown): valor is PlanosNovo {
    if (typeof valor !== 'object' || valor == null) {
        return false;
    }

    const candidato = valor as Record<string, unknown>;

    return(
        typeof candidato.nome === 'string' &&
        typeof candidato.valorMensal === 'number' &&
        typeof candidato.duracaoMeses === 'number' &&
        typeof candidato.descricao === 'string' &&
        typeof candidato.ativo === 'boolean'
    );
}

export function lerTexto(valor:unknown): string | undefined {
    return typeof valor === 'string' && valor.trim() !== '' ? valor.trim() : undefined;
}

export function lerNumero(valor:unknown): number | undefined {
    const texto = lerTexto(valor);
    return texto === undefined ? undefined : Number(texto);
}

export function lerInteiro(valor:unknown, padrao: number): number | undefined {
    const texto = lerTexto(valor);
    return texto === undefined ? padrao : lerId(texto);
}


const CAMPOS_ORDENACAO: string[] = ['nome', 'valorMensal', 'duracaoMeses'];

export function ehCampoOrdenacao(valor:string): valor is CampoOrdenacao {
    return CAMPOS_ORDENACAO.includes(valor);
}

export function ehBoolean(valor: unknown): boolean | undefined {
    if (valor === 'true') {
        return true;
    }

    if (valor === 'false') {
        return false;
    }

    return undefined;
}