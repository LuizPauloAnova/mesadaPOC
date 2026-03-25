import { apiClient } from "./apiClient";
import type { CriarFilhoDTO, Filho } from "../types/filho";

export const filhoService = {
    async listar(): Promise<Filho[]> {
        return apiClient.get<Filho[]>("/filhos");
    },

    async criar(filho: CriarFilhoDTO): Promise<Filho> {
        return apiClient.post<Filho>("/filhos", filho);
    },

    async remover(id: number): Promise<void> {
        await apiClient.delete(`/filhos/${id}`);
    },
};
