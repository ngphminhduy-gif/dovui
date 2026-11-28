import {
  PresentationState,
  QuizBackupData,
  Round2Item,
  Round3Question,
  Testament,
} from '../types/quiz';

export function sortRound2Items(items: Round2Item[]): Round2Item[] {
  return [...items].sort((a, b) => a.number - b.number);
}

export function reorderArray<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (
    fromIndex < 0 ||
    fromIndex >= list.length ||
    toIndex < 0 ||
    toIndex >= list.length ||
    fromIndex === toIndex
  ) {
    return list;
  }
  const copy = [...list];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function upsertRound2Number(
  items: Round2Item[],
  id: string | null,
  newNumber: number
): { items: Round2Item[]; error?: string } {
  if (!Number.isFinite(newNumber) || newNumber < 0 || !Number.isInteger(newNumber)) {
    return { items, error: 'Vui lòng nhập một số nguyên không âm hợp lệ.' };
  }

  const duplicate = items.find((item) => item.number === newNumber && item.id !== id);
  if (duplicate) {
    return { items, error: `Số ${newNumber} đã tồn tại trong danh sách.` };
  }

  if (id === null) {
    const newItem: Round2Item = {
      id: `r2-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      number: newNumber,
      answers: [''],
    };
    return { items: sortRound2Items([...items, newItem]) };
  }

  const updated = items.map((item) =>
    item.id === id ? { ...item, number: newNumber } : item
  );
  return { items: sortRound2Items(updated) };
}

export function toggleRound2AnswerIndex(revealedIndices: number[], index: number): number[] {
  if (index < 0) return revealedIndices;
  if (revealedIndices.includes(index)) {
    return revealedIndices.filter((i) => i !== index);
  }
  return [...revealedIndices, index].sort((a, b) => a - b);
}

export function revealAllRound2Answers(answerCount: number): number[] {
  return Array.from({ length: Math.max(0, answerCount) }, (_, i) => i);
}

export function nextPresentationStep(
  state: PresentationState,
  round2AnswerCount: number
): PresentationState {
  if (state.activeRound === 'round2') {
    for (let i = 0; i < round2AnswerCount; i++) {
      if (!state.round2RevealedIndices.includes(i)) {
        return {
          ...state,
          round2RevealedIndices: [...state.round2RevealedIndices, i].sort((a, b) => a - b),
        };
      }
    }
    return state;
  }

  if (state.activeRound === 'round3') {
    if (state.round3RevealStep === 0) {
      return { ...state, round3RevealStep: 1 };
    }
    if (state.round3RevealStep === 1) {
      return { ...state, round3RevealStep: 2 };
    }
    return state;
  }

  return state;
}

export function clampPresentationState(
  state: PresentationState,
  round2Length: number,
  round3Length: number
): PresentationState {
  const maxR2Idx = Math.max(0, round2Length - 1);
  const maxR3Idx = Math.max(0, round3Length - 1);
  return {
    ...state,
    round2Index: Math.max(0, Math.min(maxR2Idx, state.round2Index)),
    round3Index: Math.max(0, Math.min(maxR3Idx, state.round3Index)),
  };
}

export function normalizeTestament(value: unknown): Testament {
  return value === 'Tân Ước' ? 'Tân Ước' : 'Cựu Ước';
}

export function validateAndNormalizeBackup(
  raw: unknown
): { data?: QuizBackupData; error?: string } {
  if (!raw || typeof raw !== 'object') {
    return { error: 'Tệp JSON không hợp lệ.' };
  }

  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.round2) || !Array.isArray(obj.round3)) {
    return { error: 'Tệp JSON thiếu dữ liệu Vòng 2 hoặc Vòng 3.' };
  }

  const normalizedRound2: Round2Item[] = [];
  const seenNumbers = new Set<number>();
  for (let i = 0; i < obj.round2.length; i++) {
    const entry = obj.round2[i] as Record<string, unknown>;
    if (!entry || typeof entry.number !== 'number' || !Number.isInteger(entry.number) || entry.number < 0) {
      return { error: `Mục Vòng 2 thứ ${i + 1} có con số không hợp lệ.` };
    }
    if (seenNumbers.has(entry.number)) {
      continue;
    }
    seenNumbers.add(entry.number);
    const answers = Array.isArray(entry.answers)
      ? entry.answers.filter((a): a is string => typeof a === 'string')
      : [];
    normalizedRound2.push({
      id: typeof entry.id === 'string' && entry.id.trim() ? entry.id : `r2-imp-${i}-${entry.number}`,
      number: entry.number,
      answers,
    });
  }

  const normalizedRound3: Round3Question[] = [];
  for (let i = 0; i < obj.round3.length; i++) {
    const q = obj.round3[i] as Record<string, unknown>;
    if (!q || typeof q.answer !== 'string') {
      return { error: `Câu hỏi Vòng 3 thứ ${i + 1} không hợp lệ.` };
    }
    normalizedRound3.push({
      id: typeof q.id === 'string' && q.id.trim() ? q.id : `r3-imp-${i}`,
      image: typeof q.image === 'string' ? q.image : '',
      hint: typeof q.hint === 'string' ? q.hint : '',
      answer: q.answer,
      reference: typeof q.reference === 'string' ? q.reference : '',
      testament: normalizeTestament(q.testament),
    });
  }

  return {
    data: {
      version: 1,
      round2: sortRound2Items(normalizedRound2),
      round3: normalizedRound3,
    },
  };
}
