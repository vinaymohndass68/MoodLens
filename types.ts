
export enum Emotion {
  Happy = "Happy",
  Sad = "Sad",
  Angry = "Angry",
  Surprised = "Surprised",
  Confused = "Confused",
  Calm = "Calm",
  Fear = "Fear",
  Disgusted = "Disgusted",
  Contempt = "Contempt",
  Bored = "Bored",
  Interested = "Interested",
}

export enum AppContext {
  WorkMeeting = "Work Meeting",
  FamilyDinner = "Family Dinner",
  CustomerInteraction = "Customer Interaction",
  SocialGathering = "Social Gathering",
  CasualConversation = "Casual Conversation",
  Negotiation = "Negotiation",
}

export interface Detection {
  id: number;
  emotion: Emotion;
  confidence: number;
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface HistoryItem {
    id: number;
    emotion: Emotion;
    context: AppContext;
    subContext?: string;
    suggestion: string;
    timestamp: Date;
}
