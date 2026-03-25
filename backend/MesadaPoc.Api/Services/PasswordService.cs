using System.Security.Cryptography;

namespace MesadaPoc.Api.Services;

public class PasswordService
{
    private const int SaltSize = 16;
    private const int KeySize = 32;
    private const int Iterations = 100000;
    private const char Separator = '.';
    private const string Prefix = "pbkdf2";

    public string Hash(string senha)
    {
        var salt = RandomNumberGenerator.GetBytes(SaltSize);
        var hash = Rfc2898DeriveBytes.Pbkdf2(
            senha,
            salt,
            Iterations,
            HashAlgorithmName.SHA256,
            KeySize
        );

        return string.Join(
            Separator,
            Prefix,
            Iterations,
            Convert.ToBase64String(salt),
            Convert.ToBase64String(hash)
        );
    }

    public bool Verificar(string senha, string senhaSalva)
    {
        if (!EhHash(senhaSalva))
            return false;

        var partes = senhaSalva.Split(Separator);

        if (partes.Length != 4 || !int.TryParse(partes[1], out var iterations))
            return false;

        var salt = Convert.FromBase64String(partes[2]);
        var hashEsperado = Convert.FromBase64String(partes[3]);
        var hashInformado = Rfc2898DeriveBytes.Pbkdf2(
            senha,
            salt,
            iterations,
            HashAlgorithmName.SHA256,
            hashEsperado.Length
        );

        return CryptographicOperations.FixedTimeEquals(hashInformado, hashEsperado);
    }

    public bool EhHash(string senhaSalva)
    {
        return senhaSalva.StartsWith($"{Prefix}{Separator}", StringComparison.Ordinal);
    }
}
