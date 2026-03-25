using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MesadaPoc.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddFilhos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Filhos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Nome = table.Column<string>(type: "varchar(120)", maxLength: 120, nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Filhos", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateIndex(
                name: "IX_Lancamentos_FilhoId",
                table: "Lancamentos",
                column: "FilhoId");

            migrationBuilder.AddForeignKey(
                name: "FK_Lancamentos_Filhos_FilhoId",
                table: "Lancamentos",
                column: "FilhoId",
                principalTable: "Filhos",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Lancamentos_Filhos_FilhoId",
                table: "Lancamentos");

            migrationBuilder.DropTable(
                name: "Filhos");

            migrationBuilder.DropIndex(
                name: "IX_Lancamentos_FilhoId",
                table: "Lancamentos");
        }
    }
}
