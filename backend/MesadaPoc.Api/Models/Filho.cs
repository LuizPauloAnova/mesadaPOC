namespace MesadaPoc.Api.Models;

public class Filho
{
    public int Id { get; set; }
    public int ResponsavelId { get; set; }
    public Responsavel? Responsavel { get; set; }
    public string Nome { get; set; } = string.Empty;
    public decimal MesadaPadrao { get; set; }
    public List<Lancamento> Lancamentos { get; set; } = new();
}
