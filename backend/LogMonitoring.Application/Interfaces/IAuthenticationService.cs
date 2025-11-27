using LogMonitoring.Application.DTOs.Auth;

namespace LogMonitoring.Application.Interfaces;

public interface IAuthenticationService
{
    Task<LoginResponse?> AuthenticateAsync(string username, string password);
    Task<LoginResponse?> RefreshTokenAsync(string refreshToken);
}
