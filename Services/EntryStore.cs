using System.Text.Json;
using SecondLog.Models;

namespace SecondLog.Services;

/// <summary>
/// JSON-file persistence, the desktop equivalent of the web app's
/// localStorage["secondlog.entries"]. Same on-disk JSON shape.
/// </summary>
public sealed class EntryStore
{
    private static readonly string DirectoryPath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "SecondLog");

    private static readonly string FilePath = Path.Combine(DirectoryPath, "entries.json");

    internal static readonly JsonSerializerOptions JsonOptions = new()
    {
        WriteIndented = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
    };

    public static string Serialize(IEnumerable<Entry> entries) =>
        JsonSerializer.Serialize(entries.ToList(), JsonOptions);

    public List<Entry> Load()
    {
        try
        {
            if (!File.Exists(FilePath)) return new List<Entry>();
            var parsed = JsonSerializer.Deserialize<List<Entry>>(File.ReadAllText(FilePath), JsonOptions);
            return parsed ?? new List<Entry>();
        }
        catch
        {
            return new List<Entry>();
        }
    }

    public void Save(IEnumerable<Entry> entries)
    {
        try
        {
            Directory.CreateDirectory(DirectoryPath);
            File.WriteAllText(FilePath, Serialize(entries));
        }
        catch
        {
            // Storage unavailable: keep working in memory for this session.
        }
    }
}
