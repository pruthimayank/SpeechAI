// AI Modules API Service
// All requests only require the auth token - API key is managed server-side

import { getClientToken } from "./clientAuth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/**
 * Get authorization headers with auth token only
 * API key is automatically added by backend for security
 */
function getAuthHeaders() {
  const token = getClientToken();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    // NO X-API-Key header - backend adds it automatically!
  };
}

/**
 * Get authorization headers for file uploads
 */
function getAuthHeadersForUpload() {
  const token = getClientToken();
  return {
    Authorization: `Bearer ${token}`,
    // NO X-API-Key header - backend adds it automatically!
    // NO Content-Type for file uploads (browser sets it with boundary)
  };
}

// ==================== TEXT TO TEXT ====================

export interface TextToTextRequest {
  prompt: string;
  system_role: string;
}

export interface TextToTextResponse {
  response: string;
}

/**
 * Convert text to text using AI
 * Backend automatically adds API key based on auth token
 */
export async function textToText(
  data: TextToTextRequest
): Promise<TextToTextResponse> {
  const response = await fetch(`${API_BASE_URL}/api/modules/prompt/text-to-text/`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Text-to-text conversion failed");
  }

  return response.json();
}

// ==================== TEXT TO SPEECH ====================

export interface TextToSpeechRequest {
  prompt: string;
}

export interface TextToSpeechResponse {
  audio: string; // Base64 encoded audio with data URI
}

/**
 * Convert text to speech audio
 * Backend automatically adds API key based on auth token
 */
export async function textToSpeech(
  data: TextToSpeechRequest
): Promise<TextToSpeechResponse> {
  const response = await fetch(`${API_BASE_URL}/api/modules/prompt/text-to-speech/`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Text-to-speech conversion failed");
  }

  return response.json();
}

// ==================== TEXT TO GENERATED SPEECH ====================

export interface TextToGenSpeechRequest {
  prompt: string;
  system_role: string;
}

export interface TextToGenSpeechResponse {
  audio: string; // Base64 encoded audio with data URI
  generated_text: string;
}

/**
 * Generate text with AI and convert to speech
 * Backend automatically adds API key based on auth token
 */
export async function textToGenSpeech(
  data: TextToGenSpeechRequest
): Promise<TextToGenSpeechResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/modules/prompt/text-to-gen-speech/`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Text-to-gen-speech conversion failed");
  }

  return response.json();
}

// ==================== SPEECH TO TEXT ====================

export interface SpeechToTextResponse {
  transcript: string;
}

/**
 * Convert speech audio to text
 * Backend automatically adds API key based on auth token
 */
export async function speechToText(audioFile: File): Promise<SpeechToTextResponse> {
  const formData = new FormData();
  formData.append("audio", audioFile);

  const response = await fetch(`${API_BASE_URL}/api/modules/prompt/speech-to-text/`, {
    method: "POST",
    headers: getAuthHeadersForUpload(),
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Speech-to-text conversion failed");
  }

  return response.json();
}

// ==================== SPEECH TO GENERATED TEXT ====================

export interface SpeechToGenTextRequest {
  system_role: string;
}

export interface SpeechToGenTextResponse {
  response: string;
}

/**
 * Convert speech to text and generate AI response
 * Backend automatically adds API key based on auth token
 */
export async function speechToGenText(
  audioFile: File,
  systemRole: string
): Promise<SpeechToGenTextResponse> {
  const formData = new FormData();
  formData.append("audio", audioFile);
  formData.append("system_role", systemRole);

  const response = await fetch(
    `${API_BASE_URL}/api/modules/prompt/speech-to-gen-text/`,
    {
      method: "POST",
      headers: getAuthHeadersForUpload(),
      body: formData,
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Speech-to-gen-text conversion failed");
  }

  return response.json();
}

// ==================== SPEECH TO GENERATED SPEECH ====================

export interface SpeechToGenSpeechRequest {
  system_role: string;
}

export interface SpeechToGenSpeechResponse {
  audio: string; // Base64 encoded audio with data URI
  response: string;
}

/**
 * Convert speech to text and generate AI response and convert to speech  
 * Backend automatically adds API key based on auth token
 */
export async function speechToGenSpeech(
  audioFile: File,
  systemRole: string
): Promise<SpeechToGenSpeechResponse> {
  const formData = new FormData();
  formData.append("audio", audioFile);
  formData.append("system_role", systemRole);
  
  const response = await fetch(
    `${API_BASE_URL}/api/modules/prompt/speech-to-gen-speech/`,
    {
      method: "POST",
      headers: getAuthHeadersForUpload(),
      body: formData,
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Speech-to-gen-speech conversion failed");
  }

  return response.json();
}
