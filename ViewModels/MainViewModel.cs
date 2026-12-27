using System.Collections.ObjectModel;
using System.Globalization;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using Avalonia.Platform.Storage;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using SecondLog.Models;
using SecondLog.Services;

namespace SecondLog.ViewModels;

public sealed partial class MainViewModel : ObservableObject
{
    private static readonly Regex ShortcutSplitRe = new(@"(\$\{[^}]*\}?)", RegexOptions.Compiled);

    private readonly EntryStore _store;

    public ObservableCollection<EntryItemViewModel> Entries { get; } = new();

    /// <summary>Set by the view once the window is open (needed for save dialogs).</summary>
    public IStorageProvider? StorageProvider { get; set; }

    [ObservableProperty]
    private string _addTitle = "";

    [ObservableProperty]
    private string _addDescription = "";

    [ObservableProperty]
    private DateTimeOffset? _addStartDate;

    [ObservableProperty]
    private string _addStartTime = "";

    [ObservableProperty]
    private DateTimeOffset? _addEndDate;

    [ObservableProperty]
    private string _addEndTime = "";

    [ObservableProperty]
    private string? _formError;

    [ObservableProperty]
    private bool _hasEntries;

    public bool IsListEmpty => !HasEntries;

    public string LogCountText => Entries.Count == 1 ? "1 entry" : $"{Entries.Count} entries";

    public IReadOnlyList<TitleSegment> TitleSegments =>
        ShortcutSplitRe.Split(AddTitle)
            .Where(s => s.Length > 0)
            .Select(s => new TitleSegment(s, s.StartsWith("${", StringComparison.Ordinal)))
            .ToList();

    partial void OnAddTitleChanged(string value) => OnPropertyChanged(nameof(TitleSegments));

    partial void OnHasEntriesChanged(bool value) => OnPropertyChanged(nameof(IsListEmpty));

    public MainViewModel(EntryStore? store = null)
    {
        _store = store ?? new EntryStore();
        Entries.CollectionChanged += (_, _) => OnPropertyChanged(nameof(LogCountText));
        foreach (var entry in _store.Load())
        {
            Entries.Add(new EntryItemViewModel(entry, this));
        }
        var today = new DateTimeOffset(DateTime.Today, TimeZoneInfo.Local.GetUtcOffset(DateTime.Today));
        AddStartDate = today;
        AddEndDate = today;
        HasEntries = Entries.Count > 0;
    }

    private void Persist() => _store.Save(Entries.Select(x => x.Entry));

    private void AddCore(Entry entry)
    {
        Entries.Insert(0, new EntryItemViewModel(entry, this));
        Persist();
        HasEntries = true;
        ResetForm();
    }

    private void ResetForm()
    {
        AddTitle = "";
        AddDescription = "";
        AddStartTime = "";
        AddEndTime = "";
        FormError = null;
    }

    private static string? DateStr(DateTimeOffset? d) =>
        d?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    [RelayCommand]
    private void LogTask()
    {
        var rawTitle = AddTitle.Trim();
        if (rawTitle.Length == 0)
        {
            FormError = "Enter a title.";
            return;
        }

        if (EntryLogic.HasClockRange(rawTitle))
        {
            var quick = EntryLogic.ParseQuickEntry(rawTitle);
            if (!quick.Ok || quick.Entry is null)
            {
                FormError = quick.Error;
                return;
            }
            AddCore(new Entry
            {
                Id = Guid.NewGuid().ToString(),
                Title = quick.Entry.Title,
                Description = AddDescription.Trim().Length > 0 ? AddDescription.Trim() : quick.Entry.Description,
                StartDate = quick.Entry.StartDate,
                EndDate = quick.Entry.EndDate,
            });
            return;
        }

        var (cleanedTitle, shortcutDescription) = EntryLogic.ParseTitleShortcut(rawTitle);
        if (cleanedTitle.Length == 0)
        {
            FormError = "Enter a title.";
            return;
        }
        var start = EntryLogic.CombineDateAndTime(DateStr(AddStartDate) ?? EntryLogic.TodayDateStr(), AddStartTime);
        var end = EntryLogic.CombineDateAndTime(DateStr(AddEndDate) ?? EntryLogic.TodayDateStr(), AddEndTime);
        if (start is null || end is null)
        {
            FormError = "Choose a valid start and end date and time.";
            return;
        }
        if (!EntryLogic.IsValidRange(start, end))
        {
            FormError = "End must be at or after the start.";
            return;
        }
        AddCore(new Entry
        {
            Id = Guid.NewGuid().ToString(),
            Title = cleanedTitle,
            Description = AddDescription.Trim().Length > 0 ? AddDescription.Trim() : shortcutDescription,
            StartDate = start,
            EndDate = end,
        });
    }

    public void BeginEdit(EntryItemViewModel target)
    {
        foreach (var item in Entries)
        {
            if (!ReferenceEquals(item, target)) item.IsEditing = false;
        }
        target.BeginEdit();
    }

    public void UpdateEntry(Entry updated)
    {
        for (var i = 0; i < Entries.Count; i++)
        {
            if (Entries[i].Entry.Id == updated.Id)
            {
                Entries[i].ApplyUpdate(updated);
                break;
            }
        }
        Persist();
    }

    public void DeleteEntry(string id)
    {
        for (var i = 0; i < Entries.Count; i++)
        {
            if (Entries[i].Entry.Id == id)
            {
                Entries.RemoveAt(i);
                break;
            }
        }
        Persist();
        HasEntries = Entries.Count > 0;
    }

    private async Task ExportAsync(string format)
    {
        if (StorageProvider is null) return;

        var isJson = format == "json";
        var file = await StorageProvider.SaveFilePickerAsync(new FilePickerSaveOptions
        {
            SuggestedFileName = $"secondlog.{format}",
            FileTypeChoices =
            [
                new FilePickerFileType(isJson ? "JSON" : "CSV") { Patterns = [$"*.{format}"] },
            ],
        });
        if (file is null) return;

        var content = isJson
            ? EntryStore.Serialize(Entries.Select(x => x.Entry))
            : EntryLogic.ToCsv(Entries.Select(x => x.Entry));

        await using var stream = await file.OpenWriteAsync();
        var bytes = new UTF8Encoding(encoderShouldEmitUTF8Identifier: false).GetBytes(content);
        await stream.WriteAsync(bytes);
    }

    [RelayCommand]
    private Task ExportJson() => ExportAsync("json");

    [RelayCommand]
    private Task ExportCsv() => ExportAsync("csv");
}
