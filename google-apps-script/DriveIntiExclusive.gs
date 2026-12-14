/**
 * Google Apps Script — Drive Inti Penyimpanan Capture Tugas Siswa
 * Akun Pemilik: exclusivecomputercourse@gmail.com
 *
 * Cara Pasang:
 * 1. Login ke Google Drive akun exclusivecomputercourse@gmail.com
 * 2. Buat folder utama misal: "DEA Drive Inti Siswa" (opsional salin Folder ID dari URL)
 * 3. Buka https://script.google.com -> Project Baru -> Tempel kode ini
 * 4. Klik Deploy -> New deployment -> Web app:
 *    - Execute as: Me (exclusivecomputercourse@gmail.com)
 *    - Who has access: Anyone
 * 5. Salin URL Web app ke Panel Mentor -> Pengaturan Drive Inti di aplikasi DEA.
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

    const safeName = String(payload.studentName || 'Siswa')
      .replace(/[\\/:*?"<>|]/g, '')
      .trim();
    const studentFolderName = (payload.studentCode || 'DEA') + ' - ' + safeName;
    const studentFolder = getOrCreateFolder(batchFolder, studentFolderName);

    const dataUrl = String(payload.imageDataUrl || '');
    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!match) {
      return ContentService.createTextOutput(
        JSON.stringify({
          ok: false,
          error: 'Data gambar capture tidak valid.',
        })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    const mimeType = match[1];
    const bytes = Utilities.base64Decode(match[2]);
    const ext = mimeType.indexOf('png') !== -1 ? 'png' : 'jpg';
    const stamp = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd_HHmmss');
    const fileName =
      'Level_' +
      payload.level +
      '_Tugas_' +
      payload.taskNumber +
      '_' +
      stamp +
      '.' +
      ext;

    const blob = Utilities.newBlob(bytes, mimeType, fileName);
    const file = studentFolder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    return ContentService.createTextOutput(
      JSON.stringify({
        ok: true,
        fileId: file.getId(),
        fileUrl: file.getUrl(),
        folderUrl: studentFolder.getUrl(),
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({
        ok: false,
        error: String(err && err.message ? err.message : err),
      })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
