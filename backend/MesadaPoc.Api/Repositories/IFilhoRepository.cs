using MesadaPoc.Api.Models;

namespace MesadaPoc.Api.Repositories;

public interface IFilhoRepository
{
    List<Filho> Listar(int responsavelId);
    Filho Adicionar(Filho filho);
    Filho? BuscarPorId(int responsavelId, int id);
    bool Existe(int responsavelId, int id);
    bool ExistePorNome(int responsavelId, string nome);
    void Remover(Filho filho);
}
