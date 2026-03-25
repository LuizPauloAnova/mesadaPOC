using MesadaPoc.Api.Models;
using MesadaPoc.Api.Repositories;

namespace MesadaPoc.Api.Services;

public class AuthService
{
    private readonly IResponsavelRepository _responsavelRepository;
    private readonly PasswordService _passwordService;

    public AuthService(IResponsavelRepository responsavelRepository, PasswordService passwordService)
    {
        _responsavelRepository = responsavelRepository;
        _passwordService = passwordService;
    }

    public ResponsavelDto Registrar(AuthRegisterDto dto)
    {
        var nome = dto.Nome.Trim();
        var email = dto.Email.Trim().ToLowerInvariant();

        if (string.IsNullOrWhiteSpace(nome))
            throw new Exception("Nome e obrigatorio.");

        if (string.IsNullOrWhiteSpace(email))
            throw new Exception("Email e obrigatorio.");

        if (string.IsNullOrWhiteSpace(dto.Senha))
            throw new Exception("Senha e obrigatoria.");

        if (_responsavelRepository.ExistePorEmail(email))
            throw new Exception("Ja existe um responsavel com esse email.");

        var responsavel = _responsavelRepository.Adicionar(new Responsavel
        {
            Nome = nome,
            Email = email,
            Senha = _passwordService.Hash(dto.Senha),
        });

        return ParaDto(responsavel);
    }

    public ResponsavelDto Login(AuthLoginDto dto)
    {
        var email = dto.Email.Trim().ToLowerInvariant();
        var responsavel = _responsavelRepository.BuscarPorEmail(email);

        if (responsavel is null)
            throw new Exception("Email ou senha invalidos.");

        var senhaCorreta = _passwordService.EhHash(responsavel.Senha)
            ? _passwordService.Verificar(dto.Senha, responsavel.Senha)
            : responsavel.Senha == dto.Senha;

        if (!senhaCorreta)
            throw new Exception("Email ou senha invalidos.");

        if (!_passwordService.EhHash(responsavel.Senha))
        {
            responsavel.Senha = _passwordService.Hash(dto.Senha);
            _responsavelRepository.Atualizar(responsavel);
        }

        return ParaDto(responsavel);
    }

    public ResponsavelDto ObterPorId(int id)
    {
        var responsavel = _responsavelRepository.BuscarPorId(id) ?? throw new Exception("Responsavel nao encontrado.");
        return ParaDto(responsavel);
    }

    private static ResponsavelDto ParaDto(Responsavel responsavel)
    {
        return new ResponsavelDto
        {
            Id = responsavel.Id,
            Nome = responsavel.Nome,
            Email = responsavel.Email,
        };
    }
}
