using System.Globalization;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using SecondLog.Models;
using SecondLog.Services;

namespace SecondLog.ViewModels;

public sealed partial class EntryItemViewModel : ObservableObject
{
    private readonly MainViewModel _owner;

    public Entry Entry { get; private set; }

    public string Title => Entry.Title;
    public string Description => Entry.Description;
    public bool HasDescription => Entry.Description.Length > 0;

    public string StartDateText => EntryLogic.FormatDateShort(Entry.StartDate);
    public string StartTimeText => EntryLogic.FormatTime12(Entry.StartDate);
    public string EndDateText => EntryLogic.FormatDateShort(Entry.EndDate);
    public string EndTimeText => EntryLogic.FormatTime12(Entry.EndDate);

    public string DurationText
    {
        get
        {
            var t = TimeSpan.FromMilliseconds(EntryLogic.DurationMs(Entry));
            return t.TotalHours >= 1
                ? $"{(int)t.TotalHours}h {t.Minutes}m"
                : $"{t.Minutes}m";
        }
    }

    public bool HasDuration => EntryLogic.DurationMs(Entry) >= 60000;

    [ObservableProperty]
    private bool _isEditing;

    public bool IsNotEditing => !IsEditing;

    partial void OnIsEditingChanged(bool value) => OnPropertyChanged(nameof(IsNotEditing));

    [ObservableProperty]
    private string _editTitle = "";

    [ObservableProperty]
    private string _editDescription = "";

    [ObservableProperty]
    private DateTimeOffset? _editStartDate;

    [ObservableProperty]
    private string _editStartTime = "";

    [ObservableProperty]
    private DateTimeOffset? _editEndDate;

    [ObservableProperty]
    private string _editEndTime = "";

    [ObservableProperty]
    private string? _editError;

    public EntryItemViewModel(Entry entry, MainViewModel owner)
    {
        Entry = entry;
        _owner = owner;
    }

    public void BeginEdit()
    {
        EditTitle = Entry.Title;
        EditDescription = Entry.Description;
        EditStartDate = PickerDate(Entry.StartDate);
        EditStartTime = EntryLogic.TimeFromIso(Entry.StartDate);
        EditEndDate = PickerDate(Entry.EndDate);
        EditEndTime = EntryLogic.TimeFromIso(Entry.EndDate);
        EditError = null;
        IsEditing = true;
    }

    public void ApplyUpdate(Entry updated)
    {
        Entry = updated;
        IsEditing = false;
        EditError = null;
        OnPropertyChanged(nameof(Title));
        OnPropertyChanged(nameof(Description));
        OnPropertyChanged(nameof(HasDescription));
        OnPropertyChanged(nameof(StartDateText));
        OnPropertyChanged(nameof(StartTimeText));
        OnPropertyChanged(nameof(EndDateText));
        OnPropertyChanged(nameof(EndTimeText));
        OnPropertyChanged(nameof(DurationText));
        OnPropertyChanged(nameof(HasDuration));
    }

    private static DateTimeOffset? PickerDate(string iso)
    {
        var s = EntryLogic.DateFromIso(iso);
        var dt = DateTime.ParseExact(s, "yyyy-MM-dd", CultureInfo.InvariantCulture);
        return new DateTimeOffset(dt, TimeZoneInfo.Local.GetUtcOffset(dt));
    }

    private static string? DateStr(DateTimeOffset? d) =>
        d?.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    [RelayCommand]
    private void Edit() => _owner.BeginEdit(this);

    [RelayCommand]
    private void CancelEdit() => IsEditing = false;

    [RelayCommand]
    private void SaveEdit()
    {
        var trimmedTitle = EditTitle.Trim();
        if (trimmedTitle.Length == 0)
        {
            EditError = "Enter a title.";
            return;
        }
        var start = EntryLogic.CombineDateAndTime(DateStr(EditStartDate), EditStartTime);
        var end = EntryLogic.CombineDateAndTime(DateStr(EditEndDate), EditEndTime);
        if (start is null || end is null)
        {
            EditError = "Choose a valid start and end date and time.";
            return;
        }
        if (!EntryLogic.IsValidRange(start, end))
        {
            EditError = "End must be at or after the start.";
            return;
        }
        _owner.UpdateEntry(Entry with
        {
            Title = trimmedTitle,
            Description = EditDescription.Trim(),
            StartDate = start,
            EndDate = end,
        });
    }

    [RelayCommand]
    private void Delete() => _owner.DeleteEntry(Entry.Id);
}
