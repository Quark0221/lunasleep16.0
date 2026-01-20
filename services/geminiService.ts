
import { GoogleGenAI } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing from process.env.API_KEY");
  }
  return new GoogleGenAI({ apiKey });
};

export const getBedtimeStory = async (theme: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `编写一个舒缓的、约300字的睡前故事，重点是放松和宁静。主题：${theme}。以建议做三次深呼吸结束故事。请用中文书写。`,
      config: {
        temperature: 0.8,
      }
    });
    return response.text;
  } catch (err: any) {
    if (err.message?.includes("Permission denied")) {
      return "抱歉，由于 API 权限限制，暂时无法生成故事。请确保已配置有效的 API Key。";
    }
    throw err;
  }
};

export const transcribeSleepTalk = async (base64Audio: string, mimeType: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType.split(';')[0], 
              data: base64Audio
            }
          },
          { text: "你是一位专门分析人类梦呓的专家。请准确转录这段录音中的语音内容。如果音频较短或模糊，请根据语境尽力还原。如果完全听不到声音或只是白噪音，请回答'未检测到清晰语音'。输出只需包含转录文字，不要有其他解释。" }
        ]
      }
    });
    return response.text || "未检测到清晰语音";
  } catch (error: any) {
    console.error("转录失败:", error);
    if (error.message?.includes("Permission denied")) {
      return "API 访问权限被拒绝，请联系管理员或检查 API Key 设置。";
    }
    return "转录发生错误，请检查网络或麦克风。";
  }
};

export const reconstructDream = async (description: string) => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: `根据这段梦话描述，创作一幅梦幻的插画： "${description}"。艺术风格必须是温暖、柔和的手绘铅笔素描结合水彩，色调以深蓝、浅紫和粉红为主。` }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    if (!response.candidates || response.candidates.length === 0) return null;

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  } catch (err: any) {
    console.error("绘图失败:", err);
    if (err.message?.includes("Permission denied")) {
      alert("AI 绘图权限被拒绝。");
    }
  }
  return null;
};
