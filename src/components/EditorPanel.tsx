import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  ImagePlus,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { Round2Item, Round3Question, Testament } from '../types/quiz';
import {
  reorderArray,
  sortRound2Items,
  upsertRound2Number,
  validateAndNormalizeBackup,
} from '../utils/quizLogic';
import { downloadBackupJson, resizeImageToDataUrl } from '../utils/storage';
import { ConfirmModal } from './ConfirmModal';

interface EditorPanelProps {
  round2: Round2Item[];
  round3: Round3Question[];
  onChangeRound2: (items: Round2Item[]) => void;
  onChangeRound3: (questions: Round3Question[]) => void;
  onImportBackup: (data: { round2: Round2Item[]; round3: Round3Question[] }) => void;
  onResetDefaults: () => void;
}

type ConfirmActionState =
  | { type: 'delete-r2'; id: string; number: number }
  | { type: 'delete-r2-answer'; itemId: string; answerIndex: number }
  | { type: 'delete-r3'; id: string; index: number }
  | { type: 'reset-defaults' }
  | null;

export const EditorPanel: React.FC<EditorPanelProps> = ({
  round2,
  round3,
  onChangeRound2,
  onChangeRound3,
  onImportBackup,
  onResetDefaults,
}) => {
  const [activeTab, setActiveTab] = useState<'round2' | 'round3'>('round2');
  const [newNumberInput, setNewNumberInput] = useState('');
  const [r2Error, setR2Error] = useState<string | null>(null);
  const [editingNumberDrafts, setEditingNumberDrafts] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmActionState>(null);

  const importInputRef = useRef<HTMLInputElement>(null);

  const showToast = (type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr?.text === text ? null : curr));
    }, 3500);
  };

  // --- Round 2 Handlers ---
  const handleAddRound2Number = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(newNumberInput.trim());
    if (!newNumberInput.trim() || Number.isNaN(parsed)) {
      setR2Error('Vui lòng nhập một số nguyên.');
      return;
    }
    const result = upsertRound2Number(round2, null, parsed);
    if (result.error) {
      setR2Error(result.error);
      return;
    }
    setR2Error(null);
    setNewNumberInput('');
    onChangeRound2(result.items);
    showToast('success', `Đã thêm số ${parsed}.`);
  };

  const handleSaveRound2Number = (item: Round2Item) => {
    const draft = editingNumberDrafts[item.id];
    if (draft === undefined) return;
    const parsed = Number(draft.trim());
    if (!draft.trim() || Number.isNaN(parsed)) {
      setR2Error('Số không hợp lệ.');
      return;
    }
    const result = upsertRound2Number(round2, item.id, parsed);
    if (result.error) {
      setR2Error(result.error);
      return;
    }
    setR2Error(null);
    setEditingNumberDrafts((prev) => {
      const next = { ...prev };
      delete next[item.id];
      return next;
    });
    onChangeRound2(result.items);
  };

  const handleUpdateR2Answer = (itemId: string, answerIdx: number, value: string) => {
    const updated = round2.map((item) => {
      if (item.id !== itemId) return item;
      const nextAnswers = [...item.answers];
      nextAnswers[answerIdx] = value;
      return { ...item, answers: nextAnswers };
    });
    onChangeRound2(sortRound2Items(updated));
  };

  const handleAddR2Answer = (itemId: string) => {
    const updated = round2.map((item) =>
      item.id === itemId ? { ...item, answers: [...item.answers, ''] } : item
    );
    onChangeRound2(updated);
  };

  const handleMoveR2Answer = (itemId: string, fromIdx: number, toIdx: number) => {
    const updated = round2.map((item) =>
      item.id === itemId
        ? { ...item, answers: reorderArray(item.answers, fromIdx, toIdx) }
        : item
    );
    onChangeRound2(updated);
  };

  // --- Round 3 Handlers ---
  const handleAddRound3Question = () => {
    const newQ: Round3Question = {
      id: `r3-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      image: '',
      hint: '',
      answer: 'Sự kiện Kinh Thánh mới',
      reference: '',
      testament: 'Cựu Ước',
    };
    onChangeRound3([...round3, newQ]);
    showToast('success', 'Đã thêm câu hỏi mới ở cuối danh sách.');
  };

  const handleUpdateRound3Field = <K extends keyof Round3Question>(
    id: string,
    field: K,
    value: Round3Question[K]
  ) => {
    onChangeRound3(
      round3.map((q) => (q.id === id ? { ...q, [field]: value } : q))
    );
  };

  const handleMoveRound3Question = (fromIdx: number, toIdx: number) => {
    onChangeRound3(reorderArray(round3, fromIdx, toIdx));
  };

  const handleImageUpload = async (id: string, file: File | undefined) => {
    if (!file) return;
    try {
      const compressed = await resizeImageToDataUrl(file, 1280, 0.82);
      handleUpdateRound3Field(id, 'image', compressed);
      showToast('success', 'Đã tải lên và nén hình ảnh thành công.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Lỗi khi tải hình ảnh.');
    }
  };

  // --- Backup & Reset ---
  const handleExport = () => {
    downloadBackupJson({
      version: 1,
      round2,
      round3,
    });
    showToast('success', 'Đã xuất tệp sao lưu JSON.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = validateAndNormalizeBackup(parsed);
      if (result.error || !result.data) {
        showToast('error', result.error ?? 'Tệp JSON không đúng định dạng.');
        return;
      }
      onImportBackup({
        round2: result.data.round2,
        round3: result.data.round3,
      });
      showToast('success', 'Đã nhập dữ liệu từ tệp JSON thành công!');
    } catch {
      showToast('error', 'Không thể đọc tệp JSON. Vui lòng kiểm tra lại tệp.');
    }
  };

  const executeConfirm = () => {
    if (!confirmAction) return;
    if (confirmAction.type === 'delete-r2') {
      onChangeRound2(round2.filter((i) => i.id !== confirmAction.id));
      showToast('success', `Đã xóa số ${confirmAction.number}.`);
    } else if (confirmAction.type === 'delete-r2-answer') {
      onChangeRound2(
        round2.map((item) =>
          item.id === confirmAction.itemId
            ? {
                ...item,
                answers: item.answers.filter((_, idx) => idx !== confirmAction.answerIndex),
              }
            : item
        )
      );
    } else if (confirmAction.type === 'delete-r3') {
      onChangeRound3(round3.filter((q) => q.id !== confirmAction.id));
      showToast('success', `Đã xóa câu ${confirmAction.index + 1}.`);
    } else if (confirmAction.type === 'reset-defaults') {
      onResetDefaults();
      setEditingNumberDrafts({});
      setR2Error(null);
      showToast('success', 'Đã khôi phục toàn bộ dữ liệu mặc định.');
    }
    setConfirmAction(null);
  };

  const confirmModalCopy = (() => {
    if (!confirmAction) return { title: '', message: '', confirmLabel: '' };
    switch (confirmAction.type) {
      case 'delete-r2':
        return {
          title: `Xóa số ${confirmAction.number}?`,
          message: `Tất cả đáp án của số ${confirmAction.number} sẽ bị xóa vĩnh viễn.`,
          confirmLabel: 'Xóa số này',
        };
      case 'delete-r2-answer':
        return {
          title: 'Xóa dòng đáp án?',
          message: 'Bạn có chắc chắn muốn xóa dòng đáp án này không?',
          confirmLabel: 'Xóa đáp án',
        };
      case 'delete-r3':
        return {
          title: `Xóa Câu ${confirmAction.index + 1}?`,
          message: 'Câu hỏi hình ảnh và đáp án này sẽ bị xóa khỏi Vòng 3.',
          confirmLabel: 'Xóa câu hỏi',
        };
      case 'reset-defaults':
        return {
          title: 'Khôi phục dữ liệu mặc định?',
          message:
            'Mọi chỉnh sửa ở Vòng 2 và Vòng 3 sẽ được đưa về bộ câu hỏi mặc định ban đầu.',
          confirmLabel: 'Khôi phục mặc định',
        };
    }
  })();

  return (
    <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-3 sm:px-6">
      <div className="cartoon-card rounded-3xl bg-white/95 p-4 sm:p-6">
        {/* Header & Global JSON/Reset Toolbar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-200 pb-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-slate-900">
              Chỉnh sửa câu hỏi
            </h1>
            <p className="text-sm font-bold text-slate-600">
              Mọi thay đổi được lưu tự động trên trình duyệt này.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-sm font-extrabold text-white whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              <span>Xuất file JSON</span>
            </button>

            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-sm font-extrabold text-white whitespace-nowrap"
            >
              <Upload className="h-4 w-4" />
              <span>Nhập file JSON</span>
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
              aria-label="Chọn tệp JSON để nhập"
            />

            <button
              type="button"
              onClick={() => setConfirmAction({ type: 'reset-defaults' })}
              className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-2 text-sm font-extrabold text-rose-800 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Khôi phục dữ liệu mặc định</span>
            </button>
          </div>
        </div>

        {/* Status Feedback */}
        {statusMessage && (
          <div
            role="status"
            className={`mb-4 rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold ${
              statusMessage.type === 'success'
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                : 'border-rose-600 bg-rose-50 text-rose-800'
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        {/* 2 Tabs: Round 2 / Round 3 */}
        <div className="mb-6 flex gap-2 rounded-2xl bg-slate-100 p-1.5" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'round2'}
            onClick={() => setActiveTab('round2')}
            className={`flex-1 cursor-pointer rounded-xl px-4 py-2.5 text-base font-extrabold transition-colors whitespace-nowrap ${
              activeTab === 'round2'
                ? 'border-2 border-slate-900 bg-amber-300 text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Vòng 2: Con Số Bí Ẩn ({round2.length} số)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'round3'}
            onClick={() => setActiveTab('round3')}
            className={`flex-1 cursor-pointer rounded-xl px-4 py-2.5 text-base font-extrabold transition-colors whitespace-nowrap ${
              activeTab === 'round3'
                ? 'border-2 border-slate-900 bg-emerald-300 text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Vòng 3: Nhìn Hình Đoán Sự Kiện ({round3.length} câu)
          </button>
        </div>

        {/* TAB 1: ROUND 2 EDITOR */}
        {activeTab === 'round2' && (
          <div className="space-y-5">
            <form
              onSubmit={handleAddRound2Number}
              className="flex flex-wrap items-end gap-3 rounded-2xl border-2 border-slate-200 bg-sky-50/70 p-4"
            >
              <div>
                <label
                  htmlFor="new-round2-number"
                  className="mb-1 block text-sm font-extrabold text-slate-800"
                >
                  Thêm con số mới (sẽ tự sắp xếp tăng dần)
                </label>
                <input
                  id="new-round2-number"
                  type="number"
                  min={0}
                  step={1}
                  value={newNumberInput}
                  onChange={(e) => {
                    setNewNumberInput(e.target.value);
                    setR2Error(null);
                  }}
                  placeholder="Ví dụ: 24"
                  className="w-48 rounded-xl border-2 border-slate-300 bg-white px-3.5 py-2 text-base font-bold text-slate-900 outline-none focus:border-sky-600"
                />
              </div>

              <button
                type="submit"
                className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-sm font-extrabold text-white whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>Thêm số</span>
              </button>

              {r2Error && (
                <p className="w-full text-sm font-extrabold text-rose-600">{r2Error}</p>
              )}
            </form>

            <div className="space-y-4">
              {round2.map((item) => {
                const draftVal = editingNumberDrafts[item.id] ?? String(item.number);
                const numberDirty = draftVal !== String(item.number);

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border-2 border-slate-300 bg-white p-4 shadow-sm"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`edit-num-${item.id}`}
                          className="text-sm font-extrabold text-slate-700"
                        >
                          Số:
                        </label>
                        <input
                          id={`edit-num-${item.id}`}
                          type="number"
                          min={0}
                          step={1}
                          value={draftVal}
                          onChange={(e) =>
                            setEditingNumberDrafts((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          className="w-24 rounded-xl border-2 border-slate-300 px-3 py-1.5 font-display text-xl font-extrabold text-slate-900 outline-none focus:border-sky-600"
                        />
                        {numberDirty && (
                          <button
                            type="button"
                            onClick={() => handleSaveRound2Number(item)}
                            className="cursor-pointer rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-sky-700"
                          >
                            Lưu số
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddR2Answer(item.id)}
                          className="flex cursor-pointer items-center gap-1 rounded-xl border border-slate-300 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 whitespace-nowrap"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Thêm đáp án</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({
                              type: 'delete-r2',
                              id: item.id,
                              number: item.number,
                            })
                          }
                          aria-label={`Xóa số ${item.number}`}
                          className="flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-extrabold text-rose-700 hover:bg-rose-100 whitespace-nowrap"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Xóa số</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {item.answers.length === 0 ? (
                        <p className="text-sm font-bold italic text-slate-500">
                          Chưa có đáp án nào cho số này.
                        </p>
                      ) : (
                        item.answers.map((ans, ansIdx) => (
                          <div key={`${item.id}-a-${ansIdx}`} className="flex items-center gap-2">
                            <span className="w-6 text-center text-xs font-black text-slate-500">
                              {ansIdx + 1}.
                            </span>
                            <input
                              type="text"
                              value={ans}
                              onChange={(e) =>
                                handleUpdateR2Answer(item.id, ansIdx, e.target.value)
                              }
                              aria-label={`Đáp án ${ansIdx + 1} của số ${item.number}`}
                              placeholder="Nhập nội dung đáp án Kinh Thánh..."
                              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900 outline-none focus:border-sky-600"
                            />
                            <button
                              type="button"
                              disabled={ansIdx === 0}
                              onClick={() => handleMoveR2Answer(item.id, ansIdx, ansIdx - 1)}
                              aria-label="Di chuyển đáp án lên"
                              className="cursor-pointer rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
                            >
                              <ArrowUp className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              disabled={ansIdx === item.answers.length - 1}
                              onClick={() => handleMoveR2Answer(item.id, ansIdx, ansIdx + 1)}
                              aria-label="Di chuyển đáp án xuống"
                              className="cursor-pointer rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35"
                            >
                              <ArrowDown className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmAction({
                                  type: 'delete-r2-answer',
                                  itemId: item.id,
                                  answerIndex: ansIdx,
                                })
                              }
                              aria-label={`Xóa đáp án ${ansIdx + 1}`}
                              className="cursor-pointer rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: ROUND 3 EDITOR */}
        {activeTab === 'round3' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-600">
                Hình ảnh tải lên sẽ tự động nén tối đa 1280px để lưu gọn trong trình duyệt.
              </p>
              <button
                type="button"
                onClick={handleAddRound3Question}
                className="cartoon-btn flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-extrabold text-white whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>Thêm câu hỏi mới</span>
              </button>
            </div>

            <div className="space-y-4">
              {round3.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border-2 border-slate-300 bg-white p-4 shadow-sm"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                    <span className="font-display text-xl font-extrabold text-sky-700">
                      Câu {idx + 1}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveRound3Question(idx, idx - 1)}
                        aria-label={`Di chuyển câu ${idx + 1} lên`}
                        className="cursor-pointer rounded-xl border border-slate-300 px-2.5 py-1 text-xs font-extrabold text-slate-700 hover:bg-slate-100 disabled:opacity-35"
                      >
                        ▲
                      </button>
                      <button
                        type="button"
                        disabled={idx === round3.length - 1}
                        onClick={() => handleMoveRound3Question(idx, idx + 1)}
                        aria-label={`Di chuyển câu ${idx + 1} xuống`}
                        className="cursor-pointer rounded-xl border border-slate-300 px-2.5 py-1 text-xs font-extrabold text-slate-700 hover:bg-slate-100 disabled:opacity-35"
                      >
                        ▼
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({ type: 'delete-r3', id: q.id, index: idx })
                        }
                        aria-label={`Xóa câu ${idx + 1}`}
                        className="flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-extrabold text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Xóa câu</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                    {/* Image Upload & Preview Column */}
                    <div className="md:col-span-4">
                      <div className="mb-2 flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50">
                        {q.image ? (
                          <img
                            src={q.image}
                            alt={`Xem trước câu ${idx + 1}`}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <div className="p-3 text-center text-xs font-bold text-slate-500">
                            🖼️ Chưa có hình
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-sky-600 bg-sky-50 px-3 py-2 text-xs font-extrabold text-sky-800 hover:bg-sky-100 whitespace-nowrap">
                          <ImagePlus className="h-4 w-4" />
                          <span>{q.image ? 'Thay hình' : 'Tải hình lên'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              handleImageUpload(q.id, e.target.files?.[0]);
                              e.target.value = '';
                            }}
                            className="hidden"
                          />
                        </label>

                        {q.image && (
                          <button
                            type="button"
                            onClick={() => handleUpdateRound3Field(q.id, 'image', '')}
                            className="cursor-pointer rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-700 hover:bg-rose-100 whitespace-nowrap"
                          >
                            Xóa hình
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Text Fields Column */}
                    <div className="space-y-3 md:col-span-8">
                      <div>
                        <label className="mb-1 block text-xs font-extrabold text-slate-700">
                          Đáp án sự kiện
                        </label>
                        <input
                          type="text"
                          value={q.answer}
                          onChange={(e) =>
                            handleUpdateRound3Field(q.id, 'answer', e.target.value)
                          }
                          placeholder="Ví dụ: Giô-na bị cá lớn nuốt"
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900 outline-none focus:border-sky-600"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-xs font-extrabold text-slate-700">
                            Tham chiếu sách Kinh Thánh
                          </label>
                          <input
                            type="text"
                            value={q.reference}
                            onChange={(e) =>
                              handleUpdateRound3Field(q.id, 'reference', e.target.value)
                            }
                            placeholder="Ví dụ: Giô-na 1–2"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900 outline-none focus:border-sky-600"
                          />
                        </div>

                        <div>
                          <span className="mb-1 block text-xs font-extrabold text-slate-700">
                            Thuộc phần Kinh Thánh
                          </span>
                          <div className="flex gap-2">
                            {(['Cựu Ước', 'Tân Ước'] as Testament[]).map((t) => {
                              const active = q.testament === t;
                              return (
                                <button
                                  key={t}
                                  type="button"
                                  onClick={() =>
                                    handleUpdateRound3Field(q.id, 'testament', t)
                                  }
                                  className={`flex-1 cursor-pointer rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition-colors whitespace-nowrap ${
                                    active
                                      ? t === 'Cựu Ước'
                                        ? 'border-slate-900 bg-amber-300 text-amber-950'
                                        : 'border-slate-900 bg-sky-500 text-white'
                                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                                  }`}
                                >
                                  {t === 'Cựu Ước' ? '📜 Cựu Ước' : '✝️ Tân Ước'}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-extrabold text-slate-700">
                          Gợi ý chữ (tùy chọn)
                        </label>
                        <textarea
                          rows={2}
                          value={q.hint}
                          onChange={(e) =>
                            handleUpdateRound3Field(q.id, 'hint', e.target.value)
                          }
                          placeholder="Nhập gợi ý chữ hiển thị dưới hình (để trống nếu không cần)..."
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900 outline-none focus:border-sky-600"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={confirmAction !== null}
        title={confirmModalCopy.title}
        message={confirmModalCopy.message}
        confirmLabel={confirmModalCopy.confirmLabel}
        onConfirm={executeConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </main>
  );
};
