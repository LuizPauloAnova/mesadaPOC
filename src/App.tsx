import { useEffect, useState } from "react";
import { AuthPanel } from "./components/AuthPanel";
import { AdminPage } from "./pages/Admin";
import { authService } from "./services/authService";
import { apiClient } from "./services/apiClient";
import type { Responsavel } from "./types/responsavel";

function App() {
    const [responsavel, setResponsavel] = useState<Responsavel | null>(null);
    const [carregandoSessao, setCarregandoSessao] = useState(() => apiClient.getResponsavelId() !== null);

    useEffect(() => {
        async function restaurarSessao() {
            if (apiClient.getResponsavelId() === null) {
                setCarregandoSessao(false);
                return;
            }

            try {
                const dados = await authService.me();
                setResponsavel(dados);
            } catch {
                apiClient.setResponsavelId(null);
                setResponsavel(null);
            } finally {
                setCarregandoSessao(false);
            }
        }

        void restaurarSessao();
    }, []);

    async function handleLogin(email: string, senha: string) {
        const dados = await authService.login({ email, senha });
        apiClient.setResponsavelId(dados.id);
        setResponsavel(dados);
    }

    async function handleRegister(nome: string, email: string, senha: string) {
        const dados = await authService.register({ nome, email, senha });
        apiClient.setResponsavelId(dados.id);
        setResponsavel(dados);
    }

    function handleLogout() {
        apiClient.setResponsavelId(null);
        setResponsavel(null);
        setCarregandoSessao(false);
    }

    if (carregandoSessao) {
        return (
            <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
                Carregando sessao...
            </div>
        );
    }

    if (!responsavel && apiClient.getResponsavelId() === null) {
        return <AuthPanel onLogin={handleLogin} onRegister={handleRegister} />;
    }

    return <AdminPage responsavel={responsavel} onLogout={handleLogout} />;
}

export default App;
