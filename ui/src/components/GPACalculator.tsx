import React, { useState, useEffect } from 'react';
import type { SubjectEntry } from '../types';
import init, { calculate_gpa } from 'rust-gpa-core';
import wasmUrl from 'rust-gpa-core/rust_gpa_core_bg.wasm?url';
import { generatePDF } from '../utils/pdfGenerator';
import { saveSubjects } from '../utils/storage';
import { convertScoreToPoint } from '../utils/gradeConversion';

export const GPACalculator: React.FC = () => {
    const [subjects, setSubjects] = useState<SubjectEntry[]>([]);
    const [gpa, setGpa] = useState<number>(0);
    const [error, setError] = useState<string | null>(null);
    const [isWasmReady, setIsWasmReady] = useState(false);

    // Bulk Import State
    const [showImport, setShowImport] = useState(false);
    const [importText, setImportText] = useState('');

    // Input Mode State
    const [inputMode, setInputMode] = useState<'gpa' | 'score'>('gpa');

    // PDF Export Options
    const [pdfUseGradePoint, setPdfUseGradePoint] = useState(false);

    useEffect(() => {
        const loadWasm = async () => {
            try {
                // Explicitly load the Wasm binary
                await init(wasmUrl);
                setIsWasmReady(true);
            } catch (e) {
                console.error("Failed to load Wasm:", e);
                setError(`Failed to load Wasm module: ${e}`);
            }
        };
        loadWasm();

        // Load preset data (overwrite localStorage for accurate report)
        const presetSubjects: SubjectEntry[] = [
            { id: crypto.randomUUID(), name: '基礎数学Ⅰ', credit: 3, grade_point: 3.0, score: 86 },
            { id: crypto.randomUUID(), name: '基礎数学Ⅱ', credit: 3, grade_point: 4.0, score: 95 },
            { id: crypto.randomUUID(), name: '化学Ⅰ', credit: 2, grade_point: 4.0, score: 94 },
            { id: crypto.randomUUID(), name: '情報処理基礎', credit: 2, grade_point: 3.0, score: 88 },
            { id: crypto.randomUUID(), name: '国語総合Ⅰ', credit: 2, grade_point: 4.0, score: 91 },
            { id: crypto.randomUUID(), name: 'コミュニケーション日本語Ⅰ', credit: 1, grade_point: 4.0, score: 96 },
            { id: crypto.randomUUID(), name: '地理総合', credit: 2, grade_point: 3.0, score: 84 },
            { id: crypto.randomUUID(), name: '理科総合', credit: 2, grade_point: 4.0, score: 98 },
            { id: crypto.randomUUID(), name: 'スポーツ科学Ⅰ', credit: 2, grade_point: 2.0, score: 73 },
            { id: crypto.randomUUID(), name: '総合英語Ⅰ', credit: 2, grade_point: 4.0, score: 91 },
            { id: crypto.randomUUID(), name: 'コミュニケーション英語Ⅰ', credit: 3, grade_point: 4.0, score: 96 },
            { id: crypto.randomUUID(), name: '芸術', credit: 1, grade_point: 3.0, score: 88 },
            { id: crypto.randomUUID(), name: '高専生のコミュニケーション入門', credit: 2, grade_point: 4.0, score: 100 },
            { id: crypto.randomUUID(), name: 'プログラミング入門', credit: 2, grade_point: 4.0, score: 99 },
            { id: crypto.randomUUID(), name: '工学基礎実験', credit: 2, grade_point: 4.0, score: 96 },
            { id: crypto.randomUUID(), name: '工学リテラシー', credit: 2, grade_point: 4.0, score: 95 },
            { id: crypto.randomUUID(), name: 'コミュニケーション日本語Ⅱ', credit: 1, grade_point: 4.0, score: 96 },
            { id: crypto.randomUUID(), name: '線形代数Ⅰ', credit: 1, grade_point: 4.0, score: 94 },
            { id: crypto.randomUUID(), name: '化学ⅡA', credit: 1, grade_point: 4.0, score: 94 },
            { id: crypto.randomUUID(), name: '化学ⅡB', credit: 1, grade_point: 4.0, score: 96 },
            { id: crypto.randomUUID(), name: '物理Ⅰ', credit: 3, grade_point: 4.0, score: 98 },
            { id: crypto.randomUUID(), name: 'スポーツ科学Ⅱ', credit: 2, grade_point: 3.0, score: 82 },
            { id: crypto.randomUUID(), name: '総合英語ⅡA', credit: 1, grade_point: 3.0, score: 88 },
            { id: crypto.randomUUID(), name: '総合英語ⅡB', credit: 1, grade_point: 4.0, score: 94 },
            { id: crypto.randomUUID(), name: 'コミュニケーション英語Ⅱ', credit: 2, grade_point: 3.0, score: 88 },
            { id: crypto.randomUUID(), name: '歴史総合', credit: 2, grade_point: 1.0, score: 69 },
            { id: crypto.randomUUID(), name: '微分積分ⅠA', credit: 2, grade_point: 4.0, score: 95 },
            { id: crypto.randomUUID(), name: '微分積分ⅠB', credit: 2, grade_point: 4.0, score: 98 },
            { id: crypto.randomUUID(), name: '特別研修', credit: 1, grade_point: 4.0, score: 100 },
            { id: crypto.randomUUID(), name: 'センシング演習基礎', credit: 1, grade_point: 4.0, score: 97 },
            { id: crypto.randomUUID(), name: '力学基礎', credit: 1, grade_point: 4.0, score: 96 },
            { id: crypto.randomUUID(), name: '工業力学基礎', credit: 1, grade_point: 4.0, score: 93 },
            { id: crypto.randomUUID(), name: '電気磁気学基礎', credit: 1, grade_point: 3.0, score: 81 },
            { id: crypto.randomUUID(), name: '電気回路基礎', credit: 1, grade_point: 4.0, score: 99 },
            { id: crypto.randomUUID(), name: 'プログラミング基礎', credit: 2, grade_point: 4.0, score: 96 },
            { id: crypto.randomUUID(), name: '生産システム実習基礎', credit: 2, grade_point: 3.0, score: 88 },
            { id: crypto.randomUUID(), name: '情報工学実験Ⅰ', credit: 2, grade_point: 4.0, score: 100 },
            { id: crypto.randomUUID(), name: 'コンピュータアーキテクチャ', credit: 2, grade_point: 4.0, score: 99 },
        ];
        setSubjects(presetSubjects);
    }, []);

    useEffect(() => {
        if (isWasmReady) {
            calculate();
        }
        // Save to storage whenever subjects change
        if (subjects.length > 0) {
            saveSubjects(subjects);
        }
    }, [subjects, isWasmReady]);

    const calculate = () => {
        if (!isWasmReady) return;

        // Map frontend structure to Wasm expected structure
        const data = subjects.map(s => ({
            credit: s.credit,
            grade_point: s.grade_point
        }));

        try {
            const result = calculate_gpa(data);
            setGpa(result);
            setError(null);
        } catch (e: any) {
            console.error("Calculation error:", e);
            setError(`Calculation Error: ${e.toString()}`);
        }
    };

    const addSubject = () => {
        setSubjects([...subjects, {
            id: crypto.randomUUID(),
            name: '',
            credit: 2,
            grade_point: 3.0,
            score: inputMode === 'score' ? 80 : undefined
        }]);
    };

    const removeSubject = (id: string) => {
        if (subjects.length > 0) {
            setSubjects(subjects.filter(s => s.id !== id));
        }
    };

    const updateSubject = (id: string, field: keyof SubjectEntry, value: string | number) => {
        setSubjects(subjects.map(s => {
            if (s.id === id) {
                const updated = { ...s, [field]: value };

                // If updating score, auto-calculate grade_point
                if (field === 'score' && typeof value === 'number') {
                    updated.grade_point = convertScoreToPoint(value);
                }

                return updated;
            }
            return s;
        }));
    };

    const [isExporting, setIsExporting] = useState(false);

    const handleExport = async () => {
        setIsExporting(true);
        try {
            await generatePDF(subjects, gpa, pdfUseGradePoint);
        } catch (e) {
            console.error("Export failed:", e);
            setError("Failed to generate PDF. Please try again.");
        } finally {
            setIsExporting(false);
        }
    };

    const handleBulkImport = () => {
        const lines = importText.split('\n');
        const newSubjects: SubjectEntry[] = [];

        for (const line of lines) {
            const parts = line.split(',').map(p => p.trim());
            if (parts.length >= 3) {
                const name = parts[0];
                const credit = parseFloat(parts[1]);
                const val = parseFloat(parts[2]);

                if (!isNaN(credit) && !isNaN(val)) {
                    let gradePoint = val;
                    let score = undefined;

                    // Simple heuristic: if value > 4.0, treat as score
                    if (val > 4.0) {
                        score = val;
                        gradePoint = convertScoreToPoint(val);
                    }

                    newSubjects.push({
                        id: crypto.randomUUID(),
                        name,
                        credit,
                        grade_point: gradePoint,
                        score
                    });
                }
            }
        }

        if (newSubjects.length > 0) {
            setSubjects([...subjects, ...newSubjects]);
            setImportText('');
            setShowImport(false);
        } else {
            alert("No valid data found. Format: Name, Credit, Grade/Score");
        }
    };

    return (
        <div className="card fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Subjects</h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <div className="mode-toggle" style={{ background: '#334155', borderRadius: '0.25rem', padding: '2px' }}>
                        <button
                            style={{
                                background: inputMode === 'gpa' ? 'var(--accent-color)' : 'transparent',
                                border: 'none', color: 'white', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', cursor: 'pointer', fontSize: '0.8rem'
                            }}
                            onClick={() => setInputMode('gpa')}
                        >
                            GPA Mode
                        </button>
                        <button
                            style={{
                                background: inputMode === 'score' ? 'var(--accent-color)' : 'transparent',
                                border: 'none', color: 'white', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', cursor: 'pointer', fontSize: '0.8rem'
                            }}
                            onClick={() => setInputMode('score')}
                        >
                            Score Mode
                        </button>
                    </div>
                    <button
                        className="btn-primary"
                        style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
                        onClick={() => setShowImport(!showImport)}
                    >
                        {showImport ? 'Close Import' : 'Bulk Import'}
                    </button>
                </div>
            </div>

            {showImport && (
                <div className="fade-in" style={{ marginBottom: '1.5rem', background: '#334155', padding: '1rem', borderRadius: '0.5rem' }}>
                    <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#cbd5e1' }}>
                        Paste CSV data (Name, Credit, Grade OR Score):<br />
                        <code style={{ color: 'var(--accent-color)' }}>Math, 4, 85</code>
                    </p>
                    <textarea
                        value={importText}
                        onChange={(e) => setImportText(e.target.value)}
                        style={{ width: '100%', height: '100px', background: '#1e293b', color: 'white', border: '1px solid var(--border-color)', borderRadius: '0.25rem', padding: '0.5rem', fontFamily: 'monospace' }}
                        placeholder="Math, 4, 4.0&#10;Physics, 3, 85"
                    />
                    <button className="btn-primary" onClick={handleBulkImport} style={{ marginTop: '0.5rem', width: '100%' }}>
                        Import Data
                    </button>
                </div>
            )}

            <div className="input-group" style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
                <div>Subject Data</div>
                <div>Credits</div>
                <div>{inputMode === 'gpa' ? 'GPA' : 'Score'}</div>
                <div style={{ width: '40px' }}></div>
            </div>

            {subjects.map((sub) => (
                <div key={sub.id} className="input-group fade-in">
                    <input
                        type="text"
                        value={sub.name}
                        placeholder="Subject Name"
                        onChange={(e) => updateSubject(sub.id, 'name', e.target.value)}
                    />
                    <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.5"
                        value={sub.credit}
                        onChange={(e) => updateSubject(sub.id, 'credit', parseFloat(e.target.value) || 0)}
                    />

                    {inputMode === 'gpa' ? (
                        <select
                            value={sub.grade_point}
                            onChange={(e) => updateSubject(sub.id, 'grade_point', parseFloat(e.target.value))}
                        >
                            <option value={4.0}>S (4.0)</option>
                            <option value={3.0}>A (3.0)</option>
                            <option value={2.0}>B (2.0)</option>
                            <option value={1.0}>C (1.0)</option>
                            <option value={0.0}>F (0.0)</option>
                        </select>
                    ) : (
                        <input
                            type="number"
                            min="0"
                            max="100"
                            value={sub.score ?? 0}
                            onChange={(e) => updateSubject(sub.id, 'score', parseFloat(e.target.value) || 0)}
                            style={{ background: '#1e293b', border: '1px solid var(--border-color)', color: 'white', padding: '0.5rem', borderRadius: '0.25rem' }}
                        />
                    )}

                    <button
                        className="btn-danger"
                        onClick={() => removeSubject(sub.id)}
                        title="Remove"
                    >
                        ✕
                    </button>
                </div>
            ))}

            <button className="btn-add" onClick={addSubject}>+ Add Subject</button>

            <div className="result-section">
                {error && <div style={{ color: 'var(--danger-color)', marginBottom: '1rem' }}>{error}</div>}
                <div className="gpa-label">Calculated GPA</div>
                <div className="gpa-value">{gpa.toFixed(2)}</div>

                <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.9rem', color: '#cbd5e1' }}>
                    <input
                        type="checkbox"
                        id="pdfOption"
                        checked={pdfUseGradePoint}
                        onChange={(e) => setPdfUseGradePoint(e.target.checked)}
                    />
                    <label htmlFor="pdfOption">Export with Grade Points (4.0) instead of Letters</label>
                </div>

                <button
                    className="btn-primary"
                    onClick={handleExport}
                    disabled={isExporting}
                    style={{ marginTop: '0.5rem', width: '100%', opacity: isExporting ? 0.7 : 1, cursor: isExporting ? 'wait' : 'pointer' }}
                >
                    {isExporting ? '⏳ Generating PDF...' : '📄 Export PDF Report'}
                </button>
            </div>
        </div>
    );
};
