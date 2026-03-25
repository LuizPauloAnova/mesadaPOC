using MesadaPoc.Api.Models;

namespace MesadaPoc.Api.Repositories;

public interface IResponsavelRepository
{
    Responsavel Adicionar(Responsavel responsavel);
    Responsavel? BuscarPorEmail(string email);
    Responsavel? BuscarPorId(int id);
    bool ExistePorEmail(string email);
    void Atualizar(Responsavel responsavel);
}
