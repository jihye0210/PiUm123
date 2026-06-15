export interface ExtractedPlan {
  broadTopic: string;
  subTopic: string;
  suggestedSubTopics?: string[];
  motivation: string;
  mainPoint1: string;
  mainPoint2: string;
  conclusion: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface ChatResponseState {
  piumMessage: string;
  currentStep: number;
  extractedPlan: ExtractedPlan;
  isCompleted: boolean;
}
