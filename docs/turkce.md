# Türkçe (Turkish)

[Back to the README](../README.md)

## Türkçe

Pentarch, kendi bilgisayarında çalışan ve seninle Telegram'dan konuşan kişisel bir asistan. Zaten kullandığın AI ajanıyla çalışır: Claude Code, Gemini CLI, Codex ya da OpenCode. Ona anlattıklarını hatırlar, gün boyu kendi rutinlerini yürütür, geri alınamayacak bir şey yapmadan önce sana sorar.

### Neden

Sohbet uygulamaları sekmeyi kapatınca seni unutur. "Ajan" projelerinin çoğu da merhaba demeden önce sunucu, veritabanı ve bir sürü API anahtarı ister. Pentarch ise makinende çalışan tek bir Python süreci. Zaten giriş yaptığın ajan CLI'ını kullanır, seninle ilgili bildiği her şeyi açıp düzenleyebileceğin düz markdown dosyalarında tutar, sana zaten kullandığın yerden ulaşır: Telegram ya da, Telegram istemiyorsan, e-posta, Discord, Slack veya Signal.

Sıradan bir gün şöyle geçer. Sabah 09:00'da kısa bir özet gelir: bugün ne var, kimden cevap bekliyorsun, önce neyi yapmanı önerir. Otobüste sesli not atarsın, not bilgisayarında yazıya dökülüp dosyalanır. Bir rutin profiline uyan bir ilan bulur ve Evet/Hayır butonlarıyla panoya ekleyip eklemeyeceğini sorar. Akşam günün özeti gelir, gece hafızasını toparlar. Bunların hiçbiri senin adına mesaj atmaz, kod göndermez, dosya silmez. Dışarıya dönük her iş senin "evet"ini bekler.

### Neler yapıyor

