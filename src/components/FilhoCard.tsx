type FilhoCardProps = {
    nome: string;
    saldo: number;
};

export function FilhoCard({ nome, saldo }: FilhoCardProps) {
    return (
        <div
            style={{
                border: "1px solid var(--border)",
                padding: "18px",
                marginBottom: "14px",
                borderRadius: "22px",
                background: "linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(246,249,255,0.88) 100%)",
            }}
        >
            <div style={{ display: "inline-flex", padding: "6px 10px", borderRadius: "999px", background: "var(--brand-soft)", color: "var(--brand-deep)", fontWeight: 700, fontSize: "12px", marginBottom: "12px" }}>
                Perfil do filho
            </div>
            <h2 style={{ fontSize: "34px", marginBottom: "12px", lineHeight: 1 }}>{nome}</h2>
            <p style={{ marginBottom: 0, fontSize: "18px", color: "var(--muted)" }}>
                Saldo:{" "}
                <strong style={{ color: saldo >= 0 ? "var(--success)" : "var(--danger)" }}>
                    R$ {saldo}
                </strong>
            </p>
        </div>
    );
}
