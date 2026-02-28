'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { ConflictEvent, Territory, CasualtyData } from '@/lib/types';

interface Props {
    events: ConflictEvent[];
    casualties: CasualtyData[];
    territories: Territory[];
}

type ThreatLevel = 'low' | 'medium' | 'high' | 'critical';

interface Analysis {
    threatLevel: ThreatLevel;
    summary: string;
    hotspots: { location: string; side: string; severity: string; analysis: string }[];
    prediction: string;
    keyInsights: string[];
}

const threatConfig: Record<ThreatLevel, { label: string; color: string; bg: string; pulse: string }> = {
    low: { label: 'LOW', color: '#22c55e', bg: 'bg-green-950', pulse: 'shadow-green-500/40' },
    medium: { label: 'MEDIUM', color: '#eab308', bg: 'bg-yellow-950', pulse: 'shadow-yellow-500/40' },
    high: { label: 'HIGH', color: '#f97316', bg: 'bg-orange-950', pulse: 'shadow-orange-500/40' },
    critical: { label: 'CRITICAL', color: '#ef4444', bg: 'bg-red-950', pulse: 'shadow-red-500/50' },
};

const severityColor: Record<string, string> = {
    high: '#ef4444',
    medium: '#f97316',
    low: '#22c55e',
};

