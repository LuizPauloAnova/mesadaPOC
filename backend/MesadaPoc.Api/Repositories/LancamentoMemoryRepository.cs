using MesadaPoc.Api.Models;

namespace MesadaPoc.Api.Repositories;

public class LancamentoMemoryRepository : ILancamentoRepository
{
    private readonly List<Lancamento> _lancamentos = new();

    public List<Lancamento> Listar(int responsavelId)
    {
        return _lancamentos
            .Where(x => x.Filho?.ResponsavelId == responsavelId)
            .ToList();
    }

    public void Adicionar(Lancamento lancamento)
    {
        _lancamentos.Add(lancamento);
    }

    public void Limpar(int responsavelId)
    {
        _lancamentos.RemoveAll(x => x.Filho?.ResponsavelId == responsavelId);
    }
}
