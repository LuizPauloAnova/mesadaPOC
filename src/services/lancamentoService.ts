import { apiClient } from "./apiClient";
import type { CriarLancamentoDTO, LancamentoDTO } from "../types/lancamento";

const STORAGE_KEY = "lancamentos";
const USAR_API = true;

export const lancamentoService = {
    async listar(): Promise<LancamentoDTO[]> {
        if (USAR_API) {
            return apiClient.get<LancamentoDTO[]>("/lancamentos");
        }

        const dados = localStorage.getItem(STORAGE_KEY);
        return dados ? JSON.parse(dados) : [];
    },

    async criar(lancamento: CriarLancamentoDTO): Promise<LancamentoDTO> {
        if (USAR_API) {
            return apiClient.post<LancamentoDTO>("/lancamentos", lancamento);
        }

        const lista = await this.listar();
        const novoLancamento: LancamentoDTO = {
            id: Date.now(),
            ...lancamento,
        };
        lista.push(novoLancamento);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
        return novoLancamento;
    },

    async limpar(): Promise<void> {
        if (USAR_API) {
            await apiClient.delete("/lancamentos");
            return;
        }

        localStorage.removeItem(STORAGE_KEY);
    },
};
