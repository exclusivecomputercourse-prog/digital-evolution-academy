export const EXCLUSIVE_DRIVE_ACCOUNT = 'exclusivecomputercourse@gmail.com';
const DRIVE_WEBHOOK_STORAGE_KEY = 'dea_exclusive_drive_webhook_v1';
const DRIVE_ROOT_FOLDER_STORAGE_KEY = 'dea_exclusive_drive_folder_id_v1';

export interface ExclusiveDriveConfig {
  webhookUrl: string;
  rootFolderId: string;
}

export interface UploadTaskCaptureParams {
  studentCode: string;
  studentName: string;
  batch: number;
  level: number;
  stepIndex: number;
  taskText: string;
  imageDataUrl: string;
}

export interface UploadTaskCaptureResult {
  syncedToDrive: boolean;
  fileUrl?: string;
  folderUrl?: string;
  errorMessage?: string;
}

export function loadExclusiveDriveConfig(): ExclusiveDriveConfig {
  try {
    const envWebhook =
      (import.meta.env.VITE_EXCLUSIVE_DRIVE_WEBAPP_URL as string | undefined) ?? '';
    const envFolderId =
      (import.meta.env.VITE_EXCLUSIVE_DRIVE_FOLDER_ID as string | undefined) ?? '';

    const savedWebhook =
      window.localStorage.getItem(DRIVE_WEBHOOK_STORAGE_KEY) ?? '';
    const savedFolder =
      window.localStorage.getItem(DRIVE_ROOT_FOLDER_STORAGE_KEY) ?? '';

    return {
      webhookUrl: (savedWebhook || envWebhook).trim(),
      rootFolderId: (savedFolder || envFolderId).trim(),
    };
  } catch {
    return { webhookUrl: '', rootFolderId: '' };
  }
}

export function saveExclusiveDriveConfig(config: ExclusiveDriveConfig): void {
  try {
    const cleanUrl = config.webhookUrl.trim();
    const cleanFolder = config.rootFolderId.trim();
    if (cleanUrl) {
      window.localStorage.setItem(DRIVE_WEBHOOK_STORAGE_KEY, cleanUrl);
    } else {
      window.localStorage.removeItem(DRIVE_WEBHOOK_STORAGE_KEY);
    }
    if (cleanFolder) {
      window.localStorage.setItem(DRIVE_ROOT_FOLDER_STORAGE_KEY, cleanFolder);
    } else {
      window.localStorage.removeItem(DRIVE_ROOT_FOLDER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export async function uploadTaskCaptureToExclusiveDrive(
  params: UploadTaskCaptureParams
): Promise<UploadTaskCaptureResult> {
  const { webhookUrl, rootFolderId } = loadExclusiveDriveConfig();
  if (!webhookUrl) {
    return { syncedToDrive: false };
  }

  try {
    // Use text/plain to prevent CORS preflight failures on Google Apps Script Web Apps
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action: 'uploadTaskCapture',
        rootFolderId,
        studentCode: params.studentCode,
        studentName: params.studentName,
        batch: params.batch,
        level: params.level,
        taskNumber: params.stepIndex + 1,
        taskText: params.taskText,
        imageDataUrl: params.imageDataUrl,
      }),
    });

    if (!response.ok) {
      return {
        syncedToDrive: false,
        errorMessage: `Gagal menghubungi Google Drive (${response.status}). Capture tetap tersimpan di LMS.`,
      };
    }

    const data = (await response.json()) as {
      ok?: boolean;
      fileUrl?: string;
      folderUrl?: string;
      error?: string;
    };

    if (!data.ok || !data.fileUrl) {
      return {
        syncedToDrive: false,
        errorMessage:
          data.error ||
          'Respon Apps Script Drive tidak valid. Capture tetap tersimpan di LMS.',
      };
    }

    return {
      syncedToDrive: true,
      fileUrl: data.fileUrl,
      folderUrl: data.folderUrl,
    };
  } catch {
    return {
      syncedToDrive: false,
      errorMessage:
        'Tidak dapat menjangkau endpoint Drive Inti saat ini. Capture tetap tersimpan di LMS.',
    };
  }
}

export const EXCLUSIVE_DRIVE_APPS_SCRIPT = `/**
 * Google Apps Script — Drive Inti Penyimpanan Capture Tugas Siswa
 * Akun Pemilik: ${EXCLUSIVE_DRIVE_ACCOUNT}
 *
 * Cara Pasang:
 * 1. Login ke Google Drive akun ${EXCLUSIVE_DRIVE_ACCOUNT}
 * 2. Buat folder utama misal: "DEA Drive Inti Siswa" (opsional salin Folder ID dari URL)
 * 3. Buka https://script.google.com -> Project Baru -> Tempel kode ini
 * 4. Klik Deploy -> New deployment -> Web app:
 *    - Execute as: Me (${EXCLUSIVE_DRIVE_ACCOUNT})
 *    - Who has access: Anyone
 * 5. Salin URL Web app ke Panel Mentor di aplikasi DEA.
 */

const DEFAULT_ROOT_FOLDER_NAME = 'DEA Drive Inti Siswa';

function getOrCreateFolder(parentFolder, name) {
  const existing = parentFolder.getFoldersByName(name);
  if (existing.hasNext()) {
    return existing.next();
  }
  return parentFolder.createFolder(name);
}

function getRootFolder(folderId) {
  if (folderId && String(folderId).trim()) {
    return DriveApp.getFolderById(String(folderId).trim());
  }
  const existing = DriveApp.getFoldersByName(DEFAULT_ROOT_FOLDER_NAME);
  if (existing.hasNext()) {
    return existing.next();
  }
  return DriveApp.createFolder(DEFAULT_ROOT_FOLDER_NAME);
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    const rootFolder = getRootFolder(payload.rootFolderId);

    const batchFolderName = 'Batch ' + (payload.batch || 1);
    const batchFolder = getOrCreateFolder(rootFolder, batchFolderName);

    const safeName = String(payload.studentName || 'Siswa').replace(/[\\\\/:*?"<>|]/g, '').trim();
    const studentFolderName = (payload.studentCode || 'DEA') + ' - ' + safeName;
    const studentFolder = getOrCreateFolder(batchFolder, studentFolderName);

    const dataUrl = String(payload.imageDataUrl || '');
    const match = dataUrl.match(/^data:(image\\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!match) {
      return ContentService.createTextOutput(JSON.stringify({
        ok: false,
        error: 'Data gambar capture tidak valid.'
      })).setMimeType(ContentService.MimeType.JSON);
    }

    const mimeType = match[1];
    const bytes = Utilities.base64Decode(match[2]);
    const ext = mimeType.indexOf('png') !== -1 ? 'png' : 'jpg';
    const stamp = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd_HHmmss');
    const fileName = 'Level_' + payload.level + '_Tugas_' + payload.taskNumber + '_' + stamp + '.' + ext;

    const blob = Utilities.newBlob(bytes, mimeType, fileName);
    const file = studentFolder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    return ContentService.createTextOutput(JSON.stringify({
      ok: true,
      fileId: file.getId(),
      fileUrl: file.getUrl(),
      folderUrl: studentFolder.getUrl()
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      ok: false,
      error: String(err && err.message ? err.message : err)
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
`;
