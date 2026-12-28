# Yıllık · 2026’dan 2027’ye

Türkçe yıl sonu dosyası ve YouTube çekim rehberi. HTML, CSS ve ES modülleri kullanır.
Node.js 20 veya üzeri yeterlidir. Harici paket, API anahtarı ve veritabanı gerekmez.

## Çalıştırma

- `npm run dev` ile http://127.0.0.1:5173 adresini açın. Dosyaları değiştirdikten sonra sayfayı yenileyin.
- `npm test` içerik ve slayt mantığını denetler.
- `npm run build` testleri çalıştırır ve statik siteyi `dist/` dizinine kopyalar.
- `npm run preview` derlenmiş çıktıyı sunar. Önce geliştirme sunucusunu durdurun.

## İçerik

`web/content.json` içinde stories, calendar, forecast ve tasks ayrı tutulur. Yeni bir haber için stories dizisindeki bir kaydı kopyalayın. Benzersiz ve kalıcı bir id yazın. Tarihi YYYY-MM-DD veya YYYY-MM biçiminde girin. En yeni haber önce gösterilir. Yeni fotoğrafı web/assets içine ekleyip image alanını güncelleyin ve tile alanını silin. Mevcut dört kareli dosyalarda tile sırasıyla sol üstten sağ alta 0–3 değerini alır. Yeni fotoğraflar için alt metni ve caption alanında doğru kaynak bilgisini belirtin.

`web/app.js` arayüzü, `web/model.js` sıralama ve geçişleri yönetir. Kaydedilenler ve çekim listesi yalnızca ilgili tarayıcıda tutulur. Bazı kaynaklar gömülü gösterimi engellediğinden ayrı sekme seçeneği vardır. Temsili görseller yapay zekâ ile üretilmiştir.

## Yayınlama

Statik hosting için çıktı dizini dist, derleme komutu npm run build. Alternatif olarak web dizini doğrudan sunulabilir. Yerel geliştirme sunucusunu internete açmayın.
