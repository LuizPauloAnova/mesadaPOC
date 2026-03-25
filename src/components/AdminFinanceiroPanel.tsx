import { useEffect, useMemo, useState } from "react";
import { FilhoPanel } from "./FilhoPanel";
import { lancamentoService } from "../services/lancamentoService";
import type { Filho } from "../types/filho";
import type {
    Lancamento,
    LancamentoCategoria,
    LancamentoDTO,
    LancamentoTipo,
} from "../types/lancamento";

type AdminFinanceiroPanelProps = {
    filhos: Filho[];
    onVoltar: () => void;
    responsavel: { nome: string } | null;
    onLogout: () => void;
};

type FiltroTipo = "todos" | LancamentoTipo;
type FiltroPeriodo = "todos" | "hoje" | "ultimos7dias" | "mesAtual" | "personalizado";
type FiltroCategoria = "todas" | LancamentoCategoria;
type CategoriaSelecionada = "automatico" | LancamentoCategoria;

function converterLancamentoDTO(dto: LancamentoDTO): Lancamento {
    return {
        ...dto,
        data: new Date(dto.data),
    };
}

function converterDeDTO(dtos: LancamentoDTO[]): Lancamento[] {
    return dtos.map(converterLancamentoDTO);
}

function formatarMoeda(valor: number) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
}

function calcularSaldo(lancamentos: Lancamento[], filhoId: number) {
    return lancamentos
        .filter((l) => l.filhoId === filhoId)
        .reduce((total, l) => {
            return l.tipo === "credito" ? total + l.valor : total - l.valor;
        }, 0);
}

function formatarDataInput(data: Date) {
    return data.toISOString().slice(0, 10);
}

function inicioDoDia(data: Date) {
    const resultado = new Date(data);
    resultado.setHours(0, 0, 0, 0);
    return resultado;
}

function fimDoDia(data: Date) {
    const resultado = new Date(data);
    resultado.setHours(23, 59, 59, 999);
    return resultado;
}

function obterCategoriaPadrao(tipo: LancamentoTipo): LancamentoCategoria {
    return tipo === "credito" ? "mesada" : "gasto";
}

function formatarValorCsv(valor: number) {
    return valor.toFixed(2).replace(".", ",");
}

function escaparCsv(valor: string | number) {
    const texto = String(valor).replace(/"/g, '""');
    return `"${texto}"`;
}

function calcularResumoCsv(itens: Lancamento[]) {
    const totalCreditos = itens
        .filter((lancamento) => lancamento.tipo === "credito")
        .reduce((total, lancamento) => total + lancamento.valor, 0);

    const totalDebitos = itens
        .filter((lancamento) => lancamento.tipo === "debito")
        .reduce((total, lancamento) => total + lancamento.valor, 0);

    return {
        totalCreditos,
        totalDebitos,
        saldo: totalCreditos - totalDebitos,
    };
}

function descreverPeriodo(
    filtroPeriodo: FiltroPeriodo,
    dataInicio: string,
    dataFim: string
) {
    if (filtroPeriodo === "hoje") return "Hoje";
    if (filtroPeriodo === "ultimos7dias") return "Últimos 7 dias";
    if (filtroPeriodo === "mesAtual") return "Mês atual";
    if (filtroPeriodo === "personalizado") return `${dataInicio} ate ${dataFim}`;
    return "Todos";
}

function formatarMesAno(data: Date) {
    return data.toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric",
    });
}

const resumoCardStyle = {
    border: "1px solid var(--border)",
    borderRadius: "22px",
    padding: "18px",
    background: "var(--surface)",
    boxShadow: "var(--shadow)",
};

