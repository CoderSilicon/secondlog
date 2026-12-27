namespace SecondLog.Models;

public sealed record Entry
{
    public string Id { get; init; } = "";
    public string Title { get; init; } = "";
    public string Description { get; init; } = "";
    public string StartDate { get; init; } = "";
    public string EndDate { get; init; } = "";
}
