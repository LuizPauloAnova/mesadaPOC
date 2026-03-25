type AdminMenuProps = {
    responsavel: { nome: string } | null;
    onGerenciarFilhos: () => void;
    onControleFinancas: () => void;
    onLogout: () => void;
};

const cardStyle = {
    width: "320px",
    border: "1px solid var(--border)",
    borderRadius: "24px",
    padding: "28px",
    background: "var(--surface)",
    backdropFilter: "blur(14px)",
    textAlign: "left" as const,
    boxShadow: "var(--shadow)",
};

export function AdminMenu({ responsavel, onGerenciarFilhos, onControleFinancas, onLogout }: AdminMenuProps) {
    return (
        <div style={{ padding: "52px 24px" }}>
            <div style={{ maxWidth: "1040px", margin: "0 auto" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "36px", flexWrap: "wrap", gap: "16px" }}>
                    <div>
                        <div style={{ display: "inline-flex", padding: "8px 12px", borderRadius: "999px", background: "var(--brand-soft)", color: "var(--brand-deep)", fontSize: "13px", fontWeight: 700, marginBottom: "16px" }}>
                            Central administrativa
                        </div>
                        <h1 style={{ marginBottom: "10px", fontSize: "52px", lineHeight: 0.95 }}>Portal do Responsável</h1>
                        <p style={{ margin: 0, color: "var(--muted)", fontSize: "18px", maxWidth: "540px" }}>
                            {responsavel ? `Responsável: ${responsavel.nome}. Escolha o que deseja administrar agora.` : "Escolha a área que deseja administrar."}
                        </p>
                    </div>
                    <button onClick={onLogout} style={{ background: "var(--surface-strong)", color: "var(--brand-deep)" }}>
                        Sair
                    </button>
                </div>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "center",
                        gap: "24px",
                        flexWrap: "wrap",
                    }}
                >
                    <div style={cardStyle}>
                        <div style={{ display: "inline-flex", padding: "7px 11px", borderRadius: "999px", background: "rgba(68, 167, 255, 0.12)", color: "#225ca8", fontSize: "12px", fontWeight: 700, marginBottom: "16px" }}>
                            Cadastro e organização
                        </div>
                        <h2 style={{ fontSize: "34px", lineHeight: 1, marginBottom: "14px" }}>Gerenciar filhos</h2>
                        <p style={{ color: "var(--muted)", lineHeight: 1.6, marginBottom: "22px" }}>Cadastre novos filhos, revise os nomes registrados e remova quem não fizer mais parte do grupo.</p>
                        <button onClick={onGerenciarFilhos}>Abrir gerenciamento</button>
                    </div>

                    <div style={cardStyle}>
                        <div style={{ display: "inline-flex", padding: "7px 11px", borderRadius: "999px", background: "rgba(23, 114, 69, 0.12)", color: "var(--success)", fontSize: "12px", fontWeight: 700, marginBottom: "16px" }}>
                            Saldos, lançamentos e relatórios
                        </div>
                        <h2 style={{ fontSize: "34px", lineHeight: 1, marginBottom: "14px" }}>Controle de finanças</h2>
                        <p style={{ color: "var(--muted)", lineHeight: 1.6, marginBottom: "22px" }}>Acompanhe saldos, filtre o histórico e lance créditos ou débitos para cada filho.</p>
                        <button onClick={onControleFinancas}>Abrir painel financeiro</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
