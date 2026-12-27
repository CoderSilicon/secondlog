using SecondLog.Models;
using SecondLog.Services;

namespace SecondLog.Tests;

/// <summary>
/// Tests for the pure logic layer. All assertions are timezone-agnostic:
/// they round-trip through local time rather than assuming a fixed offset.
/// </summary>
public class EntryLogicTests
{
    private static readonly DateTime Now = new(2026, 10, 22, 12, 0, 0);

    private static Entry MakeEntry(string title, string startIso, string endIso, string description = "") =>
        new() { Id = "t", Title = title, Description = description, StartDate = startIso, EndDate = endIso };

    // ---------- CombineDateAndTime ----------

    [Fact]
    public void Combine_ValidDateAndTime_RoundTrips()
    {
        var iso = EntryLogic.CombineDateAndTime("2026-10-22", "14:03:27");
        Assert.NotNull(iso);
        Assert.Equal("2026-10-22", EntryLogic.DateFromIso(iso));
        Assert.Equal("14:03:27", EntryLogic.TimeFromIso(iso));
    }

    [Theory]
    [InlineData("2026-02-30", "10:00:00")] // rolled-over date
    [InlineData("2026-10-22", "25:00:00")] // hour out of range
    [InlineData("2026-10-22", "10:99:00")] // minute out of range
    [InlineData("not-a-date", "10:00:00")]
    [InlineData("2026-10-22", "")]
    public void Combine_InvalidInput_ReturnsNull(string date, string time)
    {
        Assert.Null(EntryLogic.CombineDateAndTime(date, time));
    }

    [Fact]
    public void Combine_TimeWithoutSeconds_DefaultsToZero()
    {
        var iso = EntryLogic.CombineDateAndTime("2026-10-22", "09:15");
        Assert.NotNull(iso);
        Assert.Equal("09:15:00", EntryLogic.TimeFromIso(iso));
    }

    // ---------- IsValidRange ----------

    [Fact]
    public void Range_EndAfterStart_IsValid()
    {
        Assert.True(EntryLogic.IsValidRange(
            "2026-10-22T14:00:00.000Z", "2026-10-22T15:00:00.000Z"));
    }

    [Fact]
    public void Range_EndEqualStart_IsValid()
    {
        Assert.True(EntryLogic.IsValidRange(
            "2026-10-22T14:00:00.000Z", "2026-10-22T14:00:00.000Z"));
    }

    [Fact]
    public void Range_EndBeforeStart_IsInvalid()
    {
        Assert.False(EntryLogic.IsValidRange(
            "2026-10-22T15:00:00.000Z", "2026-10-22T14:00:00.000Z"));
    }

    [Fact]
    public void Range_GarbageInput_IsInvalid()
    {
        Assert.False(EntryLogic.IsValidRange("nope", "also-nope"));
    }

    // ---------- ParseTitleShortcut ----------

    [Fact]
    public void TitleShortcut_ExtractsPlaceholders()
    {
        var (title, description) = EntryLogic.ParseTitleShortcut("write ${first draft} and ${second draft}");
        Assert.Equal("write and", title);
        Assert.Equal("first draft second draft", description);
    }

    [Fact]
    public void TitleShortcut_NoPlaceholders_Unchanged()
    {
        var (title, description) = EntryLogic.ParseTitleShortcut("plain task");
        Assert.Equal("plain task", title);
        Assert.Equal("", description);
    }

    // ---------- HasClockRange ----------

    [Theory]
    [InlineData("task 9:15-10:40", true)]
    [InlineData("task 9am-10am", true)]
    [InlineData("task 14:00 to 15:30", true)]
    [InlineData("task without times", false)]
    [InlineData("task ${9-10} hidden", false)] // placeholders are stripped first
    public void HasClockRange_DetectsRanges(string input, bool expected)
    {
        Assert.Equal(expected, EntryLogic.HasClockRange(input));
    }

    // ---------- ParseQuickEntry ----------

    [Fact]
    public void QuickEntry_BasicRange_Parses()
    {
        var result = EntryLogic.ParseQuickEntry("wrote spec 9:15-10:40", Now);
        Assert.True(result.Ok);
        Assert.Equal("wrote spec", result.Entry!.Title);
        Assert.Equal("2026-10-22", EntryLogic.DateFromIso(result.Entry.StartDate));
        Assert.Equal("09:15:00", EntryLogic.TimeFromIso(result.Entry.StartDate));
        Assert.Equal("10:40:00", EntryLogic.TimeFromIso(result.Entry.EndDate));
    }

    [Fact]
    public void QuickEntry_Yesterday_UsesPreviousDay()
    {
        var result = EntryLogic.ParseQuickEntry("email Sam yesterday 14:00-14:20", Now);
        Assert.True(result.Ok);
        Assert.Equal("2026-10-21", EntryLogic.DateFromIso(result.Entry!.StartDate));
        Assert.Equal("yesterday", result.DateLabel);
    }

