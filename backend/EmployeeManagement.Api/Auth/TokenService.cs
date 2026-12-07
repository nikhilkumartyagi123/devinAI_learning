using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace EmployeeManagement.Api.Auth;

public class TokenService(IOptions<AuthOptions> options, IPasswordHasher<AuthUser> hasher, TimeProvider clock)
{
    // Verified against when the username is unknown so response time doesn't reveal which usernames exist.
    private static readonly string DummyHash = new PasswordHasher<AuthUser>().HashPassword(new AuthUser(), "not-a-real-password");

    public AuthUser? ValidateCredentials(string username, string password)
    {
        var user = options.Value.Users.FirstOrDefault(u =>
            string.Equals(u.Username, username, StringComparison.OrdinalIgnoreCase));

        var result = hasher.VerifyHashedPassword(user ?? new AuthUser(), user?.PasswordHash ?? DummyHash, password);
        return user is not null && result != PasswordVerificationResult.Failed ? user : null;
    }

    public (string Token, DateTimeOffset ExpiresAt) CreateToken(AuthUser user)
    {
        var jwt = options.Value.Jwt;
        var now = clock.GetUtcNow();
        var expiresAt = now.AddMinutes(jwt.TokenLifetimeMinutes);

        var token = new JwtSecurityToken(
            issuer: jwt.Issuer,
            audience: jwt.Audience,
            claims:
            [
                new Claim(JwtRegisteredClaimNames.Sub, user.Username),
                new Claim(JwtRegisteredClaimNames.UniqueName, user.Username),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            ],
            notBefore: now.UtcDateTime,
            expires: expiresAt.UtcDateTime,
            signingCredentials: new SigningCredentials(CreateSigningKey(jwt.SigningKey), SecurityAlgorithms.HmacSha256));

        return (new JwtSecurityTokenHandler().WriteToken(token), expiresAt);
    }

    public static SymmetricSecurityKey CreateSigningKey(string signingKey) => new(Encoding.UTF8.GetBytes(signingKey));
}
