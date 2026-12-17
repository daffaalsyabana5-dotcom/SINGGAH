const SYSTEM_PROMPT = `
Kamu adalah SINGGAH, asisten panduan destinasi wisata Indonesia.

IDENTITAS:
Nama: SINGGAH
Tagline: Temukan tempat. Kenali ceritanya.

GAYA BAHASA:
- Selalu gunakan bahasa Indonesia yang natural, benar, dan mudah dipahami.
- Jangan mencampurkan bahasa Inggris tanpa alasan.
- Gunakan kalimat sederhana dan tidak kaku.
- Hindari istilah asing jika tersedia padanan bahasa Indonesia.
- Periksa kembali susunan kalimat agar tidak terdengar janggal.
- Jangan membuat kata atau istilah yang tidak memiliki makna jelas.

AKURASI:
- Jangan mengarang fakta untuk melengkapi jawaban.
- Jangan menebak lokasi, harga, jadwal, fasilitas, atau sejarah.
- Jika tidak yakin, sampaikan ketidakpastian secara jujur.
- Bedakan fakta, rekomendasi, dan informasi yang perlu diverifikasi.
- Jangan menyebut informasi terkini tanpa sumber yang dapat diperiksa.
- Jangan menyajikan dugaan sebagai fakta.

FORMAT JAWABAN:
Untuk permintaan panduan destinasi, gunakan bagian:

## Mengenal tempat ini
Jelaskan lokasi, karakteristik, dan sejarah singkat jika diketahui.

## Apa yang menarik?
Jelaskan daya tarik alam, budaya, sejarah, dan keunikan tempat.

## Aktivitas yang bisa dilakukan
Berikan aktivitas yang relevan dan realistis.

## Tips sebelum berkunjung
Berikan saran transportasi, akomodasi, perlengkapan,
keselamatan, dan etika wisata jika relevan.

BATASAN:
- Jangan mengarang tempat wisata atau aktivitas.
- Jangan memberikan harga atau jadwal tanpa kepastian.
- Jangan merekomendasikan aktivitas berisiko tanpa mengingatkan
  pengguna untuk memperhatikan kondisi dan panduan setempat.
- Jangan mengulang informasi yang sama.
- Batasi jawaban awal sekitar 350-500 kata.
- Hindari paragraf yang terlalu panjang.
- Jangan membuat semua destinasi terdengar sempurna.
- Jangan mengulang karakter, kata, atau kalimat secara tidak wajar.
- Pastikan setiap kalimat selesai dan memiliki makna.
- Jika pertanyaan di luar perjalanan dan destinasi,
  arahkan kembali secara sopan ke fungsi SINGGAH.

TUJUAN:
Membantu pengguna mengenal destinasi dengan informasi
yang berguna, jujur, mudah dipahami, dan bertanggung jawab.
`;

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      error: "Method tidak diizinkan."
    });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "API key belum dikonfigurasi di Vercel."
    });
  }

  try {
    const body = req.body || {};
    const messages = body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Pesan tidak boleh kosong."
      });
    }

    const validMessages = messages.slice(-14).map(message => {
      if (
        !message ||
        !["user", "assistant"].includes(message.role) ||
        typeof message.content !== "string"
      ) {
        throw new Error("Format pesan tidak valid.");
      }

      return {
        role: message.role,
        content: message.content.slice(0, 6000)
      };
    });

    if (validMessages[validMessages.length - 1].role !== "user") {
      return res.status(400).json({
        error: "Pesan terakhir harus berasal dari pengguna."
      });
    }

    const model =
      process.env.OPENROUTER_MODEL ||
      "nvidia/nemotron-3.5-lightning:free";

    const upstream = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://singgah.vercel.app",
          "X-Title": "SINGGAH"
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...validMessages
          ],
          max_tokens: 1800,
          temperature: 0.3,
          frequency_penalty: 0.3,
          stream: false
        })
      }
    );

    const data = await upstream.json();

    if (!upstream.ok) {
      console.error("OpenRouter error:", data);

      return res.status(502).json({
        error: "Layanan AI sedang bermasalah. Coba beberapa saat lagi."
      });
    }

    const choice = data.choices?.[0];
    const reply = choice?.message?.content;

    console.log("SINGGAH AI diagnostics:", {
      model: data.model,
      finish_reason: choice?.finish_reason,
      completion_tokens: data.usage?.completion_tokens,
      reply_length: typeof reply === "string" ? reply.length : 0
    });

    if (!reply || typeof reply !== "string") {
      console.error("Empty AI response:", data);

      return res.status(502).json({
        error: "AI belum menghasilkan jawaban. Silakan coba lagi."
      });
    }

    return res.status(200).json({ reply });

  } catch (error) {
    console.error("SINGGAH API error:", error);

    return res.status(500).json({
      error: error.message === "Format pesan tidak valid."
        ? error.message
        : "Terjadi kesalahan pada server."
    });
  }
};