export default function AISituationPanel({ events, casualties, territories }: Props) {
    const [analysis, setAnalysis] = useState<Analysis | null>(null);
    const [rawStream, setRawStream] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [noApiKey, setNoApiKey] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<string>('');
    const abortRef = useRef<AbortController | null>(null);

    const fetchAnalysis = useCallback(async () => {
        if (events.length === 0) return;

        // Cancel any existing request
        if (abortRef.current) abortRef.current.abort();
        const abort = new AbortController();
        abortRef.current = abort;

        setLoading(true);
        setError(null);
        setNoApiKey(false);
        setAnalysis(null);
        setRawStream('');

        try {
            const res = await fetch('/api/ai-analysis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ events, casualties, territories }),
                signal: abort.signal,
            });

            if (res.status === 401) {
                setNoApiKey(true);
                setLoading(false);
                return;
            }

            if (!res.ok) throw new Error(`API error ${res.status}`);

            const reader = res.body!.getReader();
            const decoder = new TextDecoder();
            let accumulated = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                const chunk = decoder.decode(value, { stream: true });
                accumulated += chunk;
                setRawStream(accumulated);
            }

            // Parse final JSON
            try {
                const parsed: Analysis = JSON.parse(accumulated.trim());
                setAnalysis(parsed);
                setLastUpdated(new Date().toLocaleTimeString());
            } catch {
                setError('AI returned an unexpected format. Please retry.');
            }
        } catch (err: any) {
            if (err.name !== 'AbortError') {
                setError(err.message || 'Failed to connect to AI');
            }
        } finally {
            setLoading(false);
        }
    }, [events, casualties, territories]);

    // Auto-fetch when data is loaded
    useEffect(() => {
        if (events.length > 0 && !analysis && !loading) {
            fetchAnalysis();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [events.length]);

    const threat = analysis ? threatConfig[analysis.threatLevel] : null;

    return (
        <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700 bg-slate-800/60">
                <div className="flex items-center gap-3">
                    <div className="relative flex h-3 w-3">
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${loading ? 'bg-blue-400' : analysis ? 'bg-green-400' : 'bg-slate-600'} opacity-75`} />
                        <span className={`relative inline-flex rounded-full h-3 w-3 ${loading ? 'bg-blue-500' : analysis ? 'bg-green-500' : 'bg-slate-600'}`} />
                    </div>
                    <h2 className="text-base font-semibold text-slate-100 tracking-wide">
                        AI Situation Report
                    </h2>
                    <span className="text-xs text-slate-500 font-mono bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                        Claude claude-haiku-4-5
                    </span>
                </div>

                <div className="flex items-center gap-3">
                    {lastUpdated && (
                        <span className="text-xs text-slate-500">Updated {lastUpdated}</span>
                    )}
                    <button
                        onClick={fetchAnalysis}
                        disabled={loading}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-600 text-xs text-slate-300 hover:bg-slate-700 hover:border-slate-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        <span className={loading ? 'animate-spin' : ''}>⟳</span>
                        {loading ? 'Analyzing...' : 'Refresh'}
                    </button>
                </div>
            </div>

            <div className="p-6">
                {/* Error */}
                {error && (
                    <div className="mb-4 px-4 py-3 rounded-lg bg-red-950 border border-red-800 text-red-300 text-sm">
                        ⚠️ {error}
                    </div>
                )}

                {/* Loading skeleton / streaming indicator */}
                {loading && !analysis && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="h-8 w-24 rounded-full bg-slate-800 animate-pulse" />
                            <div className="h-4 w-48 rounded bg-slate-800 animate-pulse" />
                        </div>
                        <div className="space-y-2">
                            <div className="h-3 w-full rounded bg-slate-800 animate-pulse" />
                            <div className="h-3 w-5/6 rounded bg-slate-800 animate-pulse" />
                            <div className="h-3 w-4/6 rounded bg-slate-800 animate-pulse" />
                        </div>
                        {rawStream && (
                            <div className="mt-4 p-3 bg-slate-800 rounded-lg border border-slate-700 font-mono text-xs text-slate-400 max-h-32 overflow-hidden">
                                <span className="text-blue-400">◈ Streaming: </span>
                                {rawStream.slice(-120)}
                                <span className="animate-pulse text-blue-400">▋</span>
                            </div>
                        )}
                    </div>
                )}

                {/* Analysis Result */}
                {analysis && threat && (
                    <div className="space-y-6">
                        {/* Threat Level Badge */}
                        <div className="flex items-center gap-4">
                            <div
                                className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-bold tracking-widest shadow-lg ${threat.bg}`}
                                style={{ borderColor: threat.color, color: threat.color, boxShadow: `0 0 16px ${threat.color}30` }}
                            >
                                <span className="relative flex h-2.5 w-2.5">
                                    <span
                                        className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                                        style={{ background: threat.color }}
                                    />
                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ background: threat.color }} />
                                </span>
                                THREAT LEVEL: {threat.label}
                            </div>
                        </div>

                        {/* Summary */}
                        <div>
                            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">Situation Summary</h3>
                            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{analysis.summary}</p>
                        </div>

                        {/* Key Insights */}
                        {analysis.keyInsights?.length > 0 && (
                            <div>
                                <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">Key Intelligence</h3>
                                <ul className="space-y-1.5">
                                    {analysis.keyInsights.map((insight, i) => (
                                        <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                                            <span className="text-blue-400 mt-0.5 flex-shrink-0">▸</span>
                                            {insight}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Hotspots */}
                        {analysis.hotspots?.length > 0 && (
                            <div>
                                <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-3">Active Hotspots</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {analysis.hotspots.map((hs, i) => (
                                        <div
                                            key={i}
                                            className="bg-slate-800 rounded-lg p-3 border border-slate-700 hover:border-slate-600 transition-colors"
                                        >
                                            <div className="flex items-center justify-between mb-1.5">
                                                <span className="text-sm font-medium text-slate-200">📍 {hs.location}</span>
                                                <span
                                                    className="text-xs px-2 py-0.5 rounded-full font-medium"
                                                    style={{
                                                        color: severityColor[hs.severity] || '#94a3b8',
                                                        background: `${severityColor[hs.severity]}18`,
                                                        border: `1px solid ${severityColor[hs.severity]}40`
                                                    }}
                                                >
                                                    {hs.severity?.toUpperCase()}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-400 mb-1">{hs.side}</p>
                                            <p className="text-xs text-slate-300 leading-relaxed">{hs.analysis}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Prediction */}
                        <div className="border border-blue-900/50 bg-blue-950/30 rounded-lg p-4">
                            <h3 className="text-xs font-semibold uppercase tracking-widest text-blue-400 mb-2">
                                🔮 Near-Term Outlook
                            </h3>
                            <p className="text-sm text-slate-300 leading-relaxed">{analysis.prediction}</p>
                        </div>
                    </div>
                )}

                {/* No API Key Setup Guide */}
                {noApiKey && !loading && (
                    <div className="rounded-lg border border-amber-800/60 bg-amber-950/40 p-5 space-y-3">
                        <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
                            🔑 Anthropic API Key Required
                        </div>
                        <p className="text-sm text-slate-300 leading-relaxed">
                            To enable live AI conflict analysis, add your Anthropic API key to the project:
                        </p>
                        <ol className="space-y-1.5 text-sm text-slate-400 list-decimal list-inside">
                            <li>Open <code className="bg-slate-800 px-1.5 py-0.5 rounded text-amber-300 text-xs">.env.local</code> in the project root</li>
                            <li>Replace <code className="bg-slate-800 px-1.5 py-0.5 rounded text-amber-300 text-xs">your_anthropic_api_key_here</code> with your real key</li>
                            <li>Restart the dev server (<code className="bg-slate-800 px-1.5 py-0.5 rounded text-amber-300 text-xs">pnpm dev</code>)</li>
                            <li>Click <strong className="text-slate-200">Refresh</strong> above</li>
                        </ol>
                        <a
                            href="https://console.anthropic.com/keys"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                        >
                            Get your API key at console.anthropic.com →
                        </a>
                    </div>
                )}

                {/* Empty state */}
                {!loading && !analysis && !error && !noApiKey && (
                    <div className="text-center py-8 text-slate-500 text-sm">
                        Waiting for conflict data to load...
                    </div>
                )}
            </div>
        </div>
    );
}
