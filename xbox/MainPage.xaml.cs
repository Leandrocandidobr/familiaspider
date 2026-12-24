using System;
using System.IO;
using Microsoft.Web.WebView2.Core;
using Windows.ApplicationModel;
using Windows.UI.Core;
using Windows.UI.Xaml;
using Windows.UI.Xaml.Controls;

namespace FamiliaSpider
{
    public sealed partial class MainPage : Page
    {
        public MainPage()
        {
            InitializeComponent();
            // B belongs to the game: it must not leave the app.
            SystemNavigationManager.GetForCurrentView().BackRequested += (s, e) => e.Handled = true;
            Loaded += Start;
        }

        private async void Start(object sender, RoutedEventArgs args)
        {
            try
            {
                await Jogo.EnsureCoreWebView2Async();
                var web = Jogo.CoreWebView2;
                web.Settings.AreDefaultContextMenusEnabled = false;
                web.Settings.IsStatusBarEnabled = false;
                web.Settings.IsZoomControlEnabled = false;
                web.Settings.AreBrowserAcceleratorKeysEnabled = false;
                // The game is inside the package: it needs no internet.
                web.SetVirtualHostNameToFolderMapping("familiaspider.local",
                    Path.Combine(Package.Current.InstalledLocation.Path, "jogo"), CoreWebView2HostResourceAccessKind.Allow);
                Jogo.NavigationCompleted += (s, e) => Jogo.Focus(FocusState.Programmatic);
                Jogo.Source = new Uri("https://familiaspider.local/index.html?app=xbox");
            }
            catch (Exception error)
            {
                Aviso.Text = "Não deu pra abrir o jogo.\n" + error.Message;
                Aviso.Visibility = Visibility.Visible;
            }
        }
    }
}
