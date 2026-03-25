import { useState } from "react";
import type { Filho } from "../types/filho";

type AdminFilhosPanelProps = {
    filhos: Filho[];
    responsavel: { nome: string } | null;
    onVoltar: () => void;
    onAdicionarFilho: (nome: string, mesadaPadrao: number) => Promise<void>;
    onRemoverFilho: (id: number) => Promise<void>;
    carregando: boolean;
    onLogout: () => void;
};

function formatarMoeda(valor: number) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
}

export function AdminFilhosPanel({
    filhos,
    responsavel,
    onVoltar,
    onAdicionarFilho,
    onRemoverFilho,
    carregando,
    onLogout,
}: AdminFilhosPanelProps) {
    const [nome, setNome] = useState("");
    const [mesadaPadrao, setMesadaPadrao] = useState(10);

    async function handleAdicionar() {
        const nomeLimpo = nome.trim();

        if (!nomeLimpo) {
            alert("Informe o nome do filho.");
            return;
        }

        if (mesadaPadrao <= 0) {
            alert("Informe uma mesada padrão maior que zero.");
            return;
        }

        await onAdicionarFilho(nomeLimpo, mesadaPadrao);
        setNome("");
        setMesadaPadrao(10);
    }

    async function handleRemover(filho: Filho) {
        const confirmar = confirm(
            `Deseja remover ${filho.nome}? Essa ação também apaga todos os lançamentos vinculados a ele.`
        );

        if (!confirmar) return;

        await onRemoverFilho(filho.id);
    }

    return (
        <div style={{ padding: "32px 24px 40px" }}>
            <div style={{ maxWidth: "980px", margin: "0 auto" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
                    <div>
                        <div style={{ display: "inline-flex", padding: "8px 12px", borderRadius: "999px", background: "rgba(68, 167, 255, 0.12)", color: "#225ca8", fontSize: "13px", fontWeight: 700, marginBottom: "14px" }}>
                            Cadastro de filhos
                        </div>
                        <h1 style={{ marginBottom: "8px", fontSize: "42px", lineHeight: 1 }}>Gerenciar filhos</h1>
                        <p style={{ margin: 0, color: "var(--muted)", maxWidth: "640px", lineHeight: 1.6 }}>
                        {responsavel
                            ? `Responsável: ${responsavel.nome}. Cadastre novos filhos com sua mesada padrão.`
                            : "Cadastre novos filhos com sua mesada padrão ou remova os existentes com segurança."}
                        </p>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                        <button onClick={onVoltar} disabled={carregando} style={{ background: "var(--surface-strong)", color: "var(--brand-deep)" }}>Voltar</button>
                        <button onClick={onLogout} disabled={carregando} style={{ background: "var(--surface-strong)", color: "var(--brand-deep)" }}>Sair</button>
                    </div>
                </div>

                <div
                    style={{
                        display: "flex",
                        gap: "12px",
                        marginBottom: "24px",
                        alignItems: "center",
                        flexWrap: "wrap",
                        padding: "18px",
                        border: "1px solid var(--border)",
                        borderRadius: "24px",
                        background: "var(--surface)",
                        boxShadow: "var(--shadow)",
                    }}
                >
                    <input
                        type="text"
                        placeholder="Nome do filho"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        disabled={carregando}
                    />
                    <input
                        type="number"
                        placeholder="Mesada padrão"
                        value={mesadaPadrao}
                        onChange={(e) => setMesadaPadrao(Number(e.target.value))}
                        disabled={carregando}
                    />
                    <button onClick={() => void handleAdicionar()} disabled={carregando}>
                        Adicionar filho
                    </button>
                </div>

                <div style={{ display: "grid", gap: "14px" }}>
                    {filhos.length === 0 ? (
                        <div style={{ border: "1px solid var(--border)", borderRadius: "24px", padding: "24px", background: "var(--surface)", color: "var(--muted)", boxShadow: "var(--shadow)" }}>
                            Nenhum filho cadastrado ainda. Adicione o primeiro para continuar.
                        </div>
                    ) : (
                        filhos.map((filho) => (
                            <div
                                key={filho.id}
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    border: "1px solid var(--border)",
                                    borderRadius: "24px",
                                    padding: "18px 20px",
                                    background: "var(--surface)",
                                    boxShadow: "var(--shadow)",
                                }}
                            >
                                <div>
                                    <strong style={{ fontSize: "20px" }}>{filho.nome}</strong>
                                    <div style={{ color: "var(--muted)", fontSize: "13px", marginTop: "4px" }}>ID: {filho.id}</div>
                                    <div style={{ color: "var(--muted)", fontSize: "13px", marginTop: "2px" }}>
                                        Mesada padrão: {formatarMoeda(filho.mesadaPadrao)}
                                    </div>
                                </div>
                                <button onClick={() => void handleRemover(filho)} disabled={carregando} style={{ background: "linear-gradient(135deg, #d75454 0%, #b93737 100%)" }}>
                                    Remover
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
