import { prisma } from '../src/config/banco';
const planos = [
    {
        nome: "Plano Básico",
        valorMensal: 100,
        duracaoMeses: 1,
        descricao: "Acesso à musculação em horário comercial.",
        ativo: true,
    },
    {
        nome: "Plano Premium",
        valorMensal: 280,
        duracaoMeses: 3,
        descricao: "Musculação e acesso livre aos equipamentos.",
        ativo: true,
    },
    {
        nome: "Plano Black",
        valorMensal: 200,
        duracaoMeses: 1,
        descricao: "Acesso à musculação, piscina e sauna.",
        ativo: true,
    },
    {
        nome: "Plano Estudante",
        valorMensal: 79.9,
        duracaoMeses: 1,
        descricao: "Desconto para estudantes com comprovante de matrícula.",
        ativo: true,
    },
    {
        nome: "Plano Diurno",
        valorMensal: 90,
        duracaoMeses: 3,
        descricao: "Acesso à musculação das 6h às 16h.",
        ativo: true,
    },
    {
        nome: "Plano Noturno",
        valorMensal: 95,
        duracaoMeses: 3,
        descricao: "Acesso à musculação das 17h às 23h.",
        ativo: true,
    },
    {
        nome: "Plano Família",
        valorMensal: 320,
        duracaoMeses: 6,
        descricao: "Até 4 pessoas da mesma família com acesso completo.",
        ativo: true,
    },
    {
        nome: "Plano Semestral",
        valorMensal: 130,
        duracaoMeses: 6,
        descricao: "Musculação e aulas coletivas por 6 meses.",
        ativo: true,
    },
    {
        nome: "Plano Anual",
        valorMensal: 110,
        duracaoMeses: 12,
        descricao: "Musculação e aulas coletivas com o menor valor mensal.",
        ativo: true,
    },
    {
        nome: "Plano Bianual",
        valorMensal: 99.9,
        duracaoMeses: 24,
        descricao: "Fidelidade de 2 anos com acesso completo.",
        ativo: true,
    },
    {
        nome: "Plano Funcional",
        valorMensal: 150,
        duracaoMeses: 2,
        descricao: "Aulas de treino funcional e acesso à musculação.",
        ativo: false,
    },
    {
        nome: "Plano Experimental",
        valorMensal: 49.9,
        duracaoMeses: 1,
        ativo: false, // sem descrição: só funciona se descricao for opcional (?) no schema
    },
];
async function semear(): Promise<void> {
    await prisma.plano.deleteMany(); // começa do zero
    await prisma.plano.createMany({ data: planos });
    console.log(`${planos.length} planos cadastrados.`);
}
semear()
    .catch((erro) => {
        console.error(erro);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());