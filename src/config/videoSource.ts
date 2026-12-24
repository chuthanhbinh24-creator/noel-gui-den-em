/**
 * File cấu hình riêng để lưu đường dẫn video Google Drive (hoặc link video trực tiếp .mp4/.webm).
 *
 * Cách dùng với Google Drive:
 * 1. Tải video lên Google Drive → Chia sẻ → "Bất kỳ ai có đường liên kết" (Người xem).
 * 2. Sao chép đường dẫn rồi dán vào trường `url` bên dưới.
 *    Hỗ trợ mọi dạng link Drive:
 *    - https://drive.google.com/file/d/MA_FILE/view?usp=sharing
 *    - https://drive.google.com/file/d/MA_FILE/preview
 *    - https://drive.google.com/open?id=MA_FILE
 *    - https://drive.google.com/uc?export=download&id=MA_FILE
 * 3. Nếu để `url` là chuỗi rỗng "", trang sẽ hiển thị hoạt cảnh Noel mặc định.
 */
export const VIDEO_SOURCE = {
  // Dán link Google Drive của bạn vào đây:
  url: 'https://drive.google.com/file/d/1sGVJq9uDxYpvQbwB5TCzIMattFFXZu9U/view?usp=drive_link',
  title: 'Đêm tuyết Giáng Sinh',
  poster: '/src/assets/images/chibi_santa_village_1797686579283.jpg',
};

/**
 * Chuyển các dạng link Google Drive phổ biến sang link nhúng `/preview` để phát mượt trong khung video.
 * Trả về `null` nếu không phải link Google Drive.
 */
export function getGoogleDriveEmbedUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (!host.includes('drive.google.com') && !host.includes('docs.google.com')) {
      return null;
    }

    // /file/d/<ID>/view or /preview
    const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch?.[1]) {
      return `https://drive.google.com/file/d/${fileMatch[1]}/preview`;
    }

    // ?id=<ID> (open?id=, uc?id=, ...)
    const idParam = parsed.searchParams.get('id');
    if (idParam && /^[a-zA-Z0-9_-]+$/.test(idParam)) {
      return `https://drive.google.com/file/d/${idParam}/preview`;
    }
  } catch {
    return null;
  }

  return null;
}
