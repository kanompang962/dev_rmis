using System.Text.Json.Serialization;

namespace DevRmisApi.Models;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum UserRole
{
    Staff,
    Approver,
    Admin
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum RiskStatus
{
    Draft,
    Submitted,
    Approved,
    Rejected
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum RiskLevel
{
    None,
    Low,
    Medium,
    High,
    Extreme
}
