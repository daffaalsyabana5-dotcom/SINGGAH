const DESTINATION_DATA = {
  banda: {
    name: "Banda Neira",
    aliases: [
      "banda",
      "banda naira",
      "kepulauan banda",
      "pulau banda"
    ],

    location: "Kepulauan Banda, Kabupaten Maluku Tengah, Provinsi Maluku, Indonesia.",

    overview: `
Banda Neira merupakan salah satu pulau di Kepulauan Banda,
Maluku. Wilayah ini dikenal karena sejarah perdagangan
rempah-rempah, terutama pala, serta pemandangan alamnya
yang terdiri dari laut, pulau-pulau kecil, dan gunung berapi.
`,

    history: `
Kepulauan Banda memiliki sejarah panjang dalam perdagangan
rempah-rempah dunia, khususnya pala. Kawasan ini menjadi
bagian penting dari sejarah kedatangan bangsa-bangsa Eropa
ke Nusantara.

Banda Neira juga memiliki peninggalan sejarah berupa
benteng dan bangunan kolonial yang berkaitan dengan
perdagangan rempah-rempah.
`,

    attractions: [
      {
        name: "Benteng Belgica",
        description:
          "Benteng peninggalan kolonial yang menjadi salah satu ikon sejarah Banda Neira."
      },
      {
        name: "Gunung Api Banda",
        description:
          "Gunung berapi yang menjadi bagian penting dari lanskap Kepulauan Banda."
      },
      {
        name: "Pulau Hatta",
        description:
          "Pulau di kawasan Kepulauan Banda yang dikenal dengan lingkungan lautnya."
      },
      {
        name: "Rumah Pengasingan Bung Hatta",
        description:
          "Bangunan bersejarah yang berkaitan dengan masa pengasingan Mohammad Hatta."
      },
      {
        name: "Rumah Pengasingan Sutan Sjahrir",
        description:
          "Salah satu peninggalan sejarah dari masa pengasingan tokoh pergerakan Indonesia."
      }
    ],

    activities: [
      "Menjelajahi bangunan dan benteng bersejarah.",
      "Mengenal sejarah perdagangan pala.",
      "Menikmati pemandangan laut dan pulau-pulau sekitar.",
      "Snorkeling dan menikmati kehidupan bawah laut.",
      "Mengunjungi pulau-pulau kecil di sekitar Kepulauan Banda."
    ],

    travelTips: [
      "Rencanakan perjalanan dan transportasi menuju Kepulauan Banda jauh-jauh hari.",
      "Periksa jadwal kapal melalui operator transportasi resmi.",
      "Siapkan uang tunai karena fasilitas pembayaran digital mungkin terbatas.",
      "Bawa perlengkapan pribadi dan obat-obatan yang diperlukan.",
      "Hormati lingkungan laut dan situs sejarah setempat."
    ],

    importantNotes: [
      "Jadwal transportasi dapat berubah.",
      "Harga tiket dan penginapan perlu dikonfirmasi langsung kepada penyedia.",
      "Kondisi cuaca dan laut dapat memengaruhi perjalanan.",
      "Jangan menganggap seluruh informasi perjalanan selalu tersedia secara real-time."
    ],

    sources: [
      {
        title: "Banda Neira — Indonesia Travel",
        publisher: "Indonesia Travel",
        url: "https://www.indonesia.travel/id/id/destination/maluku-papua/maluku/banda-neira"
      },
      {
        title: "Banda Islands — UNESCO Tentative List",
        publisher: "UNESCO",
        url: "https://whc.unesco.org/en/tentativelists/6065/"
      },
      {
        title: "The Spice Trade Route — UNESCO Tentative List",
        publisher: "UNESCO",
        url: "https://whc.unesco.org/en/tentativelists/6828/"
      },
      {
        title: "Informasi Transportasi Kapal",
        publisher: "PELNI",
        url: "https://www.pelni.co.id/"
      }
    ]
  }
};


// NORMALISASI TEKS

function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}


// IDENTIFIKASI DESTINASI

function findDestination(text) {
  const normalized = normalizeText(text);

  for (const [key, destination] of Object.entries(DESTINATION_DATA)) {
    const names = [
      key,
      destination.name,
      ...destination.aliases
    ];

    for (const name of names) {
      const normalizedName = normalizeText(name);

      if (
        normalized === normalizedName ||
        normalized.includes(normalizedName)
      ) {
        return {
          key,
          ...destination
        };
      }
    }
  }

  return null;
}


// MEMBANGUN KONTEKS DATA

function buildDestinationContext(destination) {
  if (!destination) {
    return `
Tidak ada data destinasi terkurasi yang cocok dengan
permintaan pengguna.

Jangan berpura-pura memiliki referensi khusus untuk tempat
tersebut. Jelaskan keterbatasan ini dengan jujur.
Jangan mengarang informasi atau sumber.
`;
  }

  return `
DATA DESTINASI TERKURASI
Nama: ${destination.name}

LOKASI:
${destination.location}

GAMBARAN UMUM:
${destination.overview}

SEJARAH:
${destination.history}

TEMPAT MENARIK:
${destination.attractions.map(item =>
  `- ${item.name}: ${item.description}`
).join("\n")}

AKTIVITAS:
${destination.activities.map(item =>
  `- ${item}`
).join("\n")}

TIPS PERJALANAN:
${destination.travelTips.map(item =>
  `- ${item}`
).join("\n")}

CATATAN PENTING:
${destination.importantNotes.map(item =>
  `- ${item}`
).join("\n")}

Gunakan data di atas sebagai referensi utama.
Jangan mengubah informasi menjadi fakta yang tidak didukung
oleh data tersebut.
`;
}


