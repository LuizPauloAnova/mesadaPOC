using MesadaPoc.Api.Models;
using MesadaPoc.Api.Repositories;

namespace MesadaPoc.Api.Services;

public class FilhoService
{
    private readonly IFilhoRepository _filhoRepository;

    public FilhoService(IFilhoRepository filhoRepository)
    {
        _filhoRepository = filhoRepository;
    }

    public List<Filho> Listar(int responsavelId)
    {
        return _filhoRepository.Listar(responsavelId);
    }

    public Filho Criar(int responsavelId, FilhoCreateDto dto)
    {
        var nome = dto.Nome.Trim();

        if (string.IsNullOrWhiteSpace(nome))
            throw new Exception("Nome do filho e obrigatorio.");

        if (_filhoRepository.ExistePorNome(responsavelId, nome))
            throw new Exception("Ja existe um filho cadastrado com esse nome.");

        if (dto.MesadaPadrao <= 0)
            throw new Exception("A mesada padrao deve ser maior que zero.");

        var filho = new Filho
        {
            ResponsavelId = responsavelId,
            Nome = nome,
            MesadaPadrao = dto.MesadaPadrao,
        };

        return _filhoRepository.Adicionar(filho);
    }

    public void Remover(int responsavelId, int id)
    {
        var filho = _filhoRepository.BuscarPorId(responsavelId, id);

        if (filho is null)
            throw new Exception("Filho nao encontrado.");

        _filhoRepository.Remover(filho);
    }
}
