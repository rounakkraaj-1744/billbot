interface AnalyzeResponse {
  ok: boolean;
  violations: string[];
  image: {
    original: string;
    redacted: string | null;
  };
  meta: {
    filename: string;
    received_mime: string;
  };
}

class ApiService {
  private baseUrl = 'http://localhost:8000';

  async analyzeImage(file: any): Promise<AnalyzeResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${this.baseUrl}/analyze`, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to analyze image');
    }

    return response.json();
  }

  async healthCheck(): Promise<{ ok: boolean; service: string }> {
    const response = await fetch(`${this.baseUrl}/health`);
    
    if (!response.ok) {
      throw new Error('Health check failed');
    }

    return response.json();
  }

  getFileUrl(filename: string): string {
    return `${this.baseUrl}/files/${filename}`;
  }
}

export const apiService = new ApiService();