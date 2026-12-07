import { Router } from "express";
import {planosRotas} from './planos.rotas';
import { categoriasRotas } from "./categorias.rotas";

export const rotas = Router();

rotas.use('/planos', planosRotas);

rotas.use('/categorias',categoriasRotas);