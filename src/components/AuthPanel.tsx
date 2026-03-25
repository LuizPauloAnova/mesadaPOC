import { useState } from "react";

type AuthPanelProps = {
    onLogin: (email: string, senha: string) => Promise<void>;
    onRegister: (nome: string, email: string, senha: string) => Promise<void>;
};

export function AuthPanel({ onLogin, onRegister }: AuthPanelProps) {
    const [modo, setModo] = useState<"login" | "cadastro">("login");
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleSubmit() {
        if (!email.trim() || !senha.trim() || (modo === "cadastro" && !nome.trim())) {
            alert("Preencha os campos obrigatórios.");
            return;
        }

        setCarregando(true);

        try {
            if (modo === "login") {
                await onLogin(email, senha);
            } else {
                await onRegister(nome, email, senha);
            }
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
            <div
                style={{
                    width: "100%",
                    maxWidth: "480px",
                    border: "1px solid var(--border)",
                    borderRadius: "28px",
                    padding: "30px",
                    background: "var(--surface)",
                    backdropFilter: "blur(14px)",
                    boxShadow: "var(--shadow)",
                }}
            >
                <div style={{ display: "inline-flex", padding: "8px 12px", borderRadius: "999px", background: "var(--brand-soft)", color: "var(--brand-deep)", fontSize: "13px", fontWeight: 700, marginBottom: "16px" }}>
                    POC de aprendizado
                </div>
                <h1 style={{ marginTop: 0, fontSize: "42px", lineHeight: 1, marginBottom: "12px" }}>Gerenciador de Mesada</h1>
                <p style={{ color: "var(--muted)", fontSize: "16px", lineHeight: 1.5 }}>
                    {modo === "login" ? "Entre para acessar seus filhos e lançamentos." : "Crie um responsável para começar."}
                </p>

                {modo === "cadastro" && (
                    <div style={{ marginBottom: "12px" }}>
                        <label style={{ display: "block", marginBottom: "6px", fontWeight: 700 }}>Nome</label>
                        <input style={{ width: "100%" }} value={nome} onChange={(e) => setNome(e.target.value)} disabled={carregando} />
                    </div>
                )}

                <div style={{ marginBottom: "12px" }}>
                    <label style={{ display: "block", marginBottom: "6px", fontWeight: 700 }}>Email</label>
                    <input style={{ width: "100%" }} value={email} onChange={(e) => setEmail(e.target.value)} disabled={carregando} />
                </div>

                <div style={{ marginBottom: "16px" }}>
                    <label style={{ display: "block", marginBottom: "6px", fontWeight: 700 }}>Senha</label>
                    <input type="password" style={{ width: "100%" }} value={senha} onChange={(e) => setSenha(e.target.value)} disabled={carregando} />
                </div>

                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "22px" }}>
                    <button onClick={() => void handleSubmit()} disabled={carregando}>
                        {modo === "login" ? "Entrar" : "Cadastrar"}
                    </button>
                    <button
                        onClick={() => setModo(modo === "login" ? "cadastro" : "login")}
                        disabled={carregando}
                        style={{ background: "var(--surface-strong)", color: "var(--brand-deep)" }}
                    >
                        {modo === "login" ? "Criar conta" : "Já tenho conta"}
                    </button>
                </div>
            </div>
        </div>
    );
}
