using System.ComponentModel.DataAnnotations;

namespace EmployeeManagement.Api.Dtos;

public class LoginRequest
{
    [Required]
    public string Username { get; set; } = string.Empty;

    [Required]
    public string Password { get; set; } = string.Empty;
}

public record LoginResponse(string Token, DateTimeOffset ExpiresAt, string Username);

public record CurrentUserDto(string Username);
