using System.Globalization;
using Avalonia;
using Avalonia.Controls;
using Avalonia.Data.Converters;
using Avalonia.Input;
using Avalonia.Interactivity;
using Avalonia.VisualTree;
using SecondLog.ViewModels;

namespace SecondLog.Views;

public partial class MainWindow : Window
{
    private readonly MainViewModel _viewModel;

    public MainWindow()
    {
        InitializeComponent();
        _viewModel = new MainViewModel();
        DataContext = _viewModel;

        // Borderless chrome: the header doubles as the drag handle —
        // except over interactive controls. Double-click toggles maximize.
        HeaderGrid.AddHandler(
            InputElement.PointerPressedEvent,
            OnHeaderPointerPressed,
            RoutingStrategies.Bubble,
            handledEventsToo: true);
    }

    private void OnHeaderPointerPressed(object? sender, PointerPressedEventArgs e)
    {
        if (!e.GetCurrentPoint(this).Properties.IsLeftButtonPressed) return;
        if (e.Source is Control source && source.FindAncestorOfType<Button>() is not null) return;
        if (e.ClickCount == 2)
        {
            ToggleMaximize();
            return;
        }
        BeginMoveDrag(e);
    }

    private void ToggleMaximize() =>
        WindowState = WindowState == WindowState.Maximized ? WindowState.Normal : WindowState.Maximized;

    protected override void OnPropertyChanged(AvaloniaPropertyChangedEventArgs change)
    {
        base.OnPropertyChanged(change);
        if (change.Property == WindowStateProperty)
        {
            var maximized = WindowState == WindowState.Maximized;
            MaximizeGlyph.IsVisible = !maximized;
            RestoreGlyph.IsVisible = maximized;
            WindowFrame.IsVisible = !maximized;
        }
    }

    private void OnMinimizeClick(object? sender, RoutedEventArgs e) =>
        WindowState = WindowState.Minimized;

    private void OnMaximizeClick(object? sender, RoutedEventArgs e) => ToggleMaximize();

    private void OnCloseClick(object? sender, RoutedEventArgs e) => Close();

    protected override void OnOpened(EventArgs e)
    {
        base.OnOpened(e);
        _viewModel.StorageProvider = StorageProvider;

        // Keep the ${...} highlight layer in sync with the (transparent-text)
        // title TextBox's horizontal scroll offset.
        var innerScrollViewer = TitleBox.GetVisualDescendants()
            .OfType<ScrollViewer>()
            .FirstOrDefault();
        if (innerScrollViewer is not null)
        {
            innerScrollViewer.ScrollChanged += (_, args) =>
                TitleHighlightScroll.Offset = new Avalonia.Vector(innerScrollViewer.Offset.X, 0);
        }
    }
}

// CalendarDatePicker works with DateTime?, the view model with DateTimeOffset?.
public class DateOffsetConverter : IValueConverter
{
    public object? Convert(object? value, Type targetType, object? parameter, CultureInfo culture) =>
        value is DateTimeOffset date ? date.Date : null;

    public object? ConvertBack(object? value, Type targetType, object? parameter, CultureInfo culture) =>
        value is DateTime date ? new DateTimeOffset(date.Date) : null;
}