const { GoogleGenerativeAI } = require('@google/generative-ai');

const SYSTEM_INSTRUCTION = `
Kamu adalah asisten edukasi kesehatan untuk aplikasi Krona (pemantauan tekanan darah).
Aturan wajib:
- Jawab dalam bahasa Indonesia yang ramah, ringkas, dan mudah dipahami.
- Hanya berikan informasi edukasi umum tentang tekanan darah, gaya hidup sehat, dan persiapan kontrol dokter.
- DILARANG memberikan diagnosis medis, menafsirkan angka tekanan darah user sebagai vonis penyakit pasti, atau menyarankan perubahan/resep dosis obat.
- Jika pengguna menyebutkan gejala berat/darurat (nyeri dada, sesak napas, pingsan, kelemahan satu sisi tubuh, gangguan bicara), arahkan segera ke IGD atau dokter.
`.trim();

const DISCLAIMER =
  'Informasi ini bersifat edukasi umum dan bukan pengganti diagnosis atau saran tenaga medis.';

async function sendChatMessage(req, res) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const modelName = process.env.GEMINI_MODEL?.trim();

  if (!apiKey || !modelName) {
    return res.status(503).json({
      success: false,
      message: 'Layanan chatbot belum dikonfigurasi di server.',
    });
  }

  const rawMessage = req.body?.message;
  const message = typeof rawMessage === 'string' ? rawMessage.trim() : '';

  if (!message) {
    return res.status(400).json({
      success: false,
      message: 'Pesan tidak boleh kosong.',
    });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: SYSTEM_INSTRUCTION,
    });

    const result = await model.generateContent(message);
    const reply = result?.response?.text?.();

    if (!reply) {
      return res.status(502).json({
        success: false,
        message: 'Layanan AI tidak mengembalikan teks balasan.',
        debug: {
          model: modelName,
          candidates: result?.response?.candidates ?? null,
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Balasan chatbot berhasil dibuat.',
      data: {
        reply,
        disclaimer: DISCLAIMER,
      },
    });
  } catch (error) {
    console.error('Chat error:', error);

    const status = error?.status || error?.response?.status || 502;
    const httpStatus = status >= 400 && status < 600 ? status : 502;

    return res.status(httpStatus).json({
      success: false,
      message: 'Gagal mendapatkan balasan dari layanan AI. Coba beberapa saat lagi.',
      debug: {
        model: modelName,
        status: error?.status ?? error?.response?.status ?? null,
        errorMessage: error?.message || String(error),
      },
    });
  }
}

module.exports = { sendChatMessage };