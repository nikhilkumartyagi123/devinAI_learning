using System.ComponentModel.DataAnnotations;

namespace EmployeeManagement.Api.Auth;

public class AuthOptions
{
    public const string SectionName = "Auth";

    [Required]
    public JwtSettings Jwt { get; set; } = new();

    [MinLength(1, ErrorMessage = "Configure at least one user under Auth:Users.")]
    public List<AuthUser> Users { get; set; } = [];
}

public class JwtSettings
{
    [Required]
    public string Issuer { get; set; } = "EmployeeManagement.Api";

    [Required]
    public string Audience { get; set; } = "EmployeeManagement.Frontend";

    [Required, MinLength(32, ErrorMessage = "Auth:Jwt:SigningKey must be at least 32 characters.")]
    public string SigningKey { get; set; } = string.Empty;

    [Range(1, 24 * 60)]
    public int TokenLifetimeMinutes { get; set; } = 480;
}

public class AuthUser
{
    [Required]
    public string Username { get; set; } = string.Empty;

    /// <summary>Hash produced by <c>dotnet run -- hash-password &lt;password&gt;</c>.</summary>
    [Required]
    public string PasswordHash { get; set; } = string.Empty;
}
