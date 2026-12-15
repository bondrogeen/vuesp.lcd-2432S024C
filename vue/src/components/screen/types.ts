import type { IScreenConfig, IScreenUploadResult } from '@/types';

export interface IScreenPreviewProps {
  screen?: IScreenConfig | null;
  width?: number;
  height?: number;
}

export interface IScreenUploadDialogProps {
  sdAvailable: boolean;
  width?: number;
  height?: number;
  defaultName?: string;
}

export interface IScreenUploadDialogEmits {
  close: [];
  saved: [result: IScreenUploadResult];
}
