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