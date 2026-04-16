declare module 'electron-updater' {
  import { EventEmitter } from 'events';

  interface UpdateInfo {
    version: string;
    files: Array<{ url: string; sha512: string; size: number }>;
    path: string;
    sha512: string;
    releaseDate: string;
    releaseName: string;
    releaseNotes: string;
  }

  interface ProgressInfo {
    bytesPerSecond: number;
    percent: number;
    transferred: number;
    total: number;
  }

  export class AppUpdater extends EventEmitter {
    autoDownload: boolean;
    autoInstallOnAppQuit: boolean;

    checkForUpdates(): Promise<UpdateCheckResult>;
    downloadUpdate(): Promise<void>;
    quitAndInstall(): void;

    on(event: 'error', listener: (error: Error) => void): this;
    on(event: 'checking-for-update', listener: () => void): this;
    on(event: 'update-available', listener: (info: UpdateInfo) => void): this;
    on(
      event: 'update-not-available',
      listener: (info: UpdateInfo) => void
    ): this;
    on(
      event: 'download-progress',
      listener: (info: ProgressInfo) => void
    ): this;
    on(event: 'update-downloaded', listener: (info: UpdateInfo) => void): this;
  }

  export const autoUpdater: AppUpdater;
}
