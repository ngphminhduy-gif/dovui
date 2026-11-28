import {
  DEFAULT_ROUND2_ITEMS,
  DEFAULT_ROUND3_QUESTIONS,
} from '../data/defaultQuizData';
import { QuizBackupData, Round2Item, Round3Question } from '../types/quiz';
import { sortRound2Items, validateAndNormalizeBackup } from './quizLogic';

const STORAGE_KEY_QUIZ = 'bible_quiz_v1_data';

export function loadQuizData(): { round2: Round2Item[]; round3: Round3Question[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_QUIZ);
    if (!raw) {
      return {
        round2: sortRound2Items(DEFAULT_ROUND2_ITEMS),
        round3: DEFAULT_ROUND3_QUESTIONS,
      };
    }
    const parsed = JSON.parse(raw);
    const validated = validateAndNormalizeBackup(parsed);
    if (validated.data) {
      return {
        round2: validated.data.round2,
        round3: validated.data.round3,
      };
    }
  } catch {
    // Fallback to defaults on storage read errors
  }
  return {
    round2: sortRound2Items(DEFAULT_ROUND2_ITEMS),
    round3: DEFAULT_ROUND3_QUESTIONS,
  };
}

export function saveQuizData(round2: Round2Item[], round3: Round3Question[]): boolean {
  try {
    const payload: QuizBackupData = {
      version: 1,
      round2: sortRound2Items(round2),
      round3,
    };
    localStorage.setItem(STORAGE_KEY_QUIZ, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function resizeImageToDataUrl(file: File, maxDim = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp hình ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Tệp không phải là hình ảnh hợp lệ.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Không thể xử lý hình ảnh trên trình duyệt này.'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function downloadBackupJson(data: QuizBackupData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `do-vui-kinh-thanh-${dateStamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
