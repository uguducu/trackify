using System.DirectoryServices.Protocols;
using System.Net;
using LogMonitoring.Application.DTOs.Auth;
using LogMonitoring.Application.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Security.Cryptography;

namespace LogMonitoring.Infrastructure.Authentication;

public class AuthenticationService : IAuthenticationService
{
    private readonly IConfiguration _configuration;
    private readonly Dictionary<string, RefreshTokenData> _refreshTokens = new();

    public AuthenticationService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public async Task<LoginResponse?> AuthenticateAsync(string username, string password)
    {
        // Validate with LDAP
        if (!await ValidateLdapCredentials(username, password))
        {
            return null;
        }

        // Generate JWT token
        var token = GenerateJwtToken(username);
        var refreshToken = GenerateRefreshToken();
        
        // Store refresh token
        _refreshTokens[refreshToken] = new RefreshTokenData
        {
            Username = username,
            ExpiresAt = DateTime.UtcNow.AddDays(7)
        };

        return new LoginResponse
        {
            Token = token,
            RefreshToken = refreshToken,
            ExpiresIn = 900, // 15 minutes
            Username = username
        };
    }

    public async Task<LoginResponse?> RefreshTokenAsync(string refreshToken)
    {
        if (!_refreshTokens.TryGetValue(refreshToken, out var tokenData))
        {
            return null;
        }

        if (tokenData.ExpiresAt < DateTime.UtcNow)
        {
            _refreshTokens.Remove(refreshToken);
            return null;
        }

        // Generate new token
        var token = GenerateJwtToken(tokenData.Username);
        var newRefreshToken = GenerateRefreshToken();
        
        // Remove old refresh token and add new one
        _refreshTokens.Remove(refreshToken);
        _refreshTokens[newRefreshToken] = new RefreshTokenData
        {
            Username = tokenData.Username,
            ExpiresAt = DateTime.UtcNow.AddDays(7)
        };

        return new LoginResponse
        {
            Token = token,
            RefreshToken = newRefreshToken,
            ExpiresIn = 900,
            Username = tokenData.Username
        };
    }

    private async Task<bool> ValidateLdapCredentials(string username, string password)
    {
        var ldapHost = _configuration["LDAP:Host"];
        var ldapPort = int.Parse(_configuration["LDAP:Port"] ?? "389");
        var baseDn = _configuration["LDAP:BaseDn"];
        var useSSL = bool.Parse(_configuration["LDAP:UseSSL"] ?? "false");

        // If LDAP is not configured, use demo mode (accept any credentials for testing)
        if (string.IsNullOrEmpty(ldapHost))
        {
            // DEMO MODE: Accept demo/demo for testing
            return username == "demo" && password == "demo";
        }

        try
        {
            using var connection = new LdapConnection(new LdapDirectoryIdentifier(ldapHost, ldapPort));
            
            if (useSSL)
            {
                connection.SessionOptions.SecureSocketLayer = true;
            }

            var userDn = $"CN={username},{baseDn}";
            connection.Credential = new NetworkCredential(userDn, password);
            connection.AuthType = AuthType.Basic;
            
            connection.Bind();
            return true;
        }
        catch
        {
            return false;
        }
    }

    private string GenerateJwtToken(string username)
    {
        var secret = _configuration["JwtSettings:Secret"] ?? "YourSuperSecretKeyForJWT_ChangeThisInProduction123!";
        var issuer = _configuration["JwtSettings:Issuer"] ?? "LogMonitoringAPI";
        var audience = _configuration["JwtSettings:Audience"] ?? "LogMonitoringUI";

        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, username),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new Claim(ClaimTypes.Name, username),
            new Claim(ClaimTypes.Role, "User")
        };

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(15),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private string GenerateRefreshToken()
    {
        var randomBytes = new byte[64];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomBytes);
        return Convert.ToBase64String(randomBytes);
    }

    private class RefreshTokenData
    {
        public required string Username { get; set; }
        public DateTime ExpiresAt { get; set; }
    }
}
