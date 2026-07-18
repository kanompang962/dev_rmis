namespace DevRmisApi.Models;

public static class RiskScoring
{
    // Likelihood and Impact are each on a 1..5 scale. Score = L * I (1..25).
    public static (int score, RiskLevel level) Evaluate(int likelihood, int impact)
    {
        var score = likelihood * impact;
        var level = score switch
        {
            <= 0 => RiskLevel.None,
            <= 4 => RiskLevel.Low,
            <= 9 => RiskLevel.Medium,
            <= 14 => RiskLevel.High,
            _ => RiskLevel.Extreme
        };
        return (score, level);
    }

    public static bool IsValidScale(int value) => value is >= 1 and <= 5;
}
