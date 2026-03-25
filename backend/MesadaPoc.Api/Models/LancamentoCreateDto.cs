namespace MesadaPoc.Api.Models;

public class LancamentoCreateDto
{
    public int FilhoId { get; set; }
    public decimal Valor { get; set; }
    public string Tipo { get; set; } = string.Empty;
    public string Categoria { get; set; } = string.Empty;
    public string Motivo { get; set; } = string.Empty;
    public DateTime Data { get; set; }
}
