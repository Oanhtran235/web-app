import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const askGemini = async (context: string, question: string): Promise<string> => {
  try {
    const prompt = `
      Bạn là một trợ lý ảo giáo dục thông minh.
      Dựa vào nội dung TÀI LIỆU được cung cấp dưới đây, hãy trả lời câu hỏi của học sinh một cách chính xác, ngắn gọn và dễ hiểu.
      NẾU THÔNG TIN KHÔNG CÓ TRONG TÀI LIỆU, hãy trả lời: "Xin lỗi, nội dung này không có trong tài liệu được cung cấp."

      --- TÀI LIỆU ---
      ${context}
      ----------------

      Câu hỏi: ${question}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || "Không thể tạo câu trả lời.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Đã xảy ra lỗi khi kết nối với Chatbot.";
  }
};
