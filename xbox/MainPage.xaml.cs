using System;
using System.IO;
using Microsoft.Web.WebView2.Core;
using Windows.ApplicationModel;
using Windows.System;
using Windows.System.Profile;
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
            // An app has about 1 GB on the console and a game several: with an
            // app's share the city does not fit, and takes the console with it.
            var room = MemoryManager.AppMemoryUsageLimit / (1024 * 1024);
            if (AnalyticsInfo.VersionInfo.DeviceFamily == "Windows.Xbox" && room < 2500)
            {
                Aviso.Text = "Falta um ajuste no Xbox\n\nNa Dev Home, em cima do Família Spider, aperte o botão Exibir (o dos dois quadradinhos), "
                    + "entre em View details, mude App type para Game e abra o jogo de novo.\n\nMemória liberada agora: " + room + " MB";
                Aviso.Visibility = Visibility.Visible;
                Jogo.Visibility = Visibility.Collapsed;
                return;
            }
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
                // The family's songs, kept on this console alone: tema.mp3 and
                // luta.mp3 in the app's LocalState, folder musica.
                var songs = await Windows.Storage.ApplicationData.Current.LocalFolder.CreateFolderAsync("musica", Windows.Storage.CreationCollisionOption.OpenIfExists);
                web.SetVirtualHostNameToFolderMapping("musica.local", songs.Path, CoreWebView2HostResourceAccessKind.Allow);
                Jogo.NavigationCompleted += (s, e) => Jogo.Focus(FocusState.Programmatic);
                Jogo.Source = new Uri("https://familiaspider.local/index.html?app=xbox&quality=low&budget=700&single=1&songs=https%3A%2F%2Fmusica.local%2F");
            }
            catch (Exception error)
            {
                Aviso.Text = "Não deu pra abrir o jogo.\n" + error.Message;
                Aviso.Visibility = Visibility.Visible;
            }
        }
    }
}
