const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.get("/", (req, res) => {
  res.json({ ok: true, message: "Backend Conselheiro IA online" });
});

app.get("/health", (req, res) => {
  res.json({ ok: true, status: "online" });
});

app.post("/chat", async (req, res) => {
  try {
    const { mensagem, categoria } = req.body;

    if (!mensagem || !mensagem.trim()) {
      return res.status(400).json({
        ok: false,
        resposta: "Digite uma pergunta antes de enviar.",
      });
    }

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Você é o Conselheiro IA. Responda em português do Brasil, de forma direta, prática, inteligente e objetiva. Dê conselhos úteis, com passos claros.",
        },
        {
          role: "user",
          content: `Categoria: ${categoria || "Geral"}\nPergunta: ${mensagem}`,
        },
      ],
      temperature: 0.7,
    });

    const resposta =
      completion.choices?.[0]?.message?.content ||
      "Não consegui gerar uma resposta agora.";

    return res.json({
      ok: true,
      resposta,
    });
  } catch (error) {
    console.error("ERRO NO /chat:", error);

    return res.status(500).json({
      ok: false,
      resposta:
        "Erro interno no servidor. Verifique a chave da OpenAI e se o backend está rodando corretamente.",
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend rodando em http://0.0.0.0:${PORT}`);
});