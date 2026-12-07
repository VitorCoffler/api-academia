export interface Planos {
    id: number,
    nome: string,
    valorMensal: number,
    duracaoMeses: number,
    descricao?: string,
    ativo: boolean,
}

export type PlanosNovo = Omit<Planos, "id">;
export type PlanosParcial = Partial<Planos>;
export type CampoOrdenacao = 'nome' | 'valorMensal' | 'duracaoMeses';
export type Direcao = 'asc' | 'desc';

export interface FiltrosPlanos {
    busca?: string;
    precoMin?: number;
    precoMax?: number;
    ordem?: CampoOrdenacao;
    ativo?: boolean;
    direcao: Direcao;
    pagina: number;
    limite: number;
}

export interface Pagina<T> {
    dados: T[];
    total: number;
    pagina: number;
    limite: number;
}

export interface Estatisticas {
    total: number;
    valorEmEstoque: number;
}
