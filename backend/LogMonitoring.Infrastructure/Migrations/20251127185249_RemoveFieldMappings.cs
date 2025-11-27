using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LogMonitoring.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RemoveFieldMappings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "LogSources",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ProjectName = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    EncryptedConnectionString = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CreatedBy = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LogSources", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_LogSources_CreatedAt",
                table: "LogSources",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_LogSources_CreatedBy",
                table: "LogSources",
                column: "CreatedBy");

            migrationBuilder.CreateIndex(
                name: "IX_LogSources_ProjectName",
                table: "LogSources",
                column: "ProjectName",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "LogSources");
        }
    }
}
