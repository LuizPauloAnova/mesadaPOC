const BASE_URL = "http://localhost:5210/api";
const RESPONSAVEL_STORAGE_KEY = "responsavel_logado";

let responsavelIdAtual: number | null = (() => {
    const salvo = localStorage.getItem(RESPONSAVEL_STORAGE_KEY);
    return salvo ? Number(salvo) : null;
})();

async function obterMensagemErro(response: Response, fallback: string): Promise<string> {
    const contentType = response.headers.get("Content-Type");

    if (contentType?.includes("application/json")) {
        const data = await response.json();

        if (data && typeof data.message === "string") {
            return data.message;
        }
    }

    const texto = await response.text();
    return texto || fallback;
}

export const apiClient = {
    setResponsavelId(id: number | null) {
        responsavelIdAtual = id;

        if (id === null) {
            localStorage.removeItem(RESPONSAVEL_STORAGE_KEY);
            return;
        }

        localStorage.setItem(RESPONSAVEL_STORAGE_KEY, String(id));
    },

    getResponsavelId() {
        return responsavelIdAtual;
    },

    async get<T>(url: string): Promise<T> {
        const response = await fetch(`${BASE_URL}${url}`, {
            headers: responsavelIdAtual !== null ? { "x-responsavel-id": String(responsavelIdAtual) } : undefined,
        });

        if (!response.ok) {
            throw new Error(await obterMensagemErro(response, "Erro na requisicao GET"));
        }

        return response.json();
    },

    async post<T>(url: string, body: unknown, usarAuth = true): Promise<T> {
        const response = await fetch(`${BASE_URL}${url}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(usarAuth && responsavelIdAtual !== null ? { "x-responsavel-id": String(responsavelIdAtual) } : {}),
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            throw new Error(await obterMensagemErro(response, "Erro na requisicao POST"));
        }

        return response.json();
    },

    async delete(url: string): Promise<void> {
        const response = await fetch(`${BASE_URL}${url}`, {
            method: "DELETE",
            headers: responsavelIdAtual !== null ? { "x-responsavel-id": String(responsavelIdAtual) } : undefined,
        });

        if (!response.ok) {
            throw new Error(await obterMensagemErro(response, "Erro na requisicao DELETE"));
        }
    },
};