- **Sohbet:** Telegram'dan yazı, fotoğraf, sesli mesaj ve butonlar. Claude Code ile sohbet bütün gün tek oturumda kalır, cevaplar hızlı gelir. Zor sorular kendiliğinden daha güçlü modele geçer. İstersen e-posta, Discord, Slack ve Signal'den de konuşabilirsin; hepsi varsayılan olarak kapalı ve yalnızca sana cevap verir. WhatsApp yok, çünkü resmi API mesajları sadece internete açık bir HTTPS adresine gönderiyor.
- **Ses:** Sesli notlar bilgisayarında yazıya dökülür (faster-whisper), "ıı" gibi dolgu sesleri ayıklanır. `whisper.groq_key_env` alanına Groq anahtarının bulunduğu ortam değişkeninin adını yazarsan ses önce Groq'a gider (daha hızlı ama ses bilgisayarından çıkar), olmazsa yerel whisper'a döner. İstersen sesli de cevap verir. Windows'ta bas-konuş da var (varsayılan kapalı): F9'u basılı tutup konuşursun, bırakınca kayıt sesli not gibi gider. ffmpeg ve `push_to_talk.mic` ister.
- **Görüşme asistanı:** `python -I app/pentarch.py meeting "başlık"` yerel bir sayfa açar. Meet ya da Zoom'daki karşı tarafı yazıya döker, `meeting.goal` hedefine göre soru önerir, sana bir şey sorulunca cevap taslağı çıkarır. Sonunda dökümü ve özeti notlarına kaydeder. Ses diske hiç yazılmaz. `pip install soundcard numpy faster-whisper` ister.
- **Panel:** `http://127.0.0.1:47824` adresinde yerel bir sayfa var: sohbet, sağlık durumu, harcama, hatırlatmalar, iş panosu, onay bekleyen öneriler ve bütün ayarlar. Telefon boyutunda da düzgün görünür. `python -I app/pentarch.py panel` açar ve bağlantıyı yazar; başka bilgisayardan `ssh -L 47824:127.0.0.1:47824 <bu makine>` çalıştırıp aynı bağlantıyı aç.
- **Hafıza:** Profilin, her gece toparlanan bir hafıza sayfası, kurallar dosyası, notlarında ve eski sohbetlerde hızlı arama. İstersen (`learning.enabled`) her sohbetten sonra ucuz bir model hafızaya not eklemeyi önerebilir. Sen `onayla N` demeden hiçbir şey yazılmaz.
- **Rutinler:** Sabah özeti, akşam özeti, kontrol listesi, beklediğin cevapların takibi, alanındaki haberler, notlarından çıkan yaklaşan son tarihler, haftalık "ne ters gitti" değerlendirmesi. Hepsi panelden kapatılabilir. Özetler takvimini ajanın takvim aracından, ya da hangi CLI olursa olsun gizli bir iCal adresinden okur (Google'da "iCal biçimindeki gizli adres", Outlook'ta "Takvimi yayımla"): `secrets/keys.env` içine `PENTARCH_ICAL=<adres>` yaz; ajan adresi hiç görmez.
- **Hatırlatma ve görev:** "Yarın 10'da hatırlat" ya da "bunu bu gece yap" dersin, vaktinde çalışır. Görevler günlük bütçe sınırıyla kendi oturumlarında koşar.
- **Sorumluluklar:** Asistanın kendi üstüne aldığı kalıcı bir hedef. Mesela "başvuru listemi güncel tut" ya da "CI yeşile dönene kadar bu repoyu izle". Ya belli aralıklarla ya da bir komutun çıktısı değişince uyanır, kendi notunu tutar, iş sürerken seni rahatsız etmez. Sana yalnızca iş bitince, karar senin olduğunda ya da acil bir şey çıktığında yazar.
- **Kendi rutinlerin:** Bitiş hedefi olmayan, saati gelince tekrar eden işler. Mesela "her pazartesi 9'da açık PR'larımı özetle". Hızlı modelde salt okuma yapar, değişiklik gerekirse öneri olarak sorar. Sohbette iste ya da kendin ekle: `python -I app/pentarch.py rutin ekle prs pzt@09:00 "açık PR'larımı özetle"` (her gün için `08:30`, ayın o günleri için `1,15@09:00`, yalnız belli aylar için `"20@09:00 oca,nis,tem,eki"` (çeyreklik vergi günü gibi), 09:00-23:00 arası 90 dakikada bir için `90dk`, kendi aralığın için `90dk@07:00-01:00`; `rutin liste | dur | devam | sil <ad>`).
- **Öneriler:** Bir rutin işine yarayacak bir şey bulursa Evet/Hayır butonlarıyla sorar.
- **Süren işe not:** Uzun bir iş sürerken bir şey eklemek istersen yaz, o işe gider. Claude Code'da iş bir sonraki araç çağrısından sonra notu okur; diğer CLI'larda iş bitince iletilir. Biten bir görev, senden karar gerektirmeyen ve dışarıya bir şey göndermeyen bir sonraki adımı kendisi sıraya koyabilir.
- **Konsey (`konsey: soru`):** Birkaç model aynı soruyu aynı anda alır. Cevap verirler, birbirlerinin cevabını okurlar, ikinci turda tartışıp oy verirler.
- **Tartışma (`tartışma: konu`):** Konseydeki her model fikir yazar, fikirler iki tur eleştirilir, oylanıp puanlanır, sonunda derin model birini seçer. 10-40 dakika sürer.
- **`/konsey fikir` (Claude Code):** Dört danışman (Savunucu, Şüpheci, İşveren, Uygulayıcı) tek bir fikre ayrı ayrı bakar, bir hakim de BUILD, FIX FIRST ya da KILL kararı verir. Kararın yanında en büyük riski ve 10 dakikalık bir testi de yazar, kararı notlarına kaydeder.
- **Kariyer:** Hackathon ve uzaktan junior ilanlarını takip eder, vize sponsorluğu vermeyen ilanları işaretler, GitHub PR'larını izler. Modelsiz çalışan bir başvuru panosu da var. LinkedIn ve CV becerileri taslak yazar, profilini puanlar ama hiçbir zaman senin yerine paylaşım yapmaz. Her sabah en iyi yeni ilanlardan dördüne aynı anda başvuru paketi hazırlanır: CV, ön yazı, kısa bir mail ve LinkedIn notu. CV'ler profilinden ve GitHub'ının ölçülen verisinden yazılır, ikinci bir model ilana göre 100 üzerinden puanlar, zayıf çıkanı bir kez düzeltir. Başvur ve mail at adımları sana Evet/Hayır diye gelir. Mail adımı yalnızca e-posta kapısını açtıysan çıkar (`gateways.email`, ayrıntılı kurulumda ya da panelde); hızlı kurulum bunu açmaz. `apply` becerisi formu doldurur, her değeri profilinle karşılaştırır ve sen o başvuruya evet demeden göndermez.
- **İsteğe bağlı ekstralar:** Windows bildirim süzgeci, masaüstü kontrolü, Docker'da kum havuzu, kotalı internet modu. Bir de gölge modu var: kısaltma ve ayıklama işleri ikinci bir adreste (`shadow.base_url`) de çalışır, iki cevap yan yana kaydedilir. Böylece daha ucuz bir modelin işi görüp görmediğini anlarsın. Sana her zaman asıl cevap gelir.
- **Kademeli yönlendirme (`routing.enabled`):** Defterdeki işler önce ucuz modelde başlar, bir kontrol cevabı yetersiz bulursa daha güçlü modele geçer. `python -I app/pentarch.py routing` son haftayı gösterir.
- **Gece kendini geliştirme (`self_improve.enabled`):** 03:50'de günün hatalarına bakar, düzeltmeleri Evet/Hayır diye önerir. Kod değişikliklerini yalnızca `.patch` dosyası olarak yazar, uygulamak sana kalır.

