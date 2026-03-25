import { apiClient } from "./apiClient";
import type { LoginDTO, RegisterDTO, Responsavel } from "../types/responsavel";

export const authService = {
    async login(dados: LoginDTO): Promise<Responsavel> {
        return apiClient.post<Responsavel>("/auth/login", dados, false);
    },

    async register(dados: RegisterDTO): Promise<Responsavel> {
        return apiClient.post<Responsavel>("/auth/register", dados, false);
    },

    async me(): Promise<Responsavel> {
        return apiClient.get<Responsavel>("/auth/me");
    },
};