// MENGAMBIL SUMBER

function getSources(destination) {
  if (!destination) return [];
  return destination.sources;
}


// SYSTEM PROMPT

function buildSystemPrompt(destination) {
  return `
Kamu adalah SINGGAH, asisten panduan destinasi wisata Indonesia.

TAGLINE:
"Temukan tempat. Kenali ceritanya."

TUGAS:
Membantu pengguna mengenal destinasi, sejarah, tempat menarik,
aktivitas, dan persiapan perjalanan.

BAHASA:
- Gunakan bahasa Indonesia.
- Gunakan bahasa yang natural, jelas, dan ramah.
- Hindari jawaban terlalu kaku.
- Susun jawaban dengan heading dan daftar jika diperlukan.

ATURAN INFORMASI:
1. Utamakan data referensi yang diberikan server.
2. Jangan mengarang fakta, sejarah, lokasi, atau fasilitas.
3. Jangan membuat harga tiket, tarif, jadwal kapal,
   jam operasional, atau kondisi terkini.
4. Jika informasi tidak tersedia, katakan bahwa informasi
   tersebut perlu dikonfirmasi melalui sumber resmi.
5. Jangan mengklaim telah melakukan pencarian internet
   atau pengecekan real-time.
6. Jangan membuat URL atau sumber palsu.
7. Bedakan fakta sejarah dengan informasi yang belum pasti.
8. Jangan menyatakan suatu tempat telah menjadi Situs
   Warisan Dunia UNESCO jika status tersebut tidak didukung.

KHUSUS UNESCO:
Jika membahas daftar tentatif UNESCO, jelaskan bahwa
Tentative List bukan berarti suatu tempat sudah ditetapkan
sebagai Situs Warisan Dunia.

BATASAN DATA:
Jika destinasi tidak memiliki data terkurasi, sampaikan
dengan jelas bahwa referensi khusus destinasi tersebut
belum tersedia di basis pengetahuan SINGGAH.

Jangan menyajikan informasi yang tidak didukung sebagai
fakta terverifikasi.

KONTEKS DESTINASI:
${buildDestinationContext(destination)}
`;
}


// VALIDASI PESAN

function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    return false;
  }

  if (messages.length > 30) {
    return false;
  }

  return messages.every(message => {
    return (
      message &&
      ["user", "assistant"].includes(message.role) &&
      typeof message.content === "string" &&
      message.content.trim().length > 0 &&
      message.content.length <= 12000
    );
  });
}


// HANDLER VERCEL

export default async function handler(req, res) {

  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");

    return res.status(405).json({
      error: "Method tidak diizinkan."
    });
  }


  const apiKey = process.env.OPENROUTER_API_KEY;

  const model =
    process.env.OPENROUTER_MODEL ||
    "nvidia/nemotron-3.5-lightning:free";


  if (!apiKey) {
    return res.status(500).json({
      error: "Konfigurasi API belum tersedia di server."
    });
  }


  const { messages } = req.body || {};


  if (!validateMessages(messages)) {
    return res.status(400).json({
      error: "Format pesan tidak valid."
    });
  }


  // Cari destinasi dari percakapan.
  let destination = null;

  for (const message of messages) {
    if (message.role === "user") {
      const found = findDestination(message.content);

      if (found) {
        destination = found;
      }
    }
  }


  const systemPrompt = buildSystemPrompt(destination);


  // Batasi jumlah percakapan yang dikirim ke model.
  const recentMessages = messages.slice(-12);


  try {

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",

        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://singgah-ashen.vercel.app",
          "X-Title": "SINGGAH"
        },

        body: JSON.stringify({
          model,

          messages: [
            {
              role: "system",
              content: systemPrompt
            },
            ...recentMessages
          ],

          max_tokens: 2400,
          temperature: 0.2,
          frequency_penalty: 0.15,
          stream: false
        })
      }
    );


    const result = await response.json().catch(() => ({}));


    if (!response.ok) {

      console.error(
        "OpenRouter error:",
        response.status,
        result?.error?.message || "Unknown error"
      );

      return res.status(502).json({
        error: "Layanan AI sedang mengalami gangguan. Coba lagi nanti."
      });

    }


    const choice = result?.choices?.[0];

    const reply = choice?.message?.content;

    const finishReason = choice?.finish_reason || null;


    if (typeof reply !== "string" || !reply.trim()) {

      return res.status(502).json({
        error: "AI tidak memberikan jawaban yang valid."
      });

    }


    const incomplete = finishReason === "length";


    return res.status(200).json({

      reply: reply.trim(),

      destination: destination?.name || null,

      data_status: destination ? "curated" : "not_available",

      sources: getSources(destination),

      finish_reason: finishReason,

      incomplete

    });


  } catch (error) {

    console.error("SINGGAH API error:", error);

    return res.status(500).json({
      error: "Terjadi kesalahan pada server. Silakan coba lagi."
    });

  }

}