    [Fact]
    public void QuickEntry_ISODate_Parses()
    {
        var result = EntryLogic.ParseQuickEntry("standup 2026-10-20 9am-9:15am", Now);
        Assert.True(result.Ok);
        Assert.Equal("2026-10-20", EntryLogic.DateFromIso(result.Entry!.StartDate));
        Assert.Equal("09:00:00", EntryLogic.TimeFromIso(result.Entry.StartDate));
        Assert.Equal("09:15:00", EntryLogic.TimeFromIso(result.Entry.EndDate));
    }

    [Fact]
    public void QuickEntry_CrossMidnight_RollsEndToNextDay()
    {
        var result = EntryLogic.ParseQuickEntry("night shift 22:00-02:00", Now);
        Assert.True(result.Ok);
        Assert.Equal("2026-10-22", EntryLogic.DateFromIso(result.Entry!.StartDate));
        Assert.Equal("2026-10-23", EntryLogic.DateFromIso(result.Entry.EndDate));
        Assert.Equal("02:00:00", EntryLogic.TimeFromIso(result.Entry.EndDate));
    }

    [Fact]
    public void QuickEntry_Placeholder_BecomesDescription()
    {
        var result = EntryLogic.ParseQuickEntry("wrote spec ${drafted API section} 9:15-10:40", Now);
        Assert.True(result.Ok);
        Assert.Equal("wrote spec", result.Entry!.Title);
        Assert.Equal("drafted API section", result.Entry.Description);
    }

    [Theory]
    [InlineData("")]                          // empty
    [InlineData("just a task")]               // no range
    [InlineData("9:15-10:40")]                // range but no title
    [InlineData("task 2026-13-40 9-10")]      // impossible date
    [InlineData("task 9:99-10:40")]           // minute out of range
    public void QuickEntry_InvalidInput_Fails(string input)
    {
        var result = EntryLogic.ParseQuickEntry(input, Now);
        Assert.False(result.Ok);
        Assert.NotNull(result.Error);
    }

    // ---------- Formatting ----------

    [Fact]
    public void FormatTime12_ConvertsTo12Hour()
    {
        var iso = EntryLogic.CombineDateAndTime("2026-10-22", "14:03:27")!;
        Assert.Equal("2:03:27 PM", EntryLogic.FormatTime12(iso));

        iso = EntryLogic.CombineDateAndTime("2026-10-22", "00:15:00")!;
        Assert.Equal("12:15:00 AM", EntryLogic.FormatTime12(iso));

        iso = EntryLogic.CombineDateAndTime("2026-10-22", "12:00:00")!;
        Assert.Equal("12:00:00 PM", EntryLogic.FormatTime12(iso));
    }

    [Fact]
    public void FormatDateShort_RendersMonthDay()
    {
        var iso = EntryLogic.CombineDateAndTime("2026-10-22", "10:00:00")!;
        Assert.Equal("10/22", EntryLogic.FormatDateShort(iso));
    }

    [Fact]
    public void FormatTime_GarbageInput_ReturnsMinValueTime()
    {
        // ToLocal falls back to DateTime.MinValue on unparseable input.
        Assert.Equal("00:00:00", EntryLogic.FormatTime("garbage"));
    }

    // ---------- DurationMs ----------

    [Fact]
    public void DurationMs_NinetyMinutes_ReturnsMs()
    {
        var start = EntryLogic.CombineDateAndTime("2026-10-22", "09:00:00")!;
        var end = EntryLogic.CombineDateAndTime("2026-10-22", "10:30:00")!;
        var entry = MakeEntry("t", start, end);
        Assert.Equal(90 * 60 * 1000, EntryLogic.DurationMs(entry));
    }

    [Fact]
    public void DurationMs_EndBeforeStart_ClampsToZero()
    {
        var entry = MakeEntry("t",
            "2026-10-22T15:00:00.000Z", "2026-10-22T14:00:00.000Z");
        Assert.Equal(0, EntryLogic.DurationMs(entry));
    }

    // ---------- ToCsv ----------

    [Fact]
    public void ToCsv_HeaderAndRow()
    {
        var start = EntryLogic.CombineDateAndTime("2026-10-22", "09:00:00")!;
        var end = EntryLogic.CombineDateAndTime("2026-10-22", "10:30:00")!;
        var csv = EntryLogic.ToCsv(new[] { MakeEntry("standup", start, end, "daily sync") });
        var lines = csv.Split('\n');
        Assert.Equal("title,description,start,end,duration_minutes", lines[0]);
        Assert.StartsWith("standup,daily sync,", lines[1]);
        Assert.EndsWith("90.00", lines[1]);
    }

    [Fact]
    public void ToCsv_SpecialCharacters_AreQuoted()
    {
        var start = EntryLogic.CombineDateAndTime("2026-10-22", "09:00:00")!;
        var end = EntryLogic.CombineDateAndTime("2026-10-22", "10:00:00")!;
        var csv = EntryLogic.ToCsv(new[] { MakeEntry("say \"hi\", ok", start, end) });
        Assert.Contains("\"say \"\"hi\"\", ok\"", csv);
    }

    [Fact]
    public void ToCsv_EmptyList_OnlyHeader()
    {
        var csv = EntryLogic.ToCsv(Array.Empty<Entry>());
        Assert.Equal("title,description,start,end,duration_minutes", csv);
    }
}
