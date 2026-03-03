using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace NetflixClone.API.Migrations
{
    /// <inheritdoc />
    public partial class AddContentBackgroundAndCast : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "BackgroundImageUrl",
                table: "Contents",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Cast",
                table: "Contents",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BackgroundImageUrl",
                table: "Contents");

            migrationBuilder.DropColumn(
                name: "Cast",
                table: "Contents");
        }
    }
}