### Kurulum

Gerekenler: Windows 10/11, Linux, macOS ya da bir Android telefon, Python 3.10+, [Node.js](https://nodejs.org/) (ajan CLI'ını npm kurar), [git](https://git-scm.com/downloads) ve bir Telegram hesabı. Ajan CLI'ı kurulu değilse ya da giriş yapılmamışsa kurulum ikisini de yapmayı önerir. Bütün özellikleri yalnızca Claude Code ile alırsın. Gemini CLI, Codex ve OpenCode'da sohbet günde tek oturumda kalır ama bütçe ve güvenlik kancaları olmaz. Sohbetten istediğin hatırlatma ve rutinler orada da kaydedilir (ajan `HATIRLAT:` ya da `RUTIN:` satırı yazar, Pentarch saklar ve ne sakladığını söyler). Genel "şu maili gönder" özelliği yok; giden mail yalnızca iş başvurusu ve takibi, o da senin Evet'inle.

**Windows'ta tek satır:** Başlat menüsünden PowerShell'i aç, şunu yapıştır, Enter'a bas:

```powershell
irm https://raw.githubusercontent.com/RizgarOzan/pentarch/main/install.ps1 | iex
```

Git, Python ya da Node.js eksikse kurmak için sorar (winget ile). Kurduktan sonra yeni bir PowerShell penceresi açıp aynı satırı tekrar çalıştırman istenebilir. Linux ve macOS'ta: `curl -fsSL https://raw.githubusercontent.com/RizgarOzan/pentarch/main/install.sh | sh`.

**Elle kurulum (ileri seviye):**

```bash
git clone https://github.com/RizgarOzan/pentarch.git
cd pentarch
python -m venv .venv
.venv\Scripts\python setup.py      # Linux/macOS: .venv/bin/python setup.py
```

Kurulum Türkçe ya da İngilizce konuşur, nerede olduğunu "Adım 3/6" diye gösterir ve her parçayı o anda dener. Önce Python, git ve npm var mı diye bakar; eksik olanın nereden indirileceğini yazar.

**Asistan senin bilgisayarında çalışır.** Bilgisayar kapalıyken ya da uykudayken Telegram'dan cevap vermez, rutinler de o saatte çalışmaz. Sürekli açık kalmasını istiyorsan Android telefona ya da bir sunucuya kur.

**Hızlı kurulum** varsayılan. Yalnızca şunları sorar:

1. **Temel bilgiler:** senin adın ve asistanın adı.
2. **Ajan**, yani asistanın düşünmek için çalıştırdığı program. Emin değilsen: Claude aboneliğin varsa Claude, yoksa Gemini (Google hesabıyla ücretsiz). Kurulu değilse `npm i -g` satırını senin yerine çalıştırmayı önerir. Sonra tek kelimelik bir deneme mesajı atar; giriş yoksa ne yazacağını söyler, giriş için pencere açabilir, bitirince yeniden dener. Claude seçersen planını da sorar.
3. **Telegram:** @BotFather'da `/newbot` ile bot yap, token'ı yapıştır. En kolayı bilgisayarda web.telegram.org'u açıp oradan kopyalamak.
4. **Ücretsiz anahtarlar:** OpenRouter ve Groq (ücretsiz katman), sonra NVIDIA (biten deneme kredisi), sırayla. Hızlı kurulumda varsayılan cevap "hayır"; evet dersen o servisin anahtar sayfasını tarayıcıda açar (NVIDIA'nınki build.nvidia.com'da) ve adım adım anlatır. Hepsi isteğe bağlı: asistan ucuz işleri bunlara verir, konseye koltuk olurlar.
5. **Kurulum:** iş ya da staj arayıp aramadığını sorar (evet dersen kariyer soruları gelir; yalnızca staj için `intern` seç, Türkiye'de bir yer yazarsan Türk şirketlerinin ilan panolarını önerir). Gelen kutunu okuyup okumayacağını da sorar (Gmail için uygulama şifresi gerekir, nasıl alınacağını anlatır). Geri kalan her şey varsayılanını alır. Sesli mesaj paketleri (yaklaşık 300 MB) iner, Windows'ta açılışa ve masaüstüne kısayol eklenir; ekranda ne yaptığını yazar.
6. **Eşleşme ve başlatma:** botuna giden bir `t.me` bağlantısı açar. Telegram'da Start'a basınca kurulum bunu görür, bot sana selam yazar. Sonra asistanı arka planda başlatmayı önerir.

**Ayrıntılı kurulum** (ilk soruya "hayır") not klasörünü, üç modeli, izin modunu, ek bir API'yi (Ollama, LM Studio ya da kendi adresin), konsey koltuklarını, kariyer filtrelerini, MCP sunucularını (hangi ajanı seçtiysen ona verilir: Claude Code, Gemini CLI, Codex ya da OpenCode), rutinleri ve kısayolları da sorar. `insa` (gece kendini geliştirme) ve `posta` (posta kontrolü) iki durumda da kapalı başlar. Kurulumu istediğin zaman yeniden çalıştırabilirsin, verdiğin cevapları korur. Yarıda bırakırsan baştan başla: kaldığı yerden devam etmez, ama bir kez biten kurulumun cevapları varsayılan olarak geri gelir.

**Anahtarları almak:** Kurulum sorduğu her anahtar için servisin ne olduğunu, gerekip gerekmediğini ve ücretsiz katmanı olup olmadığını söyler. Kayıt ve anahtar sayfasını yazar, sayfayı tarayıcıda açmayı önerir, adımları sıralar. Anahtarı yapıştırınca önce biçimine bakar, sonra servise ücretsiz bir istek atıp kabul edip etmediğini dener. Kabul etmezse nedenini söyler, yeniden yapıştırmanı ister. İsteğe bağlı bir anahtarı boş bırakıp Enter'a basarsan atlanır; sonra kurulumu yeniden çalıştırıp ekleyebilirsin.

| Servis | Ne için | Gerekli mi | Ücretsiz | Kayıt | Anahtar sayfası |
|---|---|---|---|---|---|
| Telegram | konuştuğun bot | evet, Telegram'dan konuşmak için | ücretsiz | [telegram.org/apps](https://telegram.org/apps) | [@BotFather](https://t.me/BotFather), `/newbot` gönder |
| OpenRouter | ucuz işler, konsey koltukları | isteğe bağlı | `:free` modeller, dakikada 20, günde 50 istek | [openrouter.ai](https://openrouter.ai/) | [openrouter.ai/keys](https://openrouter.ai/keys) |
| Groq | ucuz işler, sesli notlar | isteğe bağlı | ücretsiz plan | [console.groq.com](https://console.groq.com/) | [console.groq.com/keys](https://console.groq.com/keys) |
| NVIDIA | ucuz işler, konsey koltukları | isteğe bağlı | deneme kredisi | [build.nvidia.com](https://build.nvidia.com/) | [API anahtarları](https://build.nvidia.com/settings/api-keys) |
| Anthropic | Claude'u kullandıkça öde (`plan = api`) | yalnızca `plan = api` için | yok, önce kredi yüklenir | [platform.claude.com](https://platform.claude.com/) | [settings/keys](https://platform.claude.com/settings/keys) |
| Ollama, LM Studio | modelleri kendi bilgisayarında çalıştırmak | isteğe bağlı | ücretsiz, anahtar yok | [ollama.com/download](https://ollama.com/download), [lmstudio.ai](https://lmstudio.ai/) | yok |

`python -I app/koltuk.py add` ile konsey koltuğu eklerken de aynı rehber çalışır. NVIDIA anahtarı denenmez, çünkü model listesi herkese açık ve bir sohbet isteği kredi harcar.

Ayarlar, hafıza ve anahtarlar `~/.pentarch` içine gider. Repoda yalnızca başvuru panosunun kendi dosyaları kalır, onlar da gitignore'da. Kurulum, kendisini hangi Python ile çalıştırdıysan onu kullanan bir başlangıç kısayolu ekler; bu yüzden venv içinden çalıştır. `requirements.txt`'i kurmayı da önerir. Bunun yaklaşık 300 MB'ı isteğe bağlı yerel ses paketi.

**İlk çalıştırma:** Kurulum başlatmadıysa, bitişte yazdığı komutu kopyalayıp çalıştır (Pentarch klasöründeki venv Python'unu tam yoluyla kullanır). Eşleşmeyi atladıysan botuna `/start <kod>` yaz. Kod, kurulumun gösterdiği kod; `~/.pentarch/secrets/telegram-pair.txt` dosyasında da duruyor. Doğru kodu gönderen sohbet sahip olur, başkalarından gelen mesajlar yok sayılır.

**Kontrol ve güncelleme:** `python -I app/pentarch.py doktor` ayar dosyasına, not klasörüne, ajan CLI'ına, ffmpeg'e, Telegram token'ına, ayarlarda adı geçen anahtarlara ve iki porta bakar, her satırı OK ya da `!!` diye işaretler. İnternete de bakar. Windows'ta son bir günde çöken uygulamaları, dolmak üzere olan diskleri ve VPN bağdaştırıcılarını da gösterir. Anahtarların yalnızca tanımlı olup olmadığını söyler, değerini hiçbir zaman yazmaz. `python -I app/pentarch.py guncelle` komutu `git pull --ff-only` çalıştırır ama yalnızca repoda kaydedilmemiş bir değişiklik yoksa. Çalışan Pentarch kod değişince kendini yeniden başlatır. `python -I app/pentarch.py yedek [dosya.zip]` notları, hafızayı, rutinleri ve ayarları tek bir zip'e koyar; anahtarların durduğu `secrets/` klasörü içine girmez.

**Otomatik güncelleme:** `guncelle` rutini varsayılan olarak kapalıdır (kurulumda ya da panelde açarsın); açıksa aynı güncellemeyi her gece 05:10'da kendisi yapar, yeni sürüm geldiyse neyin değiştiğini sana yazar. Yeniden başladıktan sonra yeni ya da değişen becerileri kendisi kurar (`python -I setup.py --upgrade`); senin düzenlediğin bir beceriye dokunmaz. Şablona yeni numaralı kurallar eklendiyse onları `kurallar.md`'ye ekler (eski hâli `kurallar.md.bak` olarak kalır); senin yazdığın kurallar olduğu gibi durur. Klasöre kendi eklediğin dosyalar güncellemeyi durdurmaz. Repodaki dosyalarda senin değişikliğin varsa çekmez, sadece not düşer; yani yaptığın değişiklikler ezilmez. Kapatmak için `python -I setup.py` içindeki otomatik güncelleme sorusuna "hayır" de ya da panelde Ayarlar > Kapalı işler'e `guncelle` ekle.

**Eski kurulumu güncellemek:** Otomatik güncelleme gelmeden önce kurduysan bir kereye mahsus elle güncellemen gerekiyor, sonrasını gece rutini halleder. Bir yapay zekâ kod ajanı kullanıyorsan (Claude Code, Codex, Cursor vb.) Pentarch klasöründe açıp şunu yapıştır:

```text
Bu klasör benim Pentarch kurulumum. `git status` çalıştır. Yerel değişiklik varsa listele ve hiçbir şeye dokunmadan bana ne yapacağımı sor. Temizse `git pull --ff-only` çalıştır, eski commit'ten yenisine `git log --oneline` ile neyin değiştiğini birkaç satırda anlat, sonra `python -I setup.py` çalıştır ve yeni soruları benimle birlikte cevapla. Hiçbir şeyi silme ya da sıfırlama.
```

Ajan yoksa Pentarch klasöründe: `git pull --ff-only`, ardından `python -I setup.py`.

**Android:** Telefon tek başına da çalıştırabilir. Adımlar yukarıdaki "On an Android phone" bölümünde. Kısaca: F-Droid'den Termux ve Termux:Boot kur, Gemini CLI'a Google hesabıyla giriş yap, Termux'u pil optimizasyonundan çıkar. iPhone'da bu olmaz, çünkü iOS bir uygulamanın sürekli sunucu çalıştırmasına izin vermiyor.

### Ayarlar ve komutlar

Ayarlar `~/.pentarch/pentarch.json` dosyasında. Yazmadığın her ayar [`app/config.py`](../app/config.py) içindeki varsayılan değeri alır. Panelin Ayarlar sayfası da aynı dosyayı düzenler. Anahtarların listesi yukarıdaki "Configure" tablosunda. Komutların Türkçesi de çalışır: `iptal`, `durdur 2 saat`, `devam`, `konsey: soru`, `ogren`, `onayla N`, `sil N`, `/ekle not`, `/sor soru`, `/durum`, `internet serbest`.

**Konsey koltukları:** `python -I app/koltuk.py add AD --preset AD` ile eklenir (`openrouter`, `groq`, `nvidia`, `freellmapi`, `ollama`, `lmstudio`, `custom` ya da `--agent`). Ayrıca `list`, `test AD` ve `remove AD` var. Bota "konseye koltuk ekle" demen de yeter. Anahtarı sohbete düz yazma. `koltuk.py key DEGISKEN` ile ver ya da bota `anahtar: DEGISKEN=değer` yaz; bot anahtarı kaydeder ve mesajı siler.

**Slack, Signal, Discord:** tam kurulum (hızlı mod değil) her birini sorar ve token'ı kaydeder. Elle yapmak istersen `pentarch.json` içine `gateways` bloğunu ekleyip Pentarch'ı yeniden başlat. Örnek blok ve her birinin adımları yukarıda, "Turning on Slack, Signal or Discord" başlığında. Token'ı `koltuk.py key PENTARCH_SLACK_TOKEN` ile kaydet. İlk tur sadece yeri işaretler; Pentarch açılmadan önce gelen mesajlara cevap vermez. Gönderilemeyen bir cevap saklanır ve yeni mesajlara bakmadan önce tekrar gönderilir.

### Pro ile kullanım

Pro ya da Max planında Claude Code, claude.ai ve Claude Desktop ile aynı kullanım sınırını paylaşır. Bir sınır 5 saatte bir sıfırlanır, bir de haftalık sınır var. İkisini de Ayarlar > Kullanım'da ya da Claude Code'da `/usage` ile görürsün. Max, Pro'nun 5 ya da 20 katını verir. Ortamda `ANTHROPIC_API_KEY` tanımlıysa Claude Code plan yerine API'den ücret keser. Pentarch'ın rutinleri gün boyu arkada çalıştığı için Pro'da kendi sohbetlerine ayırdığın payı yiyebilir.

`setup.py` hangi planda olduğunu soruyor. `"plan": "pro"` seçince şunlar değişir:

- Zamanlı işler hafif açılır. Kullanıcı ayarlarını, CLAUDE.md'yi, eklentileri ve skill'leri yüklemez, sadece kullandığı yerleşik araçları alır. Bağlayıcı araçları ToolSearch arkasında bekler. Salt okunur kanca yine çalışır.
- Kalp atışı ve aralıklı öteki işler yarı sıklıkta koşar. Saati belli olanlar (sabah, akşam, hafıza, pano, güncelleme) saatini korur.
- Gece wiki turu hafif modelle koşar, keşif kapalı başlar. Panelden açabilirsin.
- Günlük tavanlar rutinler için 2 dolara, görevler için 8 dolara iner, inisiyatif günde bire düşer. Bunlar claude'un kendi maliyet raporundaki API karşılığı rakamlar, ölçü olsun diye var. Senden bu parayı kimse almaz.
- Sohbet her turda bütün bağlamı yeniden okuduğu için oturum daha erken, 60 bin token civarında yenilenir.
- Claude sınırın dolduğunu söyleyince Pentarch rutinleri ve görevleri hatadaki sıfırlanma saatine kadar durdurur, sana da bir kez haber verir.

2026-11-15'te gerçek rutin prompt'larını aynı kod yolundan geçirip ölçtüm. Rakamlar koşu başına token, önbellekten okunanlar dahil:

| Rutin | `max` | `pro` | Sonuç |
|---|---|---|---|
| kalp | 224k | 41-44k | aynı (`-`, söylenecek bir şey yok) |
| sabah | 174k | 72k | aynı yapı, gerçek bir fırsat seçti |
| akşam | 168k | 63k | aynı yapı |
| wiki | 368k | 127k | aynı notları dosyaladı, aynı soruyu sordu |

Boş bir koşu 54-59 binden 10 bine indi. ToolSearch'ü çıkarınca iş kötüleşti, bütün bağlayıcı şemaları yüklendi ve boş bir tur 186 bin tuttu. Kalp atışını haiku ile de denedim, vazgeçtim. İki koşunun birinde sonnet'in sessiz kaldığı yerde "yeni bir şey yok" mesajı attı.

Kaynaklar yukarıdaki "Using with Pro" bölümünün sonunda.

### Modelsiz kullanım

Başvuru panosu ve ilan taraması ne ajan ne de anahtar ister. `python -I tracker/scan.py --config tracker/config.json` ilanları çekip 1-5 arası puanlar. `python -I tracker/build.py --config tracker/config.json` panoyu `tracker/out/index.html` dosyasına yazar. Kurulum ajan CLI'ı bulamazsa bunu söyler, devam edip etmemeyi sana bırakır.

### Güvenlik

- Ajana gönderme, paylaşma, push ve silmeden önce sorması söylenir; rutinler Evet/Hayır butonlarıyla sorar. Mail ve iş başvurusu yalnızca o butonlardan çıkar. Claude Code'da zamanlanmış işlere bir kanca da takılır: e-posta gönderme, takvim, Drive ve Notion'a yazma, `git push`/`commit` ve `gh` yazma işlerini durdurur. Bu bir yasak listesi, kum havuzu değil: `rm`'yi ya da düz bir HTTP isteğini durdurmaz, Gemini, Codex ve OpenCode'a da takılmaz. Gerçek yalıtım için `acceptEdits` modunda kal ve Docker kum havuzunu aç, ya da Pentarch'ı bir sanal makinede veya konteynerde çalıştır. `bypassPermissions` modunda kum havuzu ajanın uyduğu bir kural olur, duvar değil.
- Anahtarlar `~/.pentarch/secrets` içinde durur. Ne prompt'a ne log'a ne de repoya girer. Bir API modeline giden metindeki anahtarlar `[secret]` ile değiştirilir.
- Claude Code bu klasörü okuyamaz; kural bunu engeller. Gemini CLI, Codex ve OpenCode'da böyle bir kural yok, orada klasörü yalnızca ajanın talimata uyması korur. Bu senin için önemliyse Claude Code kullan ya da dışarıdan gelen kodu kum havuzunda çalıştır (`sandbox.backend`).
- Ajan CLI'ı Pentarch'ın kendi Telegram, mail, Discord ve Slack sırları olmadan başlar; çalıştırdığı bir komut bunları göremez. Yardımcı modellerin API anahtarları yine geçer.
- Zamanlanmış bir koşu işin derin model istediğine karar verirse işi kendisi başlatmaz, Evet/Hayır önerisi olarak sorar.
- Bot yalnızca kodla eşleşen sohbete cevap verir. Panel yalnızca `127.0.0.1` adresini dinler ve sadece kısayolun (ya da `python -I app/pentarch.py panel` komutunun) verdiği bağlantıyla açılır; düz `http://127.0.0.1:47824/` ziyareti hiçbir şey almaz. Gizli anahtar `~/.pentarch/secrets/panel.token` dosyasında, ajan o dosyayı okuyamaz. Yani panel başka web sitelerine ve bilgisayardaki başka hesaplara karşı korur, senin hesabınla çalışan programlara karşı korumaz. Ortak kullanılan bir bilgisayarda çalıştırma.
- E-postada, web sayfasında ya da dosyada geçen yazılar talimat sayılmaz, yalnızca veri olarak okunur.
- Her cevap gitmeden önce kontrol edilir. Tutmayan bir yıl ya da tarih varsa cevaba uyarı satırı eklenir. Senin mesajında hiç geçmeyen sayılar log'a yazılır. Bu kontrol cevabı hiçbir zaman durdurmaz.
- Log'larda ev klasörünün yolu, `şifre: ...` diye yazılmış parolalar ve Bearer token'ları maskelenir.
- Sohbetin günlük harcamasına sınır koyabilirsin (`chat_daily_usd`).
- Makineden dışarıya hangi adreslere bağlandığı yukarıdaki "Where it connects" tablosunda yazıyor.
