
import { GoogleGenAI, Type } from "@google/genai";
import { GameState, Difficulty } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIFeedback = async (state: GameState) => {
  const { score, questions, difficulty, timeSpent } = state;
  const accuracy = (score / questions.length) * 100;
  const avgTime = (timeSpent / 1000 / questions.length).toFixed(1);

  const prompt = `
    作为一个亲切的小学数学老师，根据以下口算练习结果给学生写一段鼓励的话。
    难度：${difficulty}
    正确率：${accuracy}%
    总分：${score}/${questions.length}
    平均每题耗时：${avgTime}秒
    
    请输出JSON格式，包含：
    1. message: 对这次表现的总评价（幽默、富有童心）
    2. praise: 具体的闪光点
    3. suggestion: 未来的练习建议
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            message: { type: Type.STRING },
            praise: { type: Type.STRING },
            suggestion: { type: Type.STRING },
          },
          required: ["message", "praise", "suggestion"],
        },
      },
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI Feedback error:", error);
    return {
      message: "真棒！继续加油哦！",
      praise: "你已经很努力了！",
      suggestion: "每天坚持练习，你会变得更强！"
    };
  }
};

export const getMathHint = async (num1: number, num2: number, op: string) => {
  const prompt = `作为一个可爱的数学小助手，请解释如何快速计算 ${num1} ${op} ${num2}。不要直接给出答案，而是给出一个适合一年级到六年级小学生理解的巧妙方法或提示。字数控制在50字以内。`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    return "试试看用手指或者画小圆点的方法？加油！";
  }
};

/**
 * Recognizes handwritten number from base64 image data.
 */
export const recognizeHandwriting = async (base64Image: string): Promise<number | null> => {
  try {
    // Remove the data:image/png;base64, prefix
    const data = base64Image.split(',')[1];
    
    // Fix: Correctly structure contents for multimodal requests using { parts: [...] }
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/png",
              data: data
            }
          },
          {
            text: "Identify the number written in this image. Return ONLY the integer digits. If no number is found, return 'null'."
          }
        ]
      }
    });

    // Fix: Access response.text directly (property, not a function)
    const result = response.text?.trim();
    if (!result || result === 'null' || isNaN(parseInt(result))) {
      return null;
    }
    return parseInt(result);
  } catch (error) {
    console.error("Handwriting recognition error:", error);
    return null;
  }
};
