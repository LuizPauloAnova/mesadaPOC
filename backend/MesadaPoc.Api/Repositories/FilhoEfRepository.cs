using MesadaPoc.Api.Data;
using MesadaPoc.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace MesadaPoc.Api.Repositories;

public class FilhoEfRepository : IFilhoRepository
{
    private readonly AppDbContext _context;

    public FilhoEfRepository(AppDbContext context)
    {
        _context = context;
    }

    public List<Filho> Listar(int responsavelId)
    {
        return _context.Filhos
            .Where(x => x.ResponsavelId == responsavelId)
            .OrderBy(x => x.Nome)
            .ToList();
    }

    public Filho Adicionar(Filho filho)
    {
        _context.Filhos.Add(filho);
        _context.SaveChanges();
        return filho;
    }

    public Filho? BuscarPorId(int responsavelId, int id)
    {
        return _context.Filhos
            .Include(x => x.Lancamentos)
            .FirstOrDefault(x => x.ResponsavelId == responsavelId && x.Id == id);
    }

    public bool Existe(int responsavelId, int id)
    {
        return _context.Filhos.Any(x => x.ResponsavelId == responsavelId && x.Id == id);
    }

    public bool ExistePorNome(int responsavelId, string nome)
    {
        return _context.Filhos.Any(x => x.ResponsavelId == responsavelId && x.Nome == nome);
    }

    public void Remover(Filho filho)
    {
        _context.Filhos.Remove(filho);
        _context.SaveChanges();
    }
}
