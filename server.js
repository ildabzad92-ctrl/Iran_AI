
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "پیامی ارسال نشده است."
      });
    }

    const API_KEY = process.env.AI_API_KEY;

    if (!API_KEY) {
      return res.status(503).json({
        error: "API Key هنوز تنظیم نشده است."
      });
    }

    const response = await fetch(
      process.env.AI_API_URL ||
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: "You are iran AI, a helpful and intelligent assistant. Answer clearly in the user's language."
            },
            ...messages.slice(-20)
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "خطا در سرویس هوش مصنوعی"
      });
    }

    res.json({
      answer: data.choices[0].message.content
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "خطا در ارتباط با سرور"
    });
  }
});

app.listen(PORT, () => {
  console.log(`iran AI running on port ${PORT}`);
});
        
