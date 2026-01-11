
export type AspectRatio = '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '9:16' | '16:9' | '21:9' | '1.91:1';
export type ImageSize = '1K' | '2K' | '4K';

export interface CanvasElement {
  id: string;
  type: 'image' | 'text' | 'shape';
  x: number;
  y: number;
  width: number;
  height: number;
  content?: string; // URL for image, text string, or color/svg
  style?: {
    fontSize?: number;
    fontWeight?: string;
    color?: string;
    backgroundColor?: string;
    borderRadius?: number;
    opacity?: number;
    rotation?: number;
    zIndex?: number;
    fontFamily?: string;
    textAlign?: 'left' | 'center' | 'right';
  };
}

export interface DesignProject {
  name: string;
  aspectRatio: AspectRatio;
  elements: CanvasElement[];
}

export enum ToolType {
  Templates = 'templates',
  Elements = 'elements',
  Text = 'text',
  Generator = 'generator',
  EditAI = 'edit_ai',
  Analyze = 'analyze'
}
