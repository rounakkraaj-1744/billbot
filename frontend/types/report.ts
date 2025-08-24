export interface Location {
  latitude: number;
  longitude: number;
}

export interface Report {
  id: string;
  mediaUri: string;
  mediaType: 'photo' | 'video';
  location: Location;
  timestamp: string;
  description: string;
  violations: string[];
  status: 'pending' | 'verified' | 'flagged';
  originalImageUrl?: string;
  redactedImageUrl?: string;
}

export interface ReportSubmission {
  media: string;
  type: 'photo' | 'video';
  location: Location;
  timestamp: string;
  description: string;
  userId: string;
}