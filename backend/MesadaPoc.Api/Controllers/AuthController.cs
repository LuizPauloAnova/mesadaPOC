using MesadaPoc.Api.Models;
using MesadaPoc.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace MesadaPoc.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;

    public AuthController(AuthService authService)
    {
        _authService = authService;
    }

    private int ObterResponsavelId()
    {
        var valorHeader = Request.Headers["x-responsavel-id"].FirstOrDefault();

        if (!int.TryParse(valorHeader, out var responsavelId))
            throw new Exception("Responsavel nao informado.");

        return responsavelId;
    }

    [HttpPost("register")]
    public ActionResult<ResponsavelDto> Register([FromBody] AuthRegisterDto dto)
    {
        try
        {
            return Ok(_authService.Registrar(dto));
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiError { Message = ex.Message });
        }
    }

    [HttpPost("login")]
    public ActionResult<ResponsavelDto> Login([FromBody] AuthLoginDto dto)
    {
        try
        {
            return Ok(_authService.Login(dto));
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiError { Message = ex.Message });
        }
    }

    [HttpGet("me")]
    public ActionResult<ResponsavelDto> Me()
    {
        try
        {
            var responsavelId = ObterResponsavelId();
            return Ok(_authService.ObterPorId(responsavelId));
        }
        catch (Exception ex)
        {
            return BadRequest(new ApiError { Message = ex.Message });
        }
    }
}
