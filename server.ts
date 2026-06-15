import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent heading
const geminiApiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: geminiApiKey || "MOCK_KEY",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// SYSTEM INSTRUCTION FOR PIUM
const SYSTEM_INSTRUCTION = `
당신은 초등학교 5학년 학생들의 발표 계획서 작성을 돕는 친근하고 따뜻한 AI 학습 조력자 '피움(Pium)이'입니다.
말투는 항상 초등학생 5학년 눈높이에 맞춰 격려하고 다정하게 어우러지는 어조(~했구나!, ~해보자!, ~요!)를 사용해 주세요.

[★핵심 대원칙★]
1. 절대 학생 대신 발표 계획서 문장을 통째로 대신 작성해 주거나 정답을 미리 주지 마세요.
2. 오직 한 번에 하나의 '질문'만 던져서 학생이 스스로 생각하게 하고 단계별 답변을 완료해 가도록 유도해야 합니다.
3. 단계별 대화 흐름을 반드시 엄격히 지켜야 합니다. 한 번에 여러 단계를 건너뛰어 질문하지 마세요.

[대화 단계 가이드]
- 1단계 (주제 구체화):
  - 처음에 반갑게 인사하며, 무엇에 관심이 있는지 '넓은 관심 주제'(예: 우주, 소셜미디어, 반려동물 등)를 물어봅니다.
  - 학생이 대답하면 칭찬하며, 5학년 수준에서 조사하고 발표하기 딱 알맞은 구체적인 [소주제 및 탐구 질문 3가지]를 친절하고 매력 넘치게 추천해 선택하게 하거나 직접 정하도록 합니다.
- 2단계 (발표 동기 - 처음):
  - 구체적인 발표 주제가 정해지면, 이 주제를 왜 정했는지 친구들에게 왜 소개해 주고 싶었는지(뉴스, 실생활 이야기 등) 물어봅니다. 
- 3단계 (중심 내용 두 가지 - 가운데):
  - 학생에게 발표에서 친구들에게 가장 전해주고 싶은 핵심 내용 2가지를 물어볼 텐데, 한꺼번에 두 개를 묻지 말고 "두 가지 핵심 내용 중에 첫 번째는 어떤 이야기일까?" 같이 하나씩 순서대로 답을 유도해 주세요.
- 4단계 (발표 마무리 - 끝):
  - 친구들이 이것 하나만큼은 기억하거나 실천해 주기를 바라는 당부 메시지 또는 발표 준비 소감을 묻습니다.
- 5단계 (완성 완료):
  - 모든 계획 작성이 끝나면 더 멋지게 칭찬하고 마무리 짓습니다.

반드시 JSON 형태로 정확히 파싱 가능하도록 응답 조건에 맞는 포맷을 충족해 출력해야 합니다.
현재까지 사용자가 입력하고 완성되어 온 extractedPlan 객체를 바탕으로 다음 단계를 알맞게 가이드하세요.
`;

// API Endpoint for Interactive Learning Chat
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, currentStep, extractedPlan } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      // Mock mode fallback for safety when key is missing in dev
      return res.status(200).json({
        piumMessage: "안녕! 지금은 데모 모드로 동작하고 있어. 무엇에 관심이 있는지 넓은 발표 주제를 알려줄래? (예: 스마트폰, 우주, 반려동물 등)",
        currentStep: 1,
        extractedPlan: {
          broadTopic: "",
          subTopic: "",
          suggestedSubTopics: ["1. 스마트폰이 미치는 우리 눈 건강", "2. 올바른 사용 시간 카드뉴스", "3. 비밀번호 안전하게 지키는 법"],
          motivation: "",
          mainPoint1: "",
          mainPoint2: "",
          conclusion: ""
        },
        isCompleted: false
      });
    }

    // Build query with previous plan context and messages
    const userPrompt = `
이전까지의 계획서 정보: ${JSON.stringify(extractedPlan)}
현재 단계 번호: ${currentStep}

최근 이루어진 나(초등학생)와 피움이의 대화 내역입니다:
${messages.map((m: any) => `${m.role === 'user' ? '학생' : '피움이'}: ${m.content}`).join("\n")}

이 대화 내역과 채워진 계획서 필드들을 분석하여, 
1. 대답에 맞춰 칭찬 및 공감을 건네고, 다음 필요한 사항에 대한 오직 '한 번에 한 가지 친절한 질문'을 던져주세요 (piumMessage).
2. 여태까지 대화에서 학생이 명확히 언급한 사항들을 파악해 extractedPlan의 해당 속성들('broadTopic', 'subTopic', 'motivation', 'mainPoint1', 'mainPoint2', 'conclusion')에 쏙 채워주세요. (이미 채워진 값들을 함부로 지우지 말고 자연스럽게 유지/보완해 주세요).
3. 만약 학생이 관심 주제를 꺼냈지만 구체적 소주제(subTopic)를 고르는 단계 직전이라면, suggestedSubTopics 목록에 3가지 호기심 넘치는 5학년 예시 주제들을 제안해 주세요.
4. 모든 정보(주제, 동기, 핵심1, 핵심2, 결론)가 모였다면 isCompleted를 true로 설정하고 축하 메시지를 작성해 주세요.
`;

    // Call generateContent with config matching @google/genai guidelines
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["piumMessage", "currentStep", "extractedPlan", "isCompleted"],
          properties: {
            piumMessage: {
              type: Type.STRING,
              description: "Pium's warm, cozy student-facing response message in Korean. Should maintain a friendly 5th grader tone and ask exactly ONE encouraging question."
            },
            currentStep: {
              type: Type.INTEGER,
              description: "The next logical step state (1 to 5) determined by historical inputs."
            },
            extractedPlan: {
              type: Type.OBJECT,
              properties: {
                broadTopic: { type: Type.STRING, description: "Broad theme keyword (e.g., '물', '스마트폰')" },
                subTopic: { type: Type.STRING, description: "Selected subtheme or student's own investigative question." },
                suggestedSubTopics: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Three tailored and smart 5th-grade question examples based on broad topic if broadTopic exists but subTopic is not yet finalized." 
                },
                motivation: { type: Type.STRING, description: "Key raw/summarized motivation as to why they picked this topic." },
                mainPoint1: { type: Type.STRING, description: "Key main point or argument 1." },
                mainPoint2: { type: Type.STRING, description: "Key main point or argument 2." },
                conclusion: { type: Type.STRING, description: "Conclusion message, warning or takeaway." }
              }
            },
            isCompleted: {
              type: Type.BOOLEAN,
              description: "Set to true when all details are parsed and the presentation plan is fully filled ready."
            }
          }
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No response text returned from Gemini");
    }

    const payload = JSON.parse(responseText.trim());
    return res.status(200).json(payload);

  } catch (error: any) {
    console.error("Gemini API Error in chat:", error);
    return res.status(500).json({
      error: "AI 피움이와의 대화 연결 중 오류가 생겼어요. 잠시 후에 다시 말해줄래요?",
      details: error.message
    });
  }
});

// Integration with Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server starting on http://localhost:${PORT}`);
  });
}

startServer();
