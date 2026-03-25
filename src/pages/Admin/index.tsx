import { useEffect, useState } from "react";
import { AdminFinanceiroPanel } from "../../components/AdminFinanceiroPanel";
import { AdminFilhosPanel } from "../../components/AdminFilhosPanel";
import { AdminMenu } from "../../components/AdminMenu";
import { filhoService } from "../../services/filhoService";
import type { Filho } from "../../types/filho";
import type { Responsavel } from "../../types/responsavel";

type AdminView = "menu" | "filhos" | "financas";

type AdminPageProps = {
    responsavel: Responsavel | null;
    onLogout: () => void;
};

export function AdminPage({ responsavel, onLogout }: AdminPageProps) {
    const [view, setView] = useState<AdminView>("menu");
    const [filhos, setFilhos] = useState<Filho[]>([]);
    const [carregandoFilhos, setCarregandoFilhos] = useState(false);

    async function carregarFilhos() {
        setCarregandoFilhos(true);

        try {
            const dados = await filhoService.listar();
            setFilhos(dados);
        } catch (error) {
            const mensagem = error instanceof Error ? error.message : "Erro ao carregar filhos.";
            alert(mensagem);
        } finally {
            setCarregandoFilhos(false);
        }
    }

    useEffect(() => {
        void carregarFilhos();
    }, []);

    async function adicionarFilho(nome: string, mesadaPadrao: number) {
        setCarregandoFilhos(true);

        try {
            const filhoCriado = await filhoService.criar({ nome, mesadaPadrao });
            setFilhos((prev) => [...prev, filhoCriado].sort((a, b) => a.nome.localeCompare(b.nome)));
        } catch (error) {
            const mensagem = error instanceof Error ? error.message : "Erro ao adicionar filho.";
            alert(mensagem);
        } finally {
            setCarregandoFilhos(false);
        }
    }

    async function removerFilho(id: number) {
        setCarregandoFilhos(true);

        try {
            await filhoService.remover(id);
            setFilhos((prev) => prev.filter((filho) => filho.id !== id));
        } catch (error) {
            const mensagem = error instanceof Error ? error.message : "Erro ao remover filho.";
            alert(mensagem);
        } finally {
            setCarregandoFilhos(false);
        }
    }

    if (view === "filhos") {
        return (
            <AdminFilhosPanel
                filhos={filhos}
                responsavel={responsavel}
                onVoltar={() => setView("menu")}
                onAdicionarFilho={adicionarFilho}
                onRemoverFilho={removerFilho}
                carregando={carregandoFilhos}
                onLogout={onLogout}
            />
        );
    }

    if (view === "financas") {
        return <AdminFinanceiroPanel filhos={filhos} onVoltar={() => setView("menu")} responsavel={responsavel} onLogout={onLogout} />;
    }

    return (
        <AdminMenu
            responsavel={responsavel}
            onGerenciarFilhos={() => setView("filhos")}
            onControleFinancas={() => setView("financas")}
            onLogout={onLogout}
        />
    );
}
