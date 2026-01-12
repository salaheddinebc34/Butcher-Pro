import { GoogleGenAI } from "@google/genai";
import { Client, Product, Order } from "../types";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not found in environment variables");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateBusinessInsight = async (
  products: Product[],
  clients: Client[],
  recentOrders: Order[]
): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "API Key missing. Cannot generate insights.";

  const inventorySummary = products
    .filter(p => p.stock < p.minStockLevel * 1.5) // Only send relevant low/med stock items to save tokens
    .map(p => `${p.name}: ${p.stock}${p.unit} (Low threshold: ${p.minStockLevel})`)
    .join(", ");

  const debtSummary = clients
    .filter(c => c.balance > 0)
    .map(c => `${c.businessName}: $${c.balance}`)
    .join(", ");
  
  const totalDebt = clients.reduce((acc, c) => acc + c.balance, 0);

  const prompt = `
    You are a specialized business consultant for a wholesale butcher.
    Here is a snapshot of the current business status:
    
    Current Inventory Warning List (Low or near low stock):
    ${inventorySummary || "Inventory looks healthy."}

    Outstanding Client Debts (Total: $${totalDebt}):
    ${debtSummary || "No outstanding debts."}

    Recent Orders Count: ${recentOrders.length}

    Provide a concise, 3-bullet point executive summary for the butcher. 
    1. Inventory action item.
    2. Financial warning or advice regarding specific clients.
    3. A sales opportunity or operational tip.
    Keep it professional, direct, and actionable. Do not use markdown formatting like ** bold, just plain text or simple bullets.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Currently unable to reach the AI assistant. Please try again later.";
  }
};

export const suggestRecipeForClient = async (
    productName: string,
    clientType: string
): Promise<string> => {
    const ai = getAiClient();
    if(!ai) return "API Key missing";

    const prompt = `
      I am selling ${productName} to a ${clientType}. 
      Give me a very short, 1-sentence sales pitch suggesting a dish they can make with this cut to increase their profit margin.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
        });
        return response.text || "Great for daily specials.";
    } catch (error) {
        return "Great for daily specials.";
    }
}