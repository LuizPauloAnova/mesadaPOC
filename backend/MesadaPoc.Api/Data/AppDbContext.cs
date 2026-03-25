using MesadaPoc.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace MesadaPoc.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Responsavel> Responsaveis => Set<Responsavel>();
    public DbSet<Filho> Filhos => Set<Filho>();
    public DbSet<Lancamento> Lancamentos => Set<Lancamento>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Responsavel>()
            .Property(x => x.Nome)
            .HasMaxLength(120);

        modelBuilder.Entity<Responsavel>()
            .Property(x => x.Email)
            .HasMaxLength(180);

        modelBuilder.Entity<Responsavel>()
            .HasIndex(x => x.Email)
            .IsUnique();

        modelBuilder.Entity<Filho>()
            .Property(x => x.Nome)
            .HasMaxLength(120);

        modelBuilder.Entity<Filho>()
            .Property(x => x.MesadaPadrao)
            .HasColumnType("decimal(10,2)");

        modelBuilder.Entity<Lancamento>()
            .Property(x => x.Valor)
            .HasColumnType("decimal(10,2)");

        modelBuilder.Entity<Lancamento>()
            .Property(x => x.Categoria)
            .HasMaxLength(40);

        modelBuilder.Entity<Lancamento>()
            .HasOne(x => x.Filho)
            .WithMany(x => x.Lancamentos)
            .HasForeignKey(x => x.FilhoId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Filho>()
            .HasOne(x => x.Responsavel)
            .WithMany(x => x.Filhos)
            .HasForeignKey(x => x.ResponsavelId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
