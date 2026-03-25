using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MesadaPoc.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddMesadaPadraoToFilhos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<decimal>(
                name: "MesadaPadrao",
                table: "Filhos",
                type: "decimal(10,2)",
                nullable: false,
                defaultValue: 0m);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "MesadaPadrao",
                table: "Filhos");
        }
    }
}
