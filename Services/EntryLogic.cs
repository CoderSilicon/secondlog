using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using SecondLog.Models;

namespace SecondLog.Services;

/// <summary>
/// Port of app/lib/entries.ts — pure logic for parsing, validating,
/// formatting, and CSV export. No I/O happens here.
/// </summary>
public static class EntryLogic
{
    private static string Pad(int n) => n.ToString("D2", CultureInfo.InvariantCulture);

    private static DateTime ToLocal(string iso)
    {
        try
        {
            return DateTimeOffset.Parse(iso, CultureInfo.InvariantCulture).LocalDateTime;
        }
        catch
        {
            return DateTime.MinValue;
        }
    }

    private static DateTime ToUtc(string iso)
    {
        return DateTimeOffset.Parse(iso, CultureInfo.InvariantCulture).UtcDateTime;
    }

    private static string ToIsoUtc(DateTime localUnspecified)
    {
        var utc = DateTime.SpecifyKind(localUnspecified, DateTimeKind.Local).ToUniversalTime();
        return utc.ToString("yyyy-MM-ddTHH:mm:ss.fff'Z'", CultureInfo.InvariantCulture);
    }

    public static string FormatTime(string iso) => ToLocal(iso).ToString("HH:mm:ss", CultureInfo.InvariantCulture);

    public static string FormatTime12(string iso)
    {
        var d = ToLocal(iso);
        var hours = d.Hour;
        var suffix = hours >= 12 ? "PM" : "AM";
        var hour12 = hours % 12;
        if (hour12 == 0) hour12 = 12;
        return $"{hour12}:{Pad(d.Minute)}:{Pad(d.Second)} {suffix}";
    }

    public static string FormatDateShort(string iso)
    {
        var d = ToLocal(iso);
        return $"{Pad(d.Month)}/{Pad(d.Day)}";
    }

    public static string TodayDateStr()
    {
        var d = DateTime.Now;
        return $"{d.Year}-{Pad(d.Month)}-{Pad(d.Day)}";
    }

    public static string TimeFromIso(string iso) => ToLocal(iso).ToString("HH:mm:ss", CultureInfo.InvariantCulture);

    public static string DateFromIso(string iso)
    {
        var d = ToLocal(iso);
        return $"{d.Year}-{Pad(d.Month)}-{Pad(d.Day)}";
    }

    private static readonly Regex DateInputRe = new(@"^(\d{4})-(\d{2})-(\d{2})$", RegexOptions.Compiled);
    private static readonly Regex TimeInputRe = new(@"^(\d{2}):(\d{2})(?::(\d{2}))?$", RegexOptions.Compiled);

    public static string? CombineDateAndTime(string? dateStr, string? timeStr)
    {
        var dateMatch = DateInputRe.Match(dateStr ?? "");
        var timeMatch = TimeInputRe.Match(timeStr ?? "");
        if (!dateMatch.Success || !timeMatch.Success) return null;

        var y = int.Parse(dateMatch.Groups[1].Value, CultureInfo.InvariantCulture);
        var mo = int.Parse(dateMatch.Groups[2].Value, CultureInfo.InvariantCulture);
        var day = int.Parse(dateMatch.Groups[3].Value, CultureInfo.InvariantCulture);
        var h = int.Parse(timeMatch.Groups[1].Value, CultureInfo.InvariantCulture);
        var mi = int.Parse(timeMatch.Groups[2].Value, CultureInfo.InvariantCulture);
        var s = timeMatch.Groups[3].Success
            ? int.Parse(timeMatch.Groups[3].Value, CultureInfo.InvariantCulture)
            : 0;

        DateTime d;
        try
        {
            d = new DateTime(y, mo, day, h, mi, s, DateTimeKind.Unspecified);
        }
        catch
        {
            return null;
        }

        // JS round-trip check: rolled-over values (e.g. 2026-02-30) fail here.
        // DateTime's ctor throws on those instead, so this is a safety net.
        if (d.Year != y || d.Month != mo || d.Day != day || d.Hour != h || d.Minute != mi)
        {
            return null;
        }

        return ToIsoUtc(d);
    }

