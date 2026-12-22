# Boss Avi RPG - Bulutta Otomatik APK Derleyici (GitHub Actions)

Bu paket sayesinde bilgisayarına Android Studio, SDK veya Node.js kurmadan, GitHub sunucularında otomatik olarak **Google Fit / Health Connect** ve **Kamera** destekli `.apk` dosyanı derleyebilirsin.

## 1. Telefon Ayarı (Google Fit -> Health Connect)
1. Telefonunda **Google Fit** uygulamasını aç.
2. **Profil > Ayarlar** kısmından **"Fit'i Health Connect ile senkronize et"** seçeneğini aç ve izinleri onayla.

## 2. GitHub Üzerinden APK Alma (3 Dakika)
1. Bu ZIP dosyasını bilgisayarına çıkar.
2. Sohbette oluşturduğumuz **`boss-avi-rpg.html`** dosyasını indir ve çıkardığın klasörün içine (doğrudan ana klasöre veya `www/index.html` üzerine) kopyala. *(İsmini değiştirmesen bile sistem `boss-avi-rpg.html` dosyasını otomatik algılar.)*
3. [github.com](https://github.com) üzerinde yeni ve boş bir depo (New Repository — örn. `boss-avi-rpg`) oluştur.
4. **"uploading an existing file"** bağlantısına tıkla ve klasör içindeki tüm dosya/klasörleri (`.github` klasörü dahil!) sürükleyip bırak, ardından **Commit changes** butonuna bas.
   - *Not: Windows'ta `.github` klasörü görünmüyorsa Dosya Gezgini > Görünüm > Gizli öğeler seçeneğini aç.*
5. Üst menüden **Actions** sekmesine gir. **"Build Boss Avi RPG APK"** işinin çalıştığını göreceksin (~3-4 dakika sürer).
6. Yeşil tik çıkınca o işin içine tıkla, en alttaki **Artifacts** bölümünden **`Boss-Avi-RPG-APK`** dosyasını indir, içindeki `app-debug.apk` dosyasını telefonuna atıp kur!

## 3. Uygulamayı Güncellemek İstersen
İleride `boss-avi-rpg.html` dosyasını güncellediğinde sadece yeni HTML dosyasını GitHub depona yüklemen yeterli; Actions otomatik olarak yeni APK'yı derleyip hazırlar.
