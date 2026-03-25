export type Responsavel = {
    id: number;
    nome: string;
    email: string;
};

export type LoginDTO = {
    email: string;
    senha: string;
};

export type RegisterDTO = {
    nome: string;
    email: string;
    senha: string;
};
