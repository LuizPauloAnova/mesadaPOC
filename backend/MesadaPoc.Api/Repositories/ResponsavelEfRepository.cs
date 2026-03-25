using MesadaPoc.Api.Data;
using MesadaPoc.Api.Models;

namespace MesadaPoc.Api.Repositories;

public class ResponsavelEfRepository : IResponsavelRepository
{
    private readonly AppDbContext _context;

    public ResponsavelEfRepository(AppDbContext context)
    {
        _context = context;
    }

    public Responsavel Adicionar(Responsavel responsavel)
    {
        _context.Responsaveis.Add(responsavel);
        _context.SaveChanges();
        return responsavel;
    }

    public Responsavel? BuscarPorEmail(string email)
    {
        return _context.Responsaveis.FirstOrDefault(x => x.Email == email);
    }

    public Responsavel? BuscarPorId(int id)
    {
        return _context.Responsaveis.FirstOrDefault(x => x.Id == id);
    }

    public bool ExistePorEmail(string email)
    {
        return _context.Responsaveis.Any(x => x.Email == email);
    }

    public void Atualizar(Responsavel responsavel)
    {
        _context.Responsaveis.Update(responsavel);
        _context.SaveChanges();
    }
}
