/* ============================================================================
   MODÜL KAYIT DEFTERİ
   Yeni bir HTML dosyasını `modules/` klasörüne koyduğunuzda buraya tek bir
   obje eklemeniz yeterlidir (type: "file-html", filePath: "modules/dosya.html").
============================================================================ */
window.BUILTIN_MODULES = [
  {
    id: "ornek-not-hucre-membrani",
    category: "notes",
    type: "native-note",
    title: "Hücre Zarı ve Madde Taşınımı",
    tag: "Örnek Ders Notu",
    description: "Aktif/pasif taşınım mekanizmaları, ozmoz ve iyon kanalları üzerine bölüm bazlı takip destekli interaktif ders notu.",
    sections: [
      {
        id: "sec-1",
        title: "1. Akıcı Mozaik Modeli ve Fosfolipid Çift Tabakası",
        body: "<p>Hücre zarı, hidrofilik baş ve hidrofobik kuyruk kısımlarından oluşan <strong>fosfolipid çift tabakası</strong> içine gömülü integral ve periferik proteinlerden meydana gelir.</p><div class='callout'><strong>Sınav İpucu:</strong> Kolesterol molekülleri düşük sıcaklıklarda zarın donmasını engellerken yüksek sıcaklıklarda aşırı akışkanlığı sınırlar.</div><ul><li>Seçici geçirgenlik küçük ve polar olmayan moleküllerin (O₂, CO₂) doğrudan geçişine izin verir.</li><li>Yüklü iyonlar (Na⁺, K⁺, Ca²⁺) için özel kanal veya taşıyıcı proteinler gerekir.</li></ul>"
      },
      {
        id: "sec-2",
        title: "2. Pasif Taşınım: Basit ve Kolaylaştırılmış Difüzyon",
        body: "<p>Enerji (ATP) harcanmadan, maddelerin <strong>yüksek konsantrasyondan düşük konsantrasyona</strong> doğru hareketidir.</p><ul><li><strong>Basit Difüzyon:</strong> Lipitte çözünen maddeler ve gazlar doğrudan fosfolipid tabakadan geçer.</li><li><strong>Kolaylaştırılmış Difüzyon:</strong> Glukoz (GLUT taşıyıcıları) gibi polar moleküller taşıyıcı proteinlerle geçer ve doygunluk (Vmax) kinetiği gösterir.</li></ul>"
      },
      {
        id: "sec-3",
        title: "3. Aktif Taşınım ve Na⁺/K⁺-ATPaz Pompası",
        body: "<p>Maddelerin elektrokimyasal gradiente karşı ATP kullanılarak taşınmasıdır. En klasik örneği <strong>Na⁺/K⁺-ATPaz</strong> pompasıdır.</p><div class='callout'><strong>Stokiyometri:</strong> Her 1 ATP hidrolizi karşılığında <strong>3 Na⁺ hücre dışına</strong>, <strong>2 K⁺ hücre içine</strong> pompalanır.</div>"
      }
    ]
  },
  {
    id: "ornek-quiz-temel-kavramlar",
    category: "quiz",
    type: "native-quiz",
    title: "Örnek İnteraktif Quiz: Fizyoloji & Öğrenme Bilimi",
    tag: "Örnek Quiz • 4 Soru",
    description: "Doğru-yanlış takibi, soru açıklamaları ve kaldığınız sorudan devam etme özelliğini test edebileceğiniz örnek quiz.",
    questions: [
      {
        id: "q1",
        prompt: "Na⁺/K⁺-ATPaz pompası her 1 ATP molekülü harcadığında iyonları hangi yönde ve oranda taşır?",
        options: [
          "2 Na⁺ dışarı, 3 K⁺ içeri",
          "3 Na⁺ dışarı, 2 K⁺ içeri",
          "3 Na⁺ içeri, 2 K⁺ dışarı",
          "1 Na⁺ dışarı, 1 K⁺ içeri"
        ],
        correctIndex: 1,
        explanation: "Na⁺/K⁺-ATPaz pompası hücre içinden 3 Na⁺ iyonunu dışarı atarken hücre dışından 2 K⁺ iyonunu içeri alır."
      },
      {
        id: "q2",
        prompt: "Aşağıdakilerden hangisi kolaylaştırılmış difüzyonun karakteristik özelliklerinden biridir?",
        options: [
          "Doğrudan ATP hidrolizi gerektirir",
          "Taşıyıcı doygunluğu (Vmax) gösterir",
          "Düşük konsantrasyondan yüksek konsantrasyona çalışır",
          "Sadece gaz molekülleri için geçerlidir"
        ],
        correctIndex: 1,
        explanation: "Kolaylaştırılmış difüzyon ATP harcamaz ancak belirli sayıda taşıyıcı protein kullandığı için Vmax doygunluğu gösterir."
      },
      {
        id: "q3",
        prompt: "Aktif hatırlama (active recall) ve aralıklı tekrar yöntemlerinin uzun süreli belleğe temel katkısı nedir?",
        options: [
          "Metni pasif biçimde tekrar okumayı hızlandırır",
          "Bilgiyi geri çağırma yollarını güçlendirerek unutma eğrisini yavaşlatır",
          "Yalnızca görsel hafızayı çalıştırır",
          "Kısa süreli belleğin kapasitesini sınırsız yapar"
        ],
        correctIndex: 1,
        explanation: "Bilgiyi bellekten aktif olarak çağırmak sinaptik erişim yollarını kuvvetlendirir ve kalıcılığı artırır."
      },
      {
        id: "q4",
        prompt: "Hipertonik bir ortama konulan eritrosit hücresinde hangi durum gözlenir?",
        options: [
          "Su alarak şişer ve hemoliz olur",
          "Su kaybederek büzülür (krenasyon)",
          "Hacmi hiç değişmez",
          "Aktif olarak su pompalar"
        ],
        correctIndex: 1,
        explanation: "Hipertonik ortamda hücre dışındaki çözünmüş madde yoğunluğu daha yüksek olduğu için su ozmozla dışarı çıkar."
      }
    ]
  },
  {
    id: "ornek-flashcard-aktif-hatirlama",
    category: "flashcard",
    type: "native-flashcard",
    title: "Aktif Hatırlama Flashcard Destesi",
    tag: "Örnek Deste • 5 Kart",
    description: "Kart çevirme, 'Biliyorum / Tekrar Et' işaretleme ve kaldığınız kartı kalıcı kaydetme demosu.",
    cards: [
      { id: "c1", front: "Ozmoz nedir?", back: "Suyun, yarı geçirgen bir zardan çözünen derişiminin düşük olduğu ortamdan yüksek olduğu ortama doğru net difüzyonudur." },
      { id: "c2", front: "Tipik bir nöronun dinlenim zar potansiyeli yaklaşık kaç mV'dir?", back: "Yaklaşık -70 mV (hücre içi dışarıya göre negatif yüklüdür)." },
      { id: "c3", front: "Depolarizasyon sırasında voltaj kapılı hangi kanallar hızla açılır?", back: "Voltaj kapılı Na⁺ kanalları hızla açılır ve hücre içine sodyum girişi olur." },
      { id: "c4", front: "Frank-Starling yasası neyi ifade eder?", back: "Kalbin diyastol sonu hacmi (önyük) arttıkça miyokard liflerinin gerilimi ve atım hacmi artar." },
      { id: "c5", front: "Sürfaktan maddesinin alveollerdeki temel görevi nedir?", back: "Alveol yüzey gerilimini azaltarak ekspirasyon sonunda alveollerin kollabe olmasını önler." }
    ]
  },
  {
    id: "ornek-sim-3d-molekul-dalga",
    category: "sim",
    type: "native-sim",
    title: "İnteraktif 3D Dönüşlü Küre & Dalga Modeli",
    tag: "Örnek 3D Simülasyon",
    description: "Tamamen çevrimdışı çalışan 3D tel kafes projeksiyon ve harmonik dalga simülatörü. Ayarladığınız parametreler otomatik kaydedilir."
  },
  {
    id: "ornek-harici-html-modul",
    category: "quiz",
    type: "file-html",
    filePath: "ornek-harici-modul.html",
    title: "Harici HTML Modülü Örneği (modules/ klasöründen)",
    tag: "Harici .html Dosyası",
    description: "modules/ klasöründeki bağımsız bir .html dosyasının portala nasıl entegre edildiğini ve otomatik ilerleme bildirdiğini gösterir."
  }
];
