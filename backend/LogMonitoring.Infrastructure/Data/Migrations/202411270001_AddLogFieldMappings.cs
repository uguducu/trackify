using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LogMonitoring.Infrastructure.Data.Migrations;

public partial class AddLogFieldMappings : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "FieldMapping_Timestamp",
            table: "LogSources",
            type: "nvarchar(255)",
            maxLength: 255,
            nullable: false,
            defaultValue: "timestamp");

        migrationBuilder.AddColumn<string>(
            name: "FieldMapping_Level",
            table: "LogSources",
            type: "nvarchar(255)",
            maxLength: 255,
            nullable: false,
            defaultValue: "level");

        migrationBuilder.AddColumn<string>(
            name: "FieldMapping_Message",
            table: "LogSources",
            type: "nvarchar(255)",
            maxLength: 255,
            nullable: false,
            defaultValue: "message");

        migrationBuilder.AddColumn<string>(
            name: "FieldMapping_Logger",
            table: "LogSources",
            type: "nvarchar(255)",
            maxLength: 255,
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "FieldMapping_User",
            table: "LogSources",
            type: "nvarchar(255)",
            maxLength: 255,
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "FieldMapping_IP",
            table: "LogSources",
            type: "nvarchar(255)",
            maxLength: 255,
            nullable: true);

        migrationBuilder.AddColumn<string>(
            name: "FieldMapping_Technology",
            table: "LogSources",
            type: "nvarchar(255)",
            maxLength: 255,
            nullable: false,
            defaultValue: "technology");

        migrationBuilder.AddColumn<string>(
            name: "FieldMapping_Title",
            table: "LogSources",
            type: "nvarchar(255)",
            maxLength: 255,
            nullable: false,
            defaultValue: "title");

        migrationBuilder.AddColumn<string>(
            name: "FieldMapping_Description",
            table: "LogSources",
            type: "nvarchar(255)",
            maxLength: 255,
            nullable: false,
            defaultValue: "description");

        migrationBuilder.AddColumn<string>(
            name: "FieldMapping_Duration",
            table: "LogSources",
            type: "nvarchar(255)",
            maxLength: 255,
            nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "FieldMapping_Timestamp",
            table: "LogSources");

        migrationBuilder.DropColumn(
            name: "FieldMapping_Level",
            table: "LogSources");

        migrationBuilder.DropColumn(
            name: "FieldMapping_Message",
            table: "LogSources");

        migrationBuilder.DropColumn(
            name: "FieldMapping_Logger",
            table: "LogSources");

        migrationBuilder.DropColumn(
            name: "FieldMapping_User",
            table: "LogSources");

        migrationBuilder.DropColumn(
            name: "FieldMapping_IP",
            table: "LogSources");

        migrationBuilder.DropColumn(
            name: "FieldMapping_Technology",
            table: "LogSources");

        migrationBuilder.DropColumn(
            name: "FieldMapping_Title",
            table: "LogSources");

        migrationBuilder.DropColumn(
            name: "FieldMapping_Description",
            table: "LogSources");

        migrationBuilder.DropColumn(
            name: "FieldMapping_Duration",
            table: "LogSources");
    }
}
