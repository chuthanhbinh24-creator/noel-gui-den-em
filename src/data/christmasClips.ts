export type ClipKind = 'story' | 'video' | 'drive';

export interface MusicNote {
  midi: number;
  start: number;
  duration: number;
}

export interface VideoClip {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  kind: ClipKind;
  duration: number; // seconds
  poster: string;
  videoUrl?: string;
  melodyId?: 'jingle' | 'silent' | 'wish';
  cameraMotion?: {
    startScale: number;
    endScale: number;
    startX: number;
    endX: number;
    startY: number;
    endY: number;
  };
  glowColor?: string;
  snowTint?: string;
}

export const CHRISTMAS_CLIPS: VideoClip[] = [
  {
    id: 'santa-village',
    title: 'Đêm tuyết làng ông già Noel',
    subtitle: 'Ông già Noel vẫy tay bên ngôi nhà gỗ ấm áp và cây thông lung linh',
    category: 'Hoạt cảnh',
    kind: 'story',
    duration: 42,
    poster: '/src/assets/images/chibi_santa_village_1797686579283.jpg',
    melodyId: 'jingle',
    cameraMotion: {
      startScale: 1.04,
      endScale: 1.14,
      startX: -0.02,
      endX: 0.025,
      startY: 0.01,
      endY: -0.015,
    },
    glowColor: 'rgba(255, 206, 115, 0.34)',
    snowTint: 'rgba(255, 252, 245, 0.92)',
  },
  {
    id: 'snowman-window',
    title: 'Người tuyết và mèo bông bên lò sưởi',
    subtitle: 'Khung cửa sổ đóng băng nhìn vào căn phòng Giáng Sinh rực rỡ',
    category: 'Ấm áp',
    kind: 'story',
    duration: 48,
    poster: '/src/assets/images/chibi_snowman_fireplace_1797686579185.jpg',
    melodyId: 'silent',
    cameraMotion: {
      startScale: 1.12,
      endScale: 1.03,
      startX: 0.02,
      endX: -0.015,
      startY: -0.01,
      endY: 0.015,
    },
    glowColor: 'rgba(255, 178, 102, 0.32)',
    snowTint: 'rgba(248, 252, 255, 0.9)',
  },
  {
    id: 'reindeer-sleigh',
    title: 'Tuần lộc nhỏ chở quà qua rừng thông',
    subtitle: 'Chiếc xe trượt tuyết đỏ dưới bầu trời sao và ánh cực quang',
    category: 'Cổ tích',
    kind: 'story',
    duration: 44,
    poster: '/src/assets/images/chibi_reindeer_sleigh_1797686580353.jpg',
    melodyId: 'wish',
    cameraMotion: {
      startScale: 1.05,
      endScale: 1.15,
      startX: 0.03,
      endX: -0.025,
      startY: 0.015,
      endY: -0.01,
    },
    glowColor: 'rgba(134, 224, 200, 0.25)',
    snowTint: 'rgba(240, 252, 255, 0.94)',
  },
];

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
