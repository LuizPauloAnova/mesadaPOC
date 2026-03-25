import { FilhoCard } from "./FilhoCard";
import type { Filho } from "../types/filho";
import type { Lancamento } from "../types/lancamento";

type FilhoPanelProps = {
    filho: Filho;
    saldoCalculado: number;
    lancamentos: Lancamento[];
    mesada: number;
    onAdicionar: (id: number) => void;
    onDebitar: (id: number) => void;
    onExportarCsv: (filho: Filho) => void;
    formatarMoeda: (valor: number) => string;
    carregando: boolean;
};

export function FilhoPanel({
    filho,
    saldoCalculado,
    lancamentos,
    mesada,
    onAdicionar,
    onDebitar,
    onExportarCsv,
    formatarMoeda,
    carregando,
}: FilhoPanelProps) {
    const historico = [...lancamentos]
        .filter((l) => l.filhoId === filho.id)
        .sort((a, b) => b.data.getTime() - a.data.getTime());

    return (
        <div
            style={{
                width: "320px",
                border: "1px solid var(--border)",
                borderRadius: "24px",
                padding: "18px",
                background: "var(--surface)",
                boxShadow: "var(--shadow)",
            }}
        >
            <FilhoCard nome={filho.nome} saldo={saldoCalculado} />

            <div style={{ display: "flex", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
                <button onClick={() => onAdicionar(filho.id)} disabled={carregando}>
                    Adicionar {formatarMoeda(mesada)}
                </button>

                <button onClick={() => onDebitar(filho.id)} disabled={carregando}>
                    Debitar {formatarMoeda(mesada)}
                </button>

                <button onClick={() => onExportarCsv(filho)} disabled={carregando}>
                    Baixar CSV
                </button>
            </div>

            <h4 style={{ marginBottom: "12px", fontSize: "20px" }}>Histórico</h4>

            <div
                style={{
                    maxHeight: "250px",
                    overflowY: "auto",
                    border: "1px solid var(--border)",
                    borderRadius: "18px",
                    padding: "12px",
                    background: "rgba(255, 255, 255, 0.72)",
                }}
            >
                {historico.length === 0 ? (
                    <div style={{ color: "var(--muted)", fontSize: "14px" }}>Nenhum lançamento para este filho.</div>
                ) : (
                    historico.map((l) => (
                        <div
                            key={l.id}
                            style={{
                                marginBottom: "10px",
                                paddingBottom: "10px",
                                borderBottom: "1px solid rgba(23, 32, 51, 0.06)",
                                color: l.tipo === "credito" ? "var(--success)" : "var(--danger)",
                                fontWeight: "bold",
                                fontSize: "14px",
                            }}
                        >
                            #{l.id} - {l.categoria} - {formatarMoeda(l.valor)}
                            <br />
                            <span style={{ fontWeight: "normal", fontSize: "12px" }}>
                                {l.motivo} | {l.data.toLocaleString()}
                            </span>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
