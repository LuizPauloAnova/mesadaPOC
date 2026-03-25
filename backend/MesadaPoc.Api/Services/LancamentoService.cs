using MesadaPoc.Api.Models;
using MesadaPoc.Api.Repositories;

namespace MesadaPoc.Api.Services;

public class LancamentoService
{
    private readonly ILancamentoRepository _lancamentoRepository;
    private readonly IFilhoRepository _filhoRepository;
    private static readonly string[] CategoriasValidas = ["mesada", "gasto", "bonus", "ajuste"];

    public LancamentoService(ILancamentoRepository lancamentoRepository, IFilhoRepository filhoRepository)
    {
        _lancamentoRepository = lancamentoRepository;
        _filhoRepository = filhoRepository;
    }

    public List<Lancamento> Listar(int responsavelId)
    {
        return _lancamentoRepository.Listar(responsavelId);
    }

    public Lancamento Criar(int responsavelId, LancamentoCreateDto dto)
    {
        if (!_filhoRepository.Existe(responsavelId, dto.FilhoId))
            throw new Exception("Filho nao encontrado.");

        if (dto.Tipo != "credito" && dto.Tipo != "debito")
            throw new Exception("Tipo invalido.");

        if (!CategoriasValidas.Contains(dto.Categoria))
            throw new Exception("Categoria invalida.");

        if (dto.Valor <= 0)
            throw new Exception("Valor deve ser maior que zero.");

        if (dto.Tipo == "debito")
        {
            var lancamentos = _lancamentoRepository.Listar(responsavelId);
            var saldoAtual = lancamentos
                .Where(x => x.FilhoId == dto.FilhoId)
                .Sum(x => x.Tipo == "credito" ? x.Valor : -x.Valor);

            if (saldoAtual < dto.Valor)
                throw new Exception("Saldo insuficiente.");
        }

        var lancamento = new Lancamento
        {
            FilhoId = dto.FilhoId,
            Valor = dto.Valor,
            Tipo = dto.Tipo,
            Categoria = dto.Categoria,
            Motivo = dto.Motivo,
            Data = dto.Data
        };

        _lancamentoRepository.Adicionar(lancamento);
        return lancamento;
    }

    public void Limpar(int responsavelId)
    {
        _lancamentoRepository.Limpar(responsavelId);
    }
}
