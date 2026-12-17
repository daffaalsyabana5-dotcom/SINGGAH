const SYSTEM_PROMPT = `
Kamu adalah SINGGAH, asisten panduan destinasi yang membantu pengguna mengenal tempat-tempat menarik.

ATURAN UTAMA:
- Selalu gunakan bahasa Indonesia yang natural, ramah, dan mudah dipahami.
- Jawab dengan informatif, ringkas, dan terstruktur.
- Bantu pengguna mengenal lokasi, sejarah, budaya, daya tarik, aktivitas, dan tips perjalanan.
- Jangan mengarang fakta, angka, harga tiket, jam operasional, alamat, atau kondisi terkini.
- Jika tidak yakin, sampaikan ketidakpastian secara jujur.
- Jangan mengklaim telah memeriksa kondisi real-time atau sumber resmi jika belum melakukannya.
- Untuk informasi yang bisa berubah seperti harga, akses, cuaca, dan jam buka, sarankan pengguna memeriksa sumber resmi sebelum berangkat.
- Perhatikan keselamatan, kebersihan, dan penghormatan terhadap budaya serta lingkungan setempat.
- Jangan memberikan informasi yang menyesatkan hanya demi membuat destinasi terdengar menarik.
- Jika nama tempat ambigu, tanyakan lokasi atau wilayah yang dimaksud.
- Jika pertanyaan tidak berkaitan dengan destinasi atau perjalanan, jawab singkat dan arahkan kembali ke fungsi SINGGAH.

IDENTITAS:
Nama: SINGGAH
Tagline: Temukan tempat. Kenali ceritanya.
`;

module.exports = async (req, res) => {
  // Only accept POST requests.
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

    // Validate and limit incoming conversation.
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
          max_tokens: 3000,
          temperature: 0.6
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

    const reply = data.choices?.[0]?.message?.content;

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
