export enum Segment {
  Detractor = 'Detractor',
  Neutro = 'Neutro',
  Promotor = 'Promotor'
}

export interface ActionItem {
  action: string;
  timeline: string;
  owner: string;
}

export interface AnalysisResult {
  segment: Segment;
  sentimentSummary: string;
  rootCause: string;
  urgencyLevel: 'Crítica' | 'Alta' | 'Media' | 'Baja';
  actionPlan: ActionItem[];
}

export interface NPSFormData {
  customerName: string;
  companyName: string; // Empresa o Domicilio
  email: string; // Nuevo campo Email
  phone: string; // Nuevo campo Teléfono
  score: number;
  reasonCategory: string; // Nuevo campo para motivo predefinido
  comment: string;
  serviceType: string;
}

export interface SurveyRecord extends NPSFormData {
  id: string;
  date: string; // ISO String
  analysis: AnalysisResult;
}