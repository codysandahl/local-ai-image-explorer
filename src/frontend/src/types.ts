export type CreativityLevel = "mild" | "normal" | "wild";

export interface GeneratedImage {
  id: string;
  image_base64: string;
  mime_type: string;
  prompt: string;
  model: string;
  text_model: string;
  width: number;
  height: number;
  seed: number;
  creativity_level: CreativityLevel;
  created_at: string;
}

export interface GenerateRequest {
  base_prompt: string;
  remix_phrases: string[];
  text_model: string;
  image_model: string;
  width: number;
  height: number;
  seed: number | null;
  creativity_level: CreativityLevel;
}

export interface ModelsResponse {
  models: string[];
  suggested_text_model_ids: string[];
  suggested_image_model_ids: string[];
}

export interface ApiErrorBody {
  code: string;
  stage: string | null;
  message: string;
}
