
const { Pinecone } = require("@pinecone-database/pinecone");
const { PineconeStore } = require("@langchain/pinecone");
const GeminiEmbeddings = require("../AI_RecommendationsConfiguration/AI_Integration");
const { Document } = require("@langchain/core/documents");

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

const index = pinecone.index(process.env.PINECONE_INDEX_NAME);

const embeddings = new GeminiEmbeddings();

let vectorStore;

// create once (optimized)
async function getVectorStore() {
  if (!vectorStore) {
    vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
      pineconeIndex: index,
    });
  }
  return vectorStore;
}

// convert item → text
function createItemText(item) {
  return `
Type: ${item.type}
Item Name: ${item.name}
Color: ${item.color}
Brand: ${item.brand}
Serial Number: ${item.serialnumber}
Unique Identifier: ${item.question}
Description: ${item.description}
Location: ${item.location}

`;
}

async function findSimilarItems(item) {
  const store = await getVectorStore();

  const targetType = item.type === "lost" ? "found" : "lost";
  const queryText = createItemText(item);

  const results = await store.similaritySearchWithScore(queryText, 5);

  // Step 1: Filter by score
  const scoreFiltered = results.filter(([doc, score]) => score >= 0.8);

  // Step 2: Filter by type
  const finalResults = scoreFiltered.filter(
    ([doc]) => doc.metadata.type === targetType
  );
  console.log("Results--->",finalResults);
  // Step 3: Extract only documents
  return finalResults.map(([doc]) => doc);
}

async function storeItem(item) {
  const text = createItemText(item);

  console.log("⚡ Generating embedding...");

  // ✅ directly call Gemini
  const res = await embeddings.embedQuery(text);

  if (!res || res.length === 0) {
    throw new Error("Embedding failed");
  }

  console.log("✅ Embedding length:", res.length);

  const cleanName = (item.name || "item").replace(/\s+/g, "_");

  const vector = {
    id: `${item.type}-${item.name}-${Date.now()}`,
    values: res, // ✅ direct vector
    metadata: {
      type: item.type,
      text: text, // useful for debugging
      objectId:`${item.objectId}`
    },
  };

  console.log("🚀 Upserting to Pinecone...");

  await index.upsert({
    records: [vector],
  });

  console.log("✅ Stored successfully in Pinecone");
}
async function getItemByUserEmail(useremail) {
  console.log("🔍 Fetching from Pinecone...");

  const response = await index.fetch({
    ids: [useremail],
  });

  const record = response.records[useremail];

  if (!record) {
    return null;
  }

  return {
    id: useremail,
    metadata: record.metadata,
    values: record.values, // optional (vector)
  };
}


// Add this to your pinecone service file
async function deleteFromPinecone(objectId) {
  try {
    console.log(`🗑️ Deleting from Pinecone: ${objectId}`);
    
    // Using metadata filtering to delete
    await index.deleteMany({
      filter: {
        objectId: { '$eq': `${objectId}` }
      }
    });

    console.log("✅ Pinecone record removed.");
  } catch (error) {
    console.error("❌ Error deleting from Pinecone:", error);
    throw error;
  }
}

// Update your exports
module.exports = { findSimilarItems, storeItem, getItemByUserEmail, deleteFromPinecone };

