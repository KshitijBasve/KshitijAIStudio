
export enum ActiveTab {
  IMAGE = 'image',
  VIDEO = 'video',
}

export enum AspectRatio {
  SQUARE = '1:1',
  PORTRAIT = '9:16',
  LANDSCAPE = '16:9',
  WIDE = '4:3',
  TALL = '3:4',
}

export enum ArtStyle {
  NONE = 'None',
  PHOTOREALISTIC = 'Photorealistic',
  ANIME = 'Anime',
  CARTOON = 'Cartoon',
  OIL_PAINTING = 'Oil Painting',
  CYBERPUNK = 'Cyberpunk',
  FANTASY = 'Fantasy Art',
}

export enum VideoModel {
  VEO_3_FAST = 'Google VEO 3 Beta (Audio Fast)',
  VEO_3_HQ = 'Google VEO 3 Beta (High Quality)',
  VEO_2 = 'Google VEO 2',
}

export interface GeneratedMedia {
  id: string;
  url: string;
  prompt: string;
  type: 'image' | 'video';
  blob?: Blob; 
}