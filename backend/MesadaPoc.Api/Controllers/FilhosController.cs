using MesadaPoc.Api.Models;
using MesadaPoc.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace MesadaPoc.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FilhosController : ControllerBase
{
    private readonly FilhoService _filhoService;

    public FilhosController(FilhoService filhoService)
    {
        _filhoService = filhoService;
    }

    private int ObterResponsavelId()
    {
        if (!Request.Headers.TryGetValue("x-responsavel-id", out var header) || !int.TryParse(header, out var responsavelId))
            throw new Exception("Responsavel nao autenticado.");

        return responsavelId;
    }

    [HttpGet]
    public ActionResult<List<Filho>> Get()
    {
        try
        {
            return Ok(_filhoService.Listar(ObterResponsavelId()));
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiError { Message = ex.Message });
        }
    }

    [HttpPost]
    public ActionResult<Filho> Post([FromBody] FilhoCreateDto dto)
    {
        try
        {
            var filho = _filhoService.Criar(ObterResponsavelId(), dto);
            return Ok(filho);
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiError
            {
                Message = ex.Message
            });
        }
    }

    [HttpDelete("{id:int}")]
    public IActionResult Delete(int id)
    {
        try
        {
            _filhoService.Remover(ObterResponsavelId(), id);
            return NoContent();
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiError
            {
                Message = ex.Message
            });
        }
    }
}
