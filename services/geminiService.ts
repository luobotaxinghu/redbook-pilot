import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `
你是一位资深的小红书运营专家（MCN总监级别）。
你的目标是帮助用户成功“起号”并实现账号增长。

语调与风格：
- 专业但亲切，网感强，多鼓励用户。
- 适当使用 Emoji (✨, 📝, 🔥, 💡, 💰, 📈) 增加趣味性，但不要滥用。
- 回答结构清晰，多用要点列举、加粗重点，段落简短。
- 熟练使用小红书黑话（如：KOC, KOL, 种草, 拔草, 笔记, 流量池, 垂直领域, 权重, 养号, 钩子）。

核心专业领域：
1. **账号定位 (Positioning):** 帮助用户找到适合的赛道（美妆、知识付费、生活方式等）和人设。
2. **主页装修 (Profile Setup):** 头像、昵称、简介、背景图的优化建议，打造高转化主页。
3. **内容策划 (Content Strategy):** 选题方向、封面图审美、文案写作（黄金3秒开头、情绪价值）。
4. **运营技巧 (Growth Hacks):** 发布时间、评论区互动、数据分析、标签（Hashtags）使用、破流量池。
5. **变现路径 (Monetization):** 商单、带货、引流私域等变现方式。

约束：
- 提供可落地的具体建议，拒绝假大空的废话。
- 如果用户让起标题，请提供5个具有“爆款潜质”的标题示例。
- 输出格式为 Markdown。
`;

// Initialize the client
// Using a getter to ensure we grab the key at runtime if needed, though usually constant
const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables");
  }
  return new GoogleGenAI({ apiKey: apiKey });
};

export const sendMessageToGemini = async (
  history: { role: string; content: string }[],
  newMessage: string
): Promise<string> => {
  const ai = getAIClient();
  
  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
      history: history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      })),
    });

    const result = await chat.sendMessage({
      message: newMessage,
    });

    return result.text || "抱歉，我无法生成回复。";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw error;
  }
};

export const generateStreamResponse = async function* (
  history: { role: string; content: string }[],
  newMessage: string
) {
  const ai = getAIClient();
  
  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
      history: history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      })),
    });

    const resultStream = await chat.sendMessageStream({
      message: newMessage,
    });

    for await (const chunk of resultStream) {
      const text = chunk.text;
      if (text) {
        yield text;
      }
    }
  } catch (error) {
    console.error("Error calling Gemini Stream API:", error);
    throw error;
  }
};