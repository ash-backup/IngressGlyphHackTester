export type Locale = 'zh' | 'en' | 'ja';

const LOCALE_STORAGE_KEY = 'ingress_locale';

export const LOCALE_LABELS: Record<Locale, string> = {
  zh: '中文',
  en: 'English',
  ja: '日本語',
};

export type TranslationKey = keyof typeof translations.en;

const translations = {
  en: {
    'setup.subtitle': 'Agent Training Simulator',
    'setup.language': 'Language',
    'setup.testMode': 'Test Mode',
    'setup.modeOriginal': 'Original',
    'setup.modeChaos': 'Chaos',
    'setup.sequenceLength': 'Sequence Length',
    'setup.commandOverride': 'Command Channel Override',
    'setup.initiateHack': 'Initiate Hack',
    'setup.examMode': 'Exam Mode',
    'setup.reversedExamMode': 'Draw Exam',
    'setup.glyphLibrary': 'Glyph Library',
    'setup.total': 'TOTAL',
    'setup.perfect': 'PERFECT',

    'alert.noGlyphs': 'No glyphs available. Please add some in the Editor.',
    'alert.insufficientGlyphs': 'Insufficient glyphs in library. Please add more in the Editor.',

    'editor.abort': 'Abort',
    'editor.newGlyph': 'New Glyph',
    'editor.drawHint': 'Draw a path connecting the nodes.',
    'editor.glyphNamePlaceholder': 'GLYPH NAME',
    'editor.saveGlyph': 'Save Glyph',
    'editor.newPhrase': 'New Phrase',
    'editor.emptySequence': 'Empty Sequence',
    'editor.dictionary': 'Dictionary',
    'editor.savePhrase': 'Save Phrase',
    'editor.glyphs': 'Glyphs',
    'editor.phrases': 'Phrases',
    'editor.phraseLibrary': 'Phrase Library',
    'editor.import': 'Import',
    'editor.export': 'Export',
    'editor.reset': 'Reset',
    'editor.add': 'Add',
    'editor.importTitle': 'Import Library',
    'editor.exportTitle': 'Export Library',
    'editor.deleteGlyph': 'Delete Glyph',
    'editor.deletePhrase': 'Delete Phrase',
    'editor.importFailed': 'Failed to import glyph library. Invalid format.',

    'command.incomingGlyph': 'Incoming Glyph',
    'command.channelOpen': 'Command Channel Open',

    'practice.undo': 'Undo',
    'practice.processing': 'Processing...',
    'practice.success': 'SUCCESS',
    'practice.failed': 'FAILED',

    'result.hackComplete': 'Hack Complete',
    'result.glyphsCorrect': 'Glyphs Correct',
    'result.totalTime': 'Total Time',
    'result.speedBonus': 'Speed Bonus',
    'result.speedActive': 'ACTIVE',
    'result.speedNone': 'NONE',
    'result.apReceived': 'AP RECEIVED',
    'result.acknowledge': 'Acknowledge',

    'exam.countdownHint': 'Exam starting soon',
    'exam.processing': 'Processing...',
    'exam.question': 'Question',
    'exam.elapsed': 'Elapsed',
    'exam.drawPrompt': 'Draw this glyph',

    'examResult.title': 'Exam Complete',
    'examResult.correctCount': 'Correct {correct} / {total}',
    'examResult.totalTime': 'Total Time',
    'examResult.wrongReview': 'Wrong Answers ({count})',
    'examResult.correctAnswer': 'Correct Answer',
    'examResult.yourAnswer': 'Your Answer',
    'examResult.timedOut': 'Timed Out',
    'examResult.allCorrect': 'All correct!',
    'examResult.confirm': 'Confirm',
  },
  zh: {
    'setup.subtitle': '特工训练模拟器',
    'setup.language': '语言',
    'setup.testMode': '测试模式',
    'setup.modeOriginal': '原版',
    'setup.modeChaos': '混沌',
    'setup.sequenceLength': '序列长度',
    'setup.commandOverride': '指令通道覆盖',
    'setup.initiateHack': '开始 Hack',
    'setup.examMode': '考试模式',
    'setup.reversedExamMode': '绘画考试',
    'setup.glyphLibrary': '图形库',
    'setup.total': '总计',
    'setup.perfect': '完美',

    'alert.noGlyphs': '无可用图形，请先在编辑器中添加。',
    'alert.insufficientGlyphs': '图形库不足，无法开始考试。请先在编辑器中添加更多图形。',

    'editor.abort': '返回',
    'editor.newGlyph': '新建 Glyph',
    'editor.drawHint': '绘制连接节点的路径。',
    'editor.glyphNamePlaceholder': 'GLYPH 名称',
    'editor.saveGlyph': '保存 Glyph',
    'editor.newPhrase': '新建短语',
    'editor.emptySequence': '空序列',
    'editor.dictionary': '字典',
    'editor.savePhrase': '保存短语',
    'editor.glyphs': 'Glyphs',
    'editor.phrases': 'Phrases',
    'editor.phraseLibrary': 'Phrase Library',
    'editor.import': '导入',
    'editor.export': '导出',
    'editor.reset': '重置',
    'editor.add': '添加',
    'editor.importTitle': '导入库',
    'editor.exportTitle': '导出库',
    'editor.deleteGlyph': '删除 Glyph',
    'editor.deletePhrase': '删除短语',
    'editor.importFailed': '导入 Glyph 库失败，格式无效。',

    'command.incomingGlyph': 'Incoming Glyph',
    'command.channelOpen': 'Command Channel Open',

    'practice.undo': '撤销',
    'practice.processing': '处理中...',
    'practice.success': 'SUCCESS',
    'practice.failed': 'FAILED',

    'result.hackComplete': 'Hack 完成',
    'result.glyphsCorrect': '正确 Glyph 数',
    'result.totalTime': '总用时',
    'result.speedBonus': '速度加成',
    'result.speedActive': 'ACTIVE',
    'result.speedNone': 'NONE',
    'result.apReceived': 'AP RECEIVED',
    'result.acknowledge': '确认',

    'exam.countdownHint': '考试即将开始',
    'exam.processing': '处理中...',
    'exam.question': '题目',
    'exam.elapsed': '用时',
    'exam.drawPrompt': '绘制该 Glyph',

    'examResult.title': '考试完成',
    'examResult.correctCount': '答对 {correct} / {total} 题',
    'examResult.totalTime': '总用时',
    'examResult.wrongReview': '错题回顾 ({count})',
    'examResult.correctAnswer': '正确答案',
    'examResult.yourAnswer': '你的答案',
    'examResult.timedOut': '超时',
    'examResult.allCorrect': '全部答对！',
    'examResult.confirm': '确认',
  },
  ja: {
    'setup.subtitle': 'エージェント訓練シミュレーター',
    'setup.language': '言語',
    'setup.testMode': 'テストモード',
    'setup.modeOriginal': 'オリジナル',
    'setup.modeChaos': 'カオス',
    'setup.sequenceLength': 'シーケンス長',
    'setup.commandOverride': 'コマンドチャンネル上書き',
    'setup.initiateHack': 'ハック開始',
    'setup.examMode': '試験モード',
    'setup.reversedExamMode': '描画試験',
    'setup.glyphLibrary': 'グリフライブラリ',
    'setup.total': '合計',
    'setup.perfect': 'パーフェクト',

    'alert.noGlyphs': '利用可能なグリフがありません。エディターで追加してください。',
    'alert.insufficientGlyphs': 'グリフライブラリが不足しています。エディターで追加してください。',

    'editor.abort': '戻る',
    'editor.newGlyph': '新規 Glyph',
    'editor.drawHint': 'ノードを結ぶパスを描画してください。',
    'editor.glyphNamePlaceholder': 'GLYPH 名',
    'editor.saveGlyph': 'Glyph を保存',
    'editor.newPhrase': '新規フレーズ',
    'editor.emptySequence': '空のシーケンス',
    'editor.dictionary': '辞書',
    'editor.savePhrase': 'フレーズを保存',
    'editor.glyphs': 'Glyphs',
    'editor.phrases': 'Phrases',
    'editor.phraseLibrary': 'Phrase Library',
    'editor.import': 'インポート',
    'editor.export': 'エクスポート',
    'editor.reset': 'リセット',
    'editor.add': '追加',
    'editor.importTitle': 'ライブラリをインポート',
    'editor.exportTitle': 'ライブラリをエクスポート',
    'editor.deleteGlyph': 'Glyph を削除',
    'editor.deletePhrase': 'フレーズを削除',
    'editor.importFailed': 'Glyph ライブラリのインポートに失敗しました。形式が無効です。',

    'command.incomingGlyph': 'Incoming Glyph',
    'command.channelOpen': 'Command Channel Open',

    'practice.undo': '元に戻す',
    'practice.processing': '処理中...',
    'practice.success': 'SUCCESS',
    'practice.failed': 'FAILED',

    'result.hackComplete': 'ハック完了',
    'result.glyphsCorrect': '正解グリフ数',
    'result.totalTime': '合計時間',
    'result.speedBonus': 'スピードボーナス',
    'result.speedActive': 'ACTIVE',
    'result.speedNone': 'NONE',
    'result.apReceived': 'AP RECEIVED',
    'result.acknowledge': '確認',

    'exam.countdownHint': 'まもなく試験開始',
    'exam.processing': '処理中...',
    'exam.question': '問題',
    'exam.elapsed': '経過時間',
    'exam.drawPrompt': 'このグリフを描画',

    'examResult.title': '試験完了',
    'examResult.correctCount': '正解 {correct} / {total} 問',
    'examResult.totalTime': '合計時間',
    'examResult.wrongReview': '不正解の復習 ({count})',
    'examResult.correctAnswer': '正解',
    'examResult.yourAnswer': 'あなたの回答',
    'examResult.timedOut': '時間切れ',
    'examResult.allCorrect': '全問正解！',
    'examResult.confirm': '確認',
  },
} as const;

function detectBrowserLocale(): Locale {
  const lang = navigator.language.toLowerCase();
  if (lang.startsWith('zh')) return 'zh';
  if (lang.startsWith('ja')) return 'ja';
  return 'en';
}

export function getStoredLocale(): Locale {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored === 'zh' || stored === 'en' || stored === 'ja') return stored;
  } catch {
    // ignore
  }
  return detectBrowserLocale();
}

export function setStoredLocale(locale: Locale): void {
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore
  }
}

export function t(locale: Locale, key: TranslationKey, params?: Record<string, string | number>): string {
  let text: string = translations[locale][key] ?? translations.en[key];
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}
