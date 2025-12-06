export enum Sender {
  USER = 'user',
  AI = 'ai',
  SYSTEM = 'system'
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: Date;
}

export interface SimulationSettings {
  empathyLevel: number; // 0 to 100
  strictnessLevel: number; // 0 to 100
  scenario: string;
  customerName: string;
}

export const DEFAULT_SETTINGS: SimulationSettings = {
  empathyLevel: 85, // Increased to be more empathetic/patient
  strictnessLevel: 90, // Strict refund goal remains high
  scenario: "Insurance Claim #49281 - Denied Water Damage Coverage",
  customerName: "Alex Mercer"
};