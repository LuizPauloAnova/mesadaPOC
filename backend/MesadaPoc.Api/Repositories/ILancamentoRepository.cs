using MesadaPoc.Api.Models;

namespace MesadaPoc.Api.Repositories;

public interface ILancamentoRepository
{
    List<Lancamento> Listar(int responsavelId);
    void Adicionar(Lancamento lancamento);
    void Limpar(int responsavelId);
}
