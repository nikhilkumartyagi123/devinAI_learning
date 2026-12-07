using System.Security.Claims;
using EmployeeManagement.Api.Auth;
using EmployeeManagement.Api.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace EmployeeManagement.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController(TokenService tokens) : ControllerBase
{
    public const string LoginRateLimitPolicy = "login";

    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting(LoginRateLimitPolicy)]
    public ActionResult<LoginResponse> Login(LoginRequest request)
    {
        var user = tokens.ValidateCredentials(request.Username, request.Password);
        if (user is null)
        {
            return Unauthorized(new ProblemDetails
            {
                Title = "Invalid credentials",
                Detail = "Username or password is incorrect.",
                Status = StatusCodes.Status401Unauthorized,
            });
        }

        var (token, expiresAt) = tokens.CreateToken(user);
        return Ok(new LoginResponse(token, expiresAt, user.Username));
    }

    [HttpGet("me")]
    public ActionResult<CurrentUserDto> Me() =>
        Ok(new CurrentUserDto(User.FindFirstValue(ClaimTypes.Name) ?? User.Identity?.Name ?? string.Empty));
}