export function AdminFinanceiroPanel({ filhos, onVoltar, responsavel, onLogout }: AdminFinanceiroPanelProps) {
    const hoje = new Date();
    const [valorManual, setValorManual] = useState<number | "">("");
    const [categoriaSelecionada, setCategoriaSelecionada] = useState<CategoriaSelecionada>("automatico");
    const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
    const [motivo, setMotivo] = useState("");
    const [carregandoGeral, setCarregandoGeral] = useState(false);
    const [filhoCarregandoId, setFilhoCarregandoId] = useState<number | null>(null);
    const [filtroFilhoId, setFiltroFilhoId] = useState<number | "todos">("todos");
    const [filtroTipo, setFiltroTipo] = useState<FiltroTipo>("todos");
    const [filtroPeriodo, setFiltroPeriodo] = useState<FiltroPeriodo>("todos");
    const [filtroCategoria, setFiltroCategoria] = useState<FiltroCategoria>("todas");
    const [dataInicio, setDataInicio] = useState(formatarDataInput(hoje));
    const [dataFim, setDataFim] = useState(formatarDataInput(hoje));

    async function carregarLancamentos() {
        try {
            const dados = await lancamentoService.listar();
            setLancamentos(converterDeDTO(dados));
        } catch (error) {
            const mensagem = error instanceof Error ? error.message : "Erro ao carregar lançamentos.";
            alert(mensagem);
        }
    }

    useEffect(() => {
        void carregarLancamentos();
    }, []);

    useEffect(() => {
        setLancamentos((prev) => prev.filter((lancamento) => filhos.some((filho) => filho.id === lancamento.filhoId)));
        setFiltroFilhoId((prev) =>
            prev === "todos" || filhos.some((filho) => filho.id === prev) ? prev : "todos"
        );
    }, [filhos]);

    function obterValorLancamento(filhoId: number) {
        if (typeof valorManual === "number" && valorManual > 0) {
            return valorManual;
        }

        const filho = filhos.find((item) => item.id === filhoId);
        return filho?.mesadaPadrao ?? 0;
    }

    function obterCategoriaLancamento(tipo: LancamentoTipo): LancamentoCategoria {
        if (categoriaSelecionada === "automatico") {
            return obterCategoriaPadrao(tipo);
        }

        return categoriaSelecionada;
    }

    function periodoIncluiData(data: Date) {
        const referencia = new Date();

        if (filtroPeriodo === "todos") return true;

        if (filtroPeriodo === "hoje") {
            return data >= inicioDoDia(referencia) && data <= fimDoDia(referencia);
        }

        if (filtroPeriodo === "ultimos7dias") {
            const inicio = inicioDoDia(new Date(referencia.getFullYear(), referencia.getMonth(), referencia.getDate() - 6));
            return data >= inicio && data <= fimDoDia(referencia);
        }

        if (filtroPeriodo === "mesAtual") {
            const inicio = inicioDoDia(new Date(referencia.getFullYear(), referencia.getMonth(), 1));
            return data >= inicio && data <= fimDoDia(referencia);
        }

        const inicioPersonalizado = inicioDoDia(new Date(`${dataInicio}T00:00:00`));
        const fimPersonalizado = fimDoDia(new Date(`${dataFim}T00:00:00`));
        return data >= inicioPersonalizado && data <= fimPersonalizado;
    }

    function baixarCsv(nomeArquivo: string, conteudo: string) {
        const blob = new Blob([conteudo], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = nomeArquivo;
        link.click();
        URL.revokeObjectURL(url);
    }

    function gerarConteudoCsv(nomeFilho: string, itens: Lancamento[]) {
        const resumo = calcularResumoCsv(itens);
        const linhas = [
            ["responsável", responsavel?.nome ?? "Não identificado"],
            ["filho", nomeFilho],
            ["período", "Histórico completo do filho"],
            [],
            ["id", "filho", "tipo", "categoria", "valor", "motivo", "data"],
            ...itens.map((lancamento) => [
                lancamento.id,
                nomeFilho,
                lancamento.tipo,
                lancamento.categoria,
                formatarValorCsv(lancamento.valor),
                lancamento.motivo,
                lancamento.data.toLocaleString("pt-BR"),
            ]),
            [],
            ["resumo", "total_creditos", formatarValorCsv(resumo.totalCreditos)],
            ["resumo", "total_debitos", formatarValorCsv(resumo.totalDebitos)],
            ["resumo", "saldo", formatarValorCsv(resumo.saldo)],
        ];

        return linhas
            .map((linha) => linha.map((coluna) => escaparCsv(coluna)).join(";"))
            .join("\n");
    }

    function exportarCsvFilho(filho: Filho) {
        const historicoDoFilho = [...lancamentos]
            .filter((lancamento) => lancamento.filhoId === filho.id)
            .sort((a, b) => b.data.getTime() - a.data.getTime());

        if (historicoDoFilho.length === 0) {
            alert("Esse filho ainda não possui lançamentos para exportar.");
            return;
        }

        const conteudo = gerarConteudoCsv(filho.nome, historicoDoFilho);
        const nomeArquivo = `financeiro-${filho.nome.toLowerCase().replace(/\s+/g, "-")}.csv`;
        baixarCsv(nomeArquivo, conteudo);
    }

    function exportarCsvFiltrado() {
        if (lancamentosFiltrados.length === 0) {
            alert("Não há lançamentos no filtro atual para exportar.");
            return;
        }

        const resumo = calcularResumoCsv(lancamentosFiltrados);
        const resumoPorFilhoCsv = filhos
            .map((filho) => {
                const itens = lancamentosFiltrados.filter((lancamento) => lancamento.filhoId === filho.id);

                if (itens.length === 0) {
                    return null;
                }

                const resumoFilho = calcularResumoCsv(itens);

                return [
                    filho.nome,
                    formatarValorCsv(resumoFilho.totalCreditos),
                    formatarValorCsv(resumoFilho.totalDebitos),
                    formatarValorCsv(resumoFilho.saldo),
                    itens.length,
                ];
            })
            .filter((item): item is (string | number)[] => item !== null);

        const linhas = [
            ["responsável", responsavel?.nome ?? "Não identificado"],
            ["período", descreverPeriodo(filtroPeriodo, dataInicio, dataFim)],
            ["filtro_filho", filtroFilhoId === "todos" ? "Todos" : filhos.find((filho) => filho.id === filtroFilhoId)?.nome ?? filtroFilhoId],
            ["filtro_tipo", filtroTipo],
            ["filtro_categoria", filtroCategoria],
            [],
            ["id", "filho", "tipo", "categoria", "valor", "motivo", "data"],
            ...lancamentosFiltrados.map((lancamento) => {
                const filho = filhos.find((item) => item.id === lancamento.filhoId);

                return [
                    lancamento.id,
                    filho?.nome ?? `Filho ${lancamento.filhoId}`,
                    lancamento.tipo,
                    lancamento.categoria,
                    formatarValorCsv(lancamento.valor),
                    lancamento.motivo,
                    lancamento.data.toLocaleString("pt-BR"),
                ];
            }),
            [],
            ["resumo", "total_creditos", formatarValorCsv(resumo.totalCreditos)],
            ["resumo", "total_debitos", formatarValorCsv(resumo.totalDebitos)],
            ["resumo", "saldo", formatarValorCsv(resumo.saldo)],
            [],
            ["filho", "total_creditos", "total_debitos", "saldo", "lancamentos"],
            ...resumoPorFilhoCsv,
        ];

        const conteudo = linhas
            .map((linha) => linha.map((coluna) => escaparCsv(coluna)).join(";"))
            .join("\n");

        baixarCsv("financeiro-filtrado.csv", conteudo);
    }

    async function criarLancamento(filhoId: number, tipo: LancamentoTipo) {
        if (carregandoGeral || filhoCarregandoId !== null) return;

        const valor = obterValorLancamento(filhoId);
        const categoria = obterCategoriaLancamento(tipo);

        if (valor <= 0) {
            alert("Defina um valor válido para a mesada.");
            return;
        }

        if (tipo === "debito") {
            const saldoAtual = calcularSaldo(lancamentos, filhoId);

            if (saldoAtual < valor) {
                alert("Saldo insuficiente!");
                return;
            }
        }

        setFilhoCarregandoId(filhoId);

        const novoLancamento = {
            filhoId,
            valor,
            tipo,
            categoria,
            motivo: motivo || (tipo === "credito" ? "Mesada" : "Gasto"),
            data: new Date().toISOString(),
        };

        try {
            const lancamentoCriado = await lancamentoService.criar(novoLancamento);
            setLancamentos((prev) => [...prev, converterLancamentoDTO(lancamentoCriado)]);
            setMotivo("");
        } catch (error) {
            const mensagem = error instanceof Error ? error.message : "Erro ao criar lançamento.";
            alert(mensagem);
        } finally {
            setFilhoCarregandoId(null);
        }
    }

    async function adicionarMesada(id: number) {
        await criarLancamento(id, "credito");
    }

    async function debitarMesada(id: number) {
        await criarLancamento(id, "debito");
    }

    async function adicionarMesadaParaTodos() {
        if (carregandoGeral || filhoCarregandoId !== null || filhos.length === 0) return;

        setCarregandoGeral(true);

        const agora = new Date().toISOString();
        const novosLancamentos = filhos.map((filho) => {
            const valor = typeof valorManual === "number" && valorManual > 0 ? valorManual : filho.mesadaPadrao;

            return {
                filhoId: filho.id,
                valor,
                tipo: "credito" as const,
                categoria: obterCategoriaLancamento("credito"),
                motivo: motivo || "Mesada mensal",
                data: agora,
            };
        });

        try {
            const lancamentosCriados = await Promise.all(
                novosLancamentos.map((lancamento) => lancamentoService.criar(lancamento))
            );

            setLancamentos((prev) => [...prev, ...lancamentosCriados.map(converterLancamentoDTO)]);
            setMotivo("");
        } catch (error) {
            const mensagem = error instanceof Error ? error.message : "Erro ao adicionar mesada para todos.";
            alert(mensagem);
        } finally {
            setCarregandoGeral(false);
        }
    }

    async function limparHistorico() {
        const confirmar = confirm("Tem certeza que deseja apagar todo o histórico?");

        if (!confirmar) return;

        try {
            await lancamentoService.limpar();
            setLancamentos([]);
        } catch (error) {
            const mensagem = error instanceof Error ? error.message : "Erro ao limpar histórico.";
            alert(mensagem);
        }
    }

    const saldosPorFilho = filhos.reduce((acc, filho) => {
        acc[filho.id] = calcularSaldo(lancamentos, filho.id);
        return acc;
    }, {} as Record<number, number>);

    const lancamentosNoPeriodo = useMemo(() => {
        return lancamentos.filter((l) => periodoIncluiData(l.data));
    }, [dataFim, dataInicio, filtroPeriodo, lancamentos]);

    const lancamentosFiltrados = useMemo(() => {
        return [...lancamentosNoPeriodo]
            .filter((l) => (filtroFilhoId === "todos" ? true : l.filhoId === filtroFilhoId))
            .filter((l) => (filtroTipo === "todos" ? true : l.tipo === filtroTipo))
            .filter((l) => (filtroCategoria === "todas" ? true : l.categoria === filtroCategoria))
            .sort((a, b) => b.data.getTime() - a.data.getTime());
    }, [filtroCategoria, filtroFilhoId, filtroTipo, lancamentosNoPeriodo]);

    const resumoGeral = useMemo(() => {
        const totalCreditos = lancamentosNoPeriodo
            .filter((l) => l.tipo === "credito")
            .reduce((total, l) => total + l.valor, 0);

        const totalDebitos = lancamentosNoPeriodo
            .filter((l) => l.tipo === "debito")
            .reduce((total, l) => total + l.valor, 0);

        return {
            totalCreditos,
            totalDebitos,
            saldoGeral: totalCreditos - totalDebitos,
            totalLancamentos: lancamentosNoPeriodo.length,
        };
    }, [lancamentosNoPeriodo]);

    const resumoPorFilho = useMemo(() => {
        return filhos.map((filho) => {
            const lancamentosDoFilho = lancamentosNoPeriodo.filter((l) => l.filhoId === filho.id);
            const creditos = lancamentosDoFilho
                .filter((l) => l.tipo === "credito")
                .reduce((total, l) => total + l.valor, 0);
            const debitos = lancamentosDoFilho
                .filter((l) => l.tipo === "debito")
                .reduce((total, l) => total + l.valor, 0);

            return {
                filho,
                creditos,
                debitos,
                saldo: creditos - debitos,
                totalLancamentos: lancamentosDoFilho.length,
            };
        });
    }, [filhos, lancamentosNoPeriodo]);

    const fechamentoMensal = useMemo(() => {
        const inicioMes = inicioDoDia(new Date(hoje.getFullYear(), hoje.getMonth(), 1));
        const fimMes = fimDoDia(new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0));
        const lancamentosDoMes = lancamentos.filter(
            (lancamento) => lancamento.data >= inicioMes && lancamento.data <= fimMes
        );
        const resumo = calcularResumoCsv(lancamentosDoMes);

        return {
            periodo: formatarMesAno(hoje),
            totalLancamentos: lancamentosDoMes.length,
            totalCreditos: resumo.totalCreditos,
            totalDebitos: resumo.totalDebitos,
            saldo: resumo.saldo,
            porFilho: filhos.map((filho) => {
                const itens = lancamentosDoMes.filter((lancamento) => lancamento.filhoId === filho.id);
                const resumoFilho = calcularResumoCsv(itens);

                return {
                    filho,
                    totalLancamentos: itens.length,
                    totalCreditos: resumoFilho.totalCreditos,
                    totalDebitos: resumoFilho.totalDebitos,
                    saldo: resumoFilho.saldo,
                };
            }),
        };
    }, [filhos, hoje, lancamentos]);

    return (
        <div style={{ padding: "24px 24px 40px" }}>
            <div style={{ maxWidth: "1320px", margin: "0 auto" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
                    <div>
                        <div style={{ display: "inline-flex", padding: "8px 12px", borderRadius: "999px", background: "rgba(23, 114, 69, 0.12)", color: "var(--success)", fontSize: "13px", fontWeight: 700, marginBottom: "14px" }}>
                            Controle financeiro
                        </div>
                        <h1 style={{ marginBottom: "8px", fontSize: "44px", lineHeight: 1 }}>Portal do Responsavel</h1>
                        <p style={{ margin: 0, color: "var(--muted)", fontSize: "17px" }}>
                        {responsavel ? `Controle de finanças de ${responsavel.nome}` : "Controle de finanças"}
                        </p>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                        <button onClick={onVoltar} disabled={carregandoGeral || filhoCarregandoId !== null} style={{ background: "var(--surface-strong)", color: "var(--brand-deep)" }}>Voltar</button>
                        <button onClick={onLogout} disabled={carregandoGeral || filhoCarregandoId !== null} style={{ background: "var(--surface-strong)", color: "var(--brand-deep)" }}>Sair</button>
                    </div>
                </div>

                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                        gap: "16px",
                        marginBottom: "24px",
                    }}
                >
                    <div style={resumoCardStyle}>
                        <div style={{ color: "var(--muted)", fontSize: "13px", marginBottom: "8px" }}>Saldo geral</div>
                        <strong style={{ fontSize: "24px", color: resumoGeral.saldoGeral >= 0 ? "var(--success)" : "var(--danger)" }}>
                            {formatarMoeda(resumoGeral.saldoGeral)}
                        </strong>
                    </div>
                    <div style={resumoCardStyle}>
                        <div style={{ color: "var(--muted)", fontSize: "13px", marginBottom: "8px" }}>Total creditado</div>
                        <strong style={{ fontSize: "24px", color: "var(--success)" }}>
                            {formatarMoeda(resumoGeral.totalCreditos)}
                        </strong>
                    </div>
                    <div style={resumoCardStyle}>
                        <div style={{ color: "var(--muted)", fontSize: "13px", marginBottom: "8px" }}>Total debitado</div>
                        <strong style={{ fontSize: "24px", color: "var(--danger)" }}>
                            {formatarMoeda(resumoGeral.totalDebitos)}
                        </strong>
                    </div>
                    <div style={resumoCardStyle}>
                        <div style={{ color: "var(--muted)", fontSize: "13px", marginBottom: "8px" }}>Lancamentos</div>
                        <strong style={{ fontSize: "24px" }}>{resumoGeral.totalLancamentos}</strong>
                    </div>
                </div>

                <div
                    style={{
                        border: "1px solid var(--border)",
                        borderRadius: "24px",
                        padding: "22px",
                        background: "var(--surface)",
                        marginBottom: "24px",
                        boxShadow: "var(--shadow)",
                    }}
                >
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", flexWrap: "wrap", marginBottom: "18px" }}>
                        <div>
                            <div style={{ display: "inline-flex", padding: "7px 11px", borderRadius: "999px", background: "var(--brand-soft)", color: "var(--brand-deep)", fontSize: "12px", fontWeight: 700, marginBottom: "12px" }}>
                                Fechamento mensal
                            </div>
                            <h2 style={{ marginBottom: "8px", fontSize: "30px", lineHeight: 1 }}>{fechamentoMensal.periodo}</h2>
                            <p style={{ margin: 0, color: "var(--muted)" }}>
                                Visao consolidada do mes atual para apresentacao da POC.
                            </p>
                        </div>
                        <div style={{ alignSelf: "center", color: "var(--muted)", fontSize: "14px" }}>
                            {fechamentoMensal.totalLancamentos} lançamentos no período
                        </div>
                    </div>

                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                            gap: "12px",
                            marginBottom: "18px",
                        }}
                    >
                        <div style={{ ...resumoCardStyle, padding: "16px" }}>
                            <div style={{ color: "var(--muted)", fontSize: "12px", marginBottom: "6px" }}>Saldo do mes</div>
                            <strong style={{ color: fechamentoMensal.saldo >= 0 ? "var(--success)" : "var(--danger)" }}>
                                {formatarMoeda(fechamentoMensal.saldo)}
                            </strong>
                        </div>
                        <div style={{ ...resumoCardStyle, padding: "16px" }}>
                            <div style={{ color: "var(--muted)", fontSize: "12px", marginBottom: "6px" }}>Créditos do mês</div>
                            <strong style={{ color: "var(--success)" }}>{formatarMoeda(fechamentoMensal.totalCreditos)}</strong>
                        </div>
                        <div style={{ ...resumoCardStyle, padding: "16px" }}>
                            <div style={{ color: "var(--muted)", fontSize: "12px", marginBottom: "6px" }}>Débitos do mês</div>
                            <strong style={{ color: "var(--danger)" }}>{formatarMoeda(fechamentoMensal.totalDebitos)}</strong>
                        </div>
                    </div>

                    {filhos.length === 0 ? (
                        <div style={{ color: "var(--muted)" }}>Cadastre filhos para visualizar o fechamento mensal.</div>
                    ) : (
                        <div
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                                gap: "12px",
                            }}
                        >
                            {fechamentoMensal.porFilho.map((item) => (
                                <div key={item.filho.id} style={{ ...resumoCardStyle, padding: "16px", background: "var(--surface-soft)" }}>
                                    <strong style={{ display: "block", fontSize: "18px", marginBottom: "10px" }}>{item.filho.nome}</strong>
                                    <div style={{ color: "var(--muted)", fontSize: "13px", marginBottom: "6px" }}>
                                        Mesada padrão: {formatarMoeda(item.filho.mesadaPadrao)}
                                    </div>
                                    <div style={{ color: "var(--muted)", fontSize: "13px", marginBottom: "6px" }}>
                                        Créditos: {formatarMoeda(item.totalCreditos)}
                                    </div>
                                    <div style={{ color: "var(--muted)", fontSize: "13px", marginBottom: "6px" }}>
                                        Débitos: {formatarMoeda(item.totalDebitos)}
                                    </div>
                                    <div style={{ color: "var(--muted)", fontSize: "13px", marginBottom: "8px" }}>
                                        Lançamentos: {item.totalLancamentos}
                                    </div>
                                    <strong style={{ color: item.saldo >= 0 ? "var(--success)" : "var(--danger)" }}>
                                        Saldo do mês: {formatarMoeda(item.saldo)}
                                    </strong>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ textAlign: "center", marginBottom: "24px", border: "1px solid var(--border)", borderRadius: "24px", padding: "20px", background: "var(--surface)", boxShadow: "var(--shadow)" }}>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: "10px",
                        flexWrap: "wrap",
                    }}
                >
                    <label>Valor manual:</label>
                    <input
                        type="number"
                        value={valorManual}
                        onChange={(e) => setValorManual(e.target.value === "" ? "" : Number(e.target.value))}
                        placeholder="Usa a mesada padrao se vazio"
                        disabled={carregandoGeral || filhoCarregandoId !== null}
                    />

                    <label>
                        Categoria:{" "}
                        <select
                            value={categoriaSelecionada}
                            onChange={(e) => setCategoriaSelecionada(e.target.value as CategoriaSelecionada)}
                            disabled={carregandoGeral || filhoCarregandoId !== null}
                        >
                            <option value="automatico">Automática</option>
                            <option value="mesada">Mesada</option>
                            <option value="gasto">Gasto</option>
                            <option value="bonus">Bonus</option>
                            <option value="ajuste">Ajuste</option>
                        </select>
                    </label>

                    <button onClick={adicionarMesadaParaTodos} disabled={carregandoGeral || filhoCarregandoId !== null || filhos.length === 0}>
                        Adicionar mesada para todos
                    </button>
                    <button onClick={limparHistorico} disabled={carregandoGeral || filhoCarregandoId !== null}>
                        Zerar histórico
                    </button>
                </div>
                <div style={{ marginTop: "10px" }}>
                    <label>Motivo:</label>{" "}
                    <input
                        type="text"
                        value={motivo}
                        onChange={(e) => setMotivo(e.target.value)}
                        disabled={carregandoGeral || filhoCarregandoId !== null}
                    />
                </div>
            </div>

                <div style={{ border: "1px solid var(--border)", borderRadius: "24px", padding: "20px", background: "var(--surface)", marginBottom: "24px", boxShadow: "var(--shadow)" }}>
                <h2 style={{ marginTop: 0 }}>Periodo do dashboard</h2>
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center" }}>
                    <label>
                        Periodo:{" "}
                        <select value={filtroPeriodo} onChange={(e) => setFiltroPeriodo(e.target.value as FiltroPeriodo)}>
                            <option value="todos">Todos</option>
                            <option value="hoje">Hoje</option>
                            <option value="ultimos7dias">Últimos 7 dias</option>
                            <option value="mesAtual">Mês atual</option>
                            <option value="personalizado">Intervalo personalizado</option>
                        </select>
                    </label>

                    {filtroPeriodo === "personalizado" && (
                        <>
                            <label>
                                Inicio:{" "}
                                <input type="date" value={dataInicio} onChange={(e) => setDataInicio(e.target.value)} />
                            </label>
                            <label>
                                Fim:{" "}
                                <input type="date" value={dataFim} onChange={(e) => setDataFim(e.target.value)} />
                            </label>
                        </>
                    )}
                </div>
            </div>

                <div style={{ border: "1px solid var(--border)", borderRadius: "24px", padding: "20px", background: "var(--surface)", marginBottom: "24px", boxShadow: "var(--shadow)" }}>
                <h2 style={{ marginTop: 0 }}>Resumo por filho</h2>
                {resumoPorFilho.length === 0 ? (
                    <div style={{ color: "#666" }}>Nenhum filho cadastrado para exibir no dashboard.</div>
                ) : (
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                            gap: "12px",
                        }}
                    >
                        {resumoPorFilho.map((item) => (
                            <div key={item.filho.id} style={{ ...resumoCardStyle, padding: "16px" }}>
                                <strong style={{ display: "block", marginBottom: "10px" }}>{item.filho.nome}</strong>
                                <div style={{ fontSize: "13px", color: "#666", marginBottom: "6px" }}>
                                    Mesada padrão: {formatarMoeda(item.filho.mesadaPadrao)}
                                </div>
                                <div style={{ fontSize: "13px", color: "#666", marginBottom: "6px" }}>
                                    Créditos: {formatarMoeda(item.creditos)}
                                </div>
                                <div style={{ fontSize: "13px", color: "#666", marginBottom: "6px" }}>
                                    Débitos: {formatarMoeda(item.debitos)}
                                </div>
                                <div style={{ fontSize: "13px", color: "#666", marginBottom: "10px" }}>
                                    Lançamentos: {item.totalLancamentos}
                                </div>
                                <strong style={{ color: item.saldo >= 0 ? "green" : "red" }}>
                                    Saldo: {formatarMoeda(item.saldo)}
                                </strong>
                            </div>
                        ))}
                    </div>
                )}
            </div>

                <div style={{ border: "1px solid var(--border)", borderRadius: "24px", padding: "20px", background: "var(--surface)", marginBottom: "24px", boxShadow: "var(--shadow)" }}>
                <h2 style={{ marginTop: 0 }}>Resumo do histórico</h2>
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center", marginBottom: "16px" }}>
                    <label>
                        Filho:{" "}
                        <select
                            value={filtroFilhoId}
                            onChange={(e) => setFiltroFilhoId(e.target.value === "todos" ? "todos" : Number(e.target.value))}
                        >
                            <option value="todos">Todos</option>
                            {filhos.map((filho) => (
                                <option key={filho.id} value={filho.id}>
                                    {filho.nome}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Tipo:{" "}
                        <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value as FiltroTipo)}>
                            <option value="todos">Todos</option>
                            <option value="credito">Crédito</option>
                            <option value="debito">Débito</option>
                        </select>
                    </label>
                    <label>
                        Categoria:{" "}
                        <select value={filtroCategoria} onChange={(e) => setFiltroCategoria(e.target.value as FiltroCategoria)}>
                            <option value="todas">Todas</option>
                            <option value="mesada">Mesada</option>
                            <option value="gasto">Gasto</option>
                            <option value="bonus">Bonus</option>
                            <option value="ajuste">Ajuste</option>
                        </select>
                    </label>
                    <button onClick={exportarCsvFiltrado} disabled={lancamentosFiltrados.length === 0}>
                        Baixar CSV do filtro
                    </button>
                </div>

                <div style={{ display: "grid", gap: "8px" }}>
                    {lancamentosFiltrados.length === 0 ? (
                        <div style={{ color: "#666" }}>Nenhum lançamento encontrado com os filtros atuais.</div>
                    ) : (
                        lancamentosFiltrados.map((lancamento) => {
                            const filho = filhos.find((item) => item.id === lancamento.filhoId);

                            return (
                                <div
                                    key={lancamento.id}
                                    style={{
                                        border: "1px solid #ececec",
                                        borderRadius: "10px",
                                        padding: "12px",
                                        backgroundColor: "#fafafa",
                                    }}
                                >
                                    <strong style={{ color: lancamento.tipo === "credito" ? "green" : "red" }}>
                                        #{lancamento.id} - {filho?.nome ?? `Filho ${lancamento.filhoId}`} - {lancamento.categoria} - {formatarMoeda(lancamento.valor)}
                                    </strong>
                                    <div style={{ fontSize: "13px", color: "#555", marginTop: "4px" }}>
                                        {lancamento.motivo} | {lancamento.data.toLocaleString()}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {filhos.length === 0 ? (
                <div style={{ textAlign: "center", border: "1px solid var(--border)", borderRadius: "24px", padding: "24px", background: "var(--surface)", boxShadow: "var(--shadow)" }}>
                    Cadastre pelo menos um filho para usar o controle financeiro.
                </div>
            ) : (
                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        gap: "20px",
                        alignItems: "flex-start",
                        flexWrap: "wrap",
                    }}
                >
                    {filhos.map((filho) => (
                        <FilhoPanel
                            key={filho.id}
                            filho={filho}
                            saldoCalculado={saldosPorFilho[filho.id]}
                            lancamentos={lancamentos}
                            mesada={typeof valorManual === "number" && valorManual > 0 ? valorManual : filho.mesadaPadrao}
                            onAdicionar={adicionarMesada}
                            onDebitar={debitarMesada}
                            onExportarCsv={exportarCsvFilho}
                            formatarMoeda={formatarMoeda}
                            carregando={carregandoGeral || filhoCarregandoId === filho.id}
                        />
                    ))}
                </div>
            )}
            </div>
        </div>
    );
}
