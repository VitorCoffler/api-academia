import { readFileSync } from 'fs';
import { resolve } from 'path';
import { parse } from 'yaml';
import { JsonObject } from 'swagger-ui-express';
import { ambiente } from './ambiente';

// Lê o arquivo YAML a partir da raiz do projeto
const caminho = resolve(process.cwd(), 'docs', 'openapi.yaml');
const texto = readFileSync(caminho, 'utf-8');

export const documentacao: JsonObject = parse(texto);

// A porta real vem do .env (Aula 24), e não do arquivo YAML
documentacao.servers = [
{ url: `http://localhost:${ambiente.porta}`, description: ambiente.nodeEnv },
];
