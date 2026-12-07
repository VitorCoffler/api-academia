import { Router } from "express";
import * as controller from '../controllers/planos.controller';
import {metodoNaoPermitido} from '../middlewares/metodo-nao-permitido'

export const planosRotas = Router();

planosRotas.get('/estatisticas', controller.estatisticaPlanos);


planosRotas.route('/')
.get(controller.listarPlanos)
.post(controller.criarPlano)
.all(metodoNaoPermitido);

planosRotas.route('/:id')
.get(controller.buscarPlano)
.patch(controller.atualizarPlano)
.put(controller.substituirPlano)
.delete(controller.remover)
.all(metodoNaoPermitido)