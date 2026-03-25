export type LancamentoTipo = "credito" | "debito";
export type LancamentoCategoria = "mesada" | "gasto" | "bonus" | "ajuste";

type LancamentoBase = {
    filhoId: number;
    valor: number;
    tipo: LancamentoTipo;
    categoria: LancamentoCategoria;
    motivo: string;
};

export type Lancamento = LancamentoBase & {
    id: number;
    data: Date;
};

export type LancamentoDTO = LancamentoBase & {
    id: number;
    data: string;
};

export type CriarLancamentoDTO = LancamentoBase & {
    data: string;
};
