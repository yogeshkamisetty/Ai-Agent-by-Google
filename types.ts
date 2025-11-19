export enum AgentStatus {
  IDLE = 'IDLE',
  VISION_SCANNING = 'VISION_SCANNING', // Agent 1
  DATA_ANALYSIS = 'DATA_ANALYSIS',     // Agent 2
  REPORT_GENERATION = 'REPORT_GENERATION', // Agent 3
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface DetectionItem {
  object: string;
  count: number;
  confidence: number;
  type: 'vehicle' | 'pedestrian' | 'infrastructure' | 'other';
}

export interface TrafficLight {
  state: 'Red' | 'Yellow' | 'Green' | 'Off';
  count: number;
}

export interface TrafficAnalysis {
  totalVehicles: number;
  pedestrianCount: number;
  trafficLights: TrafficLight[];
  congestionLevel: number; // 0-100
  trafficFlowStatus: 'Free Flow' | 'Moderate' | 'Heavy' | 'Gridlock';
  detectedViolations: string[];
}

export interface TrafficReport {
  summary: string;
  recommendations: string[];
  priorityScore: number; // 1-10
}

export interface FullAnalysisResult {
  detections: DetectionItem[];
  analysis: TrafficAnalysis;
  report: TrafficReport;
}