    public static bool IsValidRange(string startIso, string endIso)
    {
        try
        {
            return ToUtc(endIso) >= ToUtc(startIso);
        }
        catch
        {
            return false;
        }
    }

    private const string ClockToken = @"(?:\d{1,2}(?::\d{2}){1,2}(?:\s*[ap]m)?|\d{1,2}\s*[ap]m)";

    private static readonly Regex RangeRe = new(
        $@"({ClockToken})\s*(?:-|–|—|\bto\b)\s*({ClockToken})",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Regex DateRe = new(
        @"\b(today|yesterday|\d{4}-\d{2}-\d{2})\b",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Regex PlaceholderRe = new(@"\$\{([^}]*)\}", RegexOptions.Compiled);
    private static readonly Regex ClockRe = new(
        @"^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?\s*([ap]m)?$",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static int? ParseClockToken(string raw)
    {
        var match = ClockRe.Match(raw.Trim());
        if (!match.Success) return null;

        var hour = int.Parse(match.Groups[1].Value, CultureInfo.InvariantCulture);
        var minute = match.Groups[2].Success
            ? int.Parse(match.Groups[2].Value, CultureInfo.InvariantCulture)
            : 0;
        var second = match.Groups[3].Success
            ? int.Parse(match.Groups[3].Value, CultureInfo.InvariantCulture)
            : 0;
        var marker = match.Groups[4].Success ? match.Groups[4].Value.ToLowerInvariant() : null;

        if (marker != null)
        {
            if (hour < 1 || hour > 12) return null;
            hour = marker == "am" ? (hour == 12 ? 0 : hour) : (hour == 12 ? 12 : hour + 12);
        }
        if (hour > 23 || minute > 59 || second > 59) return null;
        return hour * 3600 + minute * 60 + second;
    }

    private readonly record struct DayParts(int Year, int Month, int Day);

    private static DayParts? ResolveDay(string? token, DateTime now)
    {
        if (string.IsNullOrEmpty(token) || token.Equals("today", StringComparison.OrdinalIgnoreCase))
        {
            return new DayParts(now.Year, now.Month, now.Day);
        }
        if (token.Equals("yesterday", StringComparison.OrdinalIgnoreCase))
        {
            var d = new DateTime(now.Year, now.Month, now.Day).AddDays(-1);
            return new DayParts(d.Year, d.Month, d.Day);
        }
        var match = Regex.Match(token, @"^(\d{4})-(\d{2})-(\d{2})$");
        if (!match.Success) return null;
        var year = int.Parse(match.Groups[1].Value, CultureInfo.InvariantCulture);
        var month = int.Parse(match.Groups[2].Value, CultureInfo.InvariantCulture);
        var day = int.Parse(match.Groups[3].Value, CultureInfo.InvariantCulture);
        try
        {
            var d = new DateTime(year, month, day);
            if (d.Year != year || d.Month != month || d.Day != day) return null;
            return new DayParts(year, month, day);
        }
        catch
        {
            return null;
        }
    }

    public static (string Title, string Description) ParseTitleShortcut(string input)
    {
        var descriptionParts = new List<string>();
        var title = PlaceholderRe.Replace(input, m =>
        {
            var text = m.Groups[1].Value.Trim();
            if (text.Length > 0) descriptionParts.Add(text);
            return " ";
        });
        title = Regex.Replace(title, @"\s+", " ").Trim();
        return (title, string.Join(" ", descriptionParts));
    }

    public static bool HasClockRange(string input) =>
        RangeRe.IsMatch(PlaceholderRe.Replace(input, " "));

    public sealed class QuickEntry
    {
        public string Title { get; init; } = "";
        public string Description { get; init; } = "";
        public string StartDate { get; init; } = "";
        public string EndDate { get; init; } = "";
    }

    public sealed class QuickParseResult
    {
        public bool Ok { get; init; }
        public QuickEntry? Entry { get; init; }
        public string? Error { get; init; }
        public string? DateLabel { get; init; }

        public static QuickParseResult Fail(string error) => new() { Ok = false, Error = error };
        public static QuickParseResult Success(QuickEntry entry, string dateLabel) =>
            new() { Ok = true, Entry = entry, DateLabel = dateLabel };
    }

    public static QuickParseResult ParseQuickEntry(string input, DateTime? now = null)
    {
        var trimmed = input.Trim();
        if (trimmed.Length == 0) return QuickParseResult.Fail("Type a task and a time range.");
        var nowDt = now ?? DateTime.Now;

        var descriptionParts = new List<string>();
        var body = PlaceholderRe.Replace(trimmed, m =>
        {
            var text = m.Groups[1].Value.Trim();
            if (text.Length > 0) descriptionParts.Add(text);
            return " ";
        });
        var description = string.Join(" ", descriptionParts);

        var range = RangeRe.Match(body);
        if (!range.Success) return QuickParseResult.Fail("Add a time range, e.g. 9:15-10:40.");
        var startSeconds = ParseClockToken(range.Groups[1].Value);
        var endSeconds = ParseClockToken(range.Groups[2].Value);
        if (startSeconds is null || endSeconds is null)
        {
            return QuickParseResult.Fail("That time range does not look valid.");
        }

        var dateMatch = DateRe.Match(body);
        var day = ResolveDay(dateMatch.Success ? dateMatch.Groups[1].Value : null, nowDt);
        if (day is null) return QuickParseResult.Fail("That date is not valid.");

        var title = RangeRe.Replace(body, " ", 1);
        title = DateRe.Replace(title, " ", 1);
        title = Regex.Replace(title, @"\s+", " ").Trim();
        if (title.Length == 0) return QuickParseResult.Fail("Add a title before the time range.");

        var start = new DateTime(
            day.Value.Year, day.Value.Month, day.Value.Day,
            startSeconds.Value / 3600, (startSeconds.Value % 3600) / 60, startSeconds.Value % 60,
            DateTimeKind.Unspecified);
        var end = new DateTime(
            day.Value.Year, day.Value.Month, day.Value.Day,
            endSeconds.Value / 3600, (endSeconds.Value % 3600) / 60, endSeconds.Value % 60,
            DateTimeKind.Unspecified);
        if (end < start) end = end.AddDays(1);

        return QuickParseResult.Success(
            new QuickEntry
            {
                Title = title,
                Description = description,
                StartDate = ToIsoUtc(start),
                EndDate = ToIsoUtc(end),
            },
            dateMatch.Success ? dateMatch.Groups[1].Value.ToLowerInvariant() : "today");
    }

    public static double DurationMs(Entry entry)
    {
        try
        {
            var ms = (ToUtc(entry.EndDate) - ToUtc(entry.StartDate)).TotalMilliseconds;
            return ms > 0 ? ms : 0;
        }
        catch
        {
            return 0;
        }
    }

    public static string ToCsv(IEnumerable<Entry> entries)
    {
        var lines = new List<string> { "title,description,start,end,duration_minutes" };
        foreach (var entry in entries)
        {
            var cells = new[]
            {
                entry.Title,
                entry.Description,
                entry.StartDate,
                entry.EndDate,
                (DurationMs(entry) / 60000).ToString("F2", CultureInfo.InvariantCulture),
            };
            lines.Add(string.Join(",", cells.Select(CsvCell)));
        }
        return string.Join("\n", lines);
    }

    private static string CsvCell(string value)
    {
        if (value.Contains('"') || value.Contains(',') || value.Contains('\n'))
        {
            return "\"" + value.Replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
