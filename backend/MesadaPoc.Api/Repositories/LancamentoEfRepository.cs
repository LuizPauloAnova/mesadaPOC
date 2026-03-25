using MesadaPoc.Api.Data;
using MesadaPoc.Api.Models;

namespace MesadaPoc.Api.Repositories;

public class LancamentoEfRepository : ILancamentoRepository
{
    private readonly AppDbContext _context;

    public LancamentoEfRepository(AppDbContext context)
    {
        _context = context;
    }

    public List<Lancamento> Listar(int responsavelId)
    {
        return _context.Lancamentos
            .Where(x => x.Filho != null && x.Filho.ResponsavelId == responsavelId)
            .ToList();
    }

    public void Adicionar(Lancamento lancamento)
    {
        _context.Lancamentos.Add(lancamento);
        _context.SaveChanges();
    }

    public void Limpar(int responsavelId)
    {
        var lancamentos = _context.Lancamentos
            .Where(x => x.Filho != null && x.Filho.ResponsavelId == responsavelId);

        _context.Lancamentos.RemoveRange(lancamentos);
        _context.SaveChanges();
    }
}
