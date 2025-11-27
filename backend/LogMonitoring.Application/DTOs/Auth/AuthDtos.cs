namespace LogMonitoring.Application.DTOs.Auth;

public record LoginRequest
{
    public required string Username { get; init; }
    public required string Password { get; init; }
}

public record LoginResponse
{
    public required string Token { get; init; }
    public required string RefreshToken { get; init; }
    public required int ExpiresIn { get; init; }
    public required string Username { get; init; }
}
