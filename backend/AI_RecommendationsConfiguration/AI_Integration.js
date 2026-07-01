const { Embeddings } = require("@langchain/core/embeddings");
const { GoogleGenAI } = require("@google/genai");

class GeminiEmbeddings extends Embeddings {
  constructor() {
    super();
    this.ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_KEY,
    });
  }

  async embedDocuments(texts) {
    const results = await Promise.all(
      texts.map(async (text, i) => {
        try {
          const res = await this.ai.models.embedContent({
            model: "gemini-embedding-2-preview",
            contents: text,
          });

          const vector = res?.embeddings?.[0]?.values;

          if (!vector || vector.length === 0) {
            throw new Error("Empty embedding");
          }

          return vector;
        } catch (err) {
          console.error(`❌ Embedding failed at index ${i}:`, err.message);
          throw err; // ❗ don't return null
        }
      })
    );

    return results; // ✅ same length always
  }

  async embedQuery(text) {
    const res = await this.ai.models.embedContent({
      model: "gemini-embedding-2-preview",
      contents: text,
    });

    const vector = res?.embeddings?.[0]?.values;

    if (!vector || vector.length === 0) {
      throw new Error("Invalid query embedding");
    }

    return vector;
  }
}

module.exports = GeminiEmbeddings;