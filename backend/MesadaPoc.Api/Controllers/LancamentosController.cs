using Microsoft.AspNetCore.Mvc;
using MesadaPoc.Api.Models;
using MesadaPoc.Api.Services;

namespace MesadaPoc.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LancamentosController : ControllerBase
{
    private readonly LancamentoService _lancamentoService;

    public LancamentosController(LancamentoService lancamentoService)
    {
        _lancamentoService = lancamentoService;
    }

    private int ObterResponsavelId()
    {
        if (!Request.Headers.TryGetValue("x-responsavel-id", out var header) || !int.TryParse(header, out var responsavelId))
            throw new Exception("Responsavel nao autenticado.");

        return responsavelId;
    }

    [HttpGet]
    public ActionResult<List<Lancamento>> Get()
    {
        try
        {
            return Ok(_lancamentoService.Listar(ObterResponsavelId()));
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiError { Message = ex.Message });
        }
    }

    [HttpPost]
    public ActionResult<Lancamento> Post([FromBody] LancamentoCreateDto dto)
    {
        try
        {
            var lancamento = _lancamentoService.Criar(ObterResponsavelId(), dto);
            return Ok(lancamento);
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiError
            {
                Message = ex.Message
            });
        }
    }

    [HttpDelete]
    public IActionResult Delete()
    {
        try
        {
            _lancamentoService.Limpar(ObterResponsavelId());
            return NoContent();
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiError { Message = ex.Message });
        }
    }
}
