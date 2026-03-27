/**
 * VERI - 가치관 유형 테스트
 * 4축 × 방향당 5문항 = 40문항 → 16가지 유형
 * + 전체 응시자 유형 분포 통계
 */

import { useState, useEffect, useRef } from "react";
import { submitResult } from "./api";

// ─────────────────────────────────────────────
// 문항 데이터 (8방향 × 5문항 = 40문항)
// ─────────────────────────────────────────────
const QUESTIONS = [
    // ── 축 1: DS (발전 vs 안정) ──────────────────
    // D방향: 변화/도전/성장 지향 (5문항)
    { id: "DS_D1", text: "나는 변화가 없으면 답답함을 느낀다", axis: "DS", direction: "D" },
    { id: "DS_D2", text: "나는 불확실해도 더 나은 가능성이 있으면 도전한다", axis: "DS", direction: "D" },
    { id: "DS_D3", text: "나는 익숙해진 일보다 새로운 일이 더 재밌다", axis: "DS", direction: "D" },
    { id: "DS_D4", text: "나는 실패하더라도 시도한 것 자체에 의미를 둔다", axis: "DS", direction: "D" },
    { id: "DS_D5", text: "나는 현재에 만족하기보다 더 나은 모습을 추구한다", axis: "DS", direction: "D" },
    // S방향: 안정/루틴/유지 지향 (5문항)
    { id: "DS_S1", text: "나는 계획대로 흘러가는 하루가 좋다", axis: "DS", direction: "S" },
    { id: "DS_S2", text: "나는 한 가지를 꾸준히 깊게 하는 걸 좋아한다", axis: "DS", direction: "S" },
    { id: "DS_S3", text: "나는 갑작스러운 변화보다 예측 가능한 상황이 편하다", axis: "DS", direction: "S" },
    { id: "DS_S4", text: "나는 검증된 방법을 선호한다", axis: "DS", direction: "S" },
    { id: "DS_S5", text: "나는 안정적인 환경에서 더 좋은 결과를 낸다", axis: "DS", direction: "S" },

    // ── 축 2: IC (개인 vs 관계) ──────────────────
    // I방향: 독립/혼자/자기중심 (5문항)
    { id: "IC_I1", text: "나는 사람들과 오래 있으면 혼자만의 시간이 필요해진다", axis: "IC", direction: "I" },
    { id: "IC_I2", text: "나는 중요한 결정을 혼자 내리는 편이다", axis: "IC", direction: "I" },
    { id: "IC_I3", text: "나는 내 시간을 내 방식대로 쓰는 게 가장 중요하다", axis: "IC", direction: "I" },
    { id: "IC_I4", text: "나는 혼자 있는 시간이 충분해야 에너지가 충전된다", axis: "IC", direction: "I" },
    { id: "IC_I5", text: "나는 다른 사람에게 의지하기보다 스스로 해결하려 한다", axis: "IC", direction: "I" },
    // C방향: 관계/함께/타인중심 (5문항)
    { id: "IC_C1", text: "나는 좋은 일이 생기면 누군가와 나눠야 기쁨이 완성된다", axis: "IC", direction: "C" },
    { id: "IC_C2", text: "나는 힘들 때 혼자 끌어안기보다 털어놓는 편이다", axis: "IC", direction: "C" },
    { id: "IC_C3", text: "나는 사람들과 함께할 때 더 좋은 아이디어가 떠오른다", axis: "IC", direction: "C" },
    { id: "IC_C4", text: "나는 주변 사람들의 기분에 자연스럽게 영향을 받는다", axis: "IC", direction: "C" },
    { id: "IC_C5", text: "나는 혼자보다는 누군가와 함께하는 활동이 더 즐겁다", axis: "IC", direction: "C" },

    // ── 축 3: AM (인정 vs 의미) ──────────────────
    // A방향: 외부 인정/평가 중시 (5문항)
    { id: "AM_A1", text: "나는 아무도 알아주지 않으면 열심히 하기 어렵다", axis: "AM", direction: "A" },
    { id: "AM_A2", text: "나는 비판을 받으면 한동안 신경이 쓰인다", axis: "AM", direction: "A" },
    { id: "AM_A3", text: "나는 누가 지켜볼 때 더 잘 하게 된다", axis: "AM", direction: "A" },
    { id: "AM_A4", text: "나는 내 성과가 공식적으로 인정받을 때 보람을 느낀다", axis: "AM", direction: "A" },
    { id: "AM_A5", text: "나는 다른 사람의 평가가 내 자신감에 큰 영향을 준다", axis: "AM", direction: "A" },
    // M방향: 내적 의미/가치 중시 (5문항)
    { id: "AM_M1", text: "나는 아무도 모르더라도 옳다고 믿으면 한다", axis: "AM", direction: "M" },
    { id: "AM_M2", text: "나는 결과가 나빠도 과정이 가치있었으면 후회하지 않는다", axis: "AM", direction: "M" },
    { id: "AM_M3", text: "나는 남들이 뭐라 하든 내 기준에 맞으면 괜찮다", axis: "AM", direction: "M" },
    { id: "AM_M4", text: "나는 보상보다 일 자체의 의미가 더 중요하다", axis: "AM", direction: "M" },
    { id: "AM_M5", text: "나는 유행을 따르기보다 나만의 가치 기준으로 선택한다", axis: "AM", direction: "M" },

    // ── 축 4: ER (감성 vs 이성) ──────────────────
    // E방향: 감성/직관/느낌 중시 (5문항)
    { id: "ER_E1", text: "나는 논리보다 마음이 편한 선택을 한다", axis: "ER", direction: "E" },
    { id: "ER_E2", text: "나는 첫인상의 느낌을 중요하게 여긴다", axis: "ER", direction: "E" },
    { id: "ER_E3", text: "나는 상대 감정을 먼저 생각하고 행동한다", axis: "ER", direction: "E" },
    { id: "ER_E4", text: "나는 분위기나 느낌으로 상황을 판단하는 편이다", axis: "ER", direction: "E" },
    { id: "ER_E5", text: "나는 감동적인 이야기에 쉽게 마음이 움직인다", axis: "ER", direction: "E" },
    // R방향: 이성/논리/분석 중시 (5문항)
    { id: "ER_R1", text: "나는 근거 없는 주장은 쉽게 받아들이지 않는다", axis: "ER", direction: "R" },
    { id: "ER_R2", text: "나는 상황을 분석하고 나서 행동하는 편이다", axis: "ER", direction: "R" },
    { id: "ER_R3", text: "나는 감정보다 사실과 데이터를 믿는다", axis: "ER", direction: "R" },
    { id: "ER_R4", text: "나는 문제가 생기면 원인을 논리적으로 파악하려 한다", axis: "ER", direction: "R" },
    { id: "ER_R5", text: "나는 결정할 때 장단점을 꼼꼼히 비교한다", axis: "ER", direction: "R" },
];

// ─────────────────────────────────────────────
// 16가지 유형 정의
// ─────────────────────────────────────────────
const TYPES = {
    DIAE: { name: "몽상가", en: "The Dreamer", emoji: "🌙", desc: "혼자만의 세계에서 감성적으로 꿈을 키우는 자유로운 영혼. 독창적인 아이디어와 감수성으로 세상을 바라본다." },
    DIAR: { name: "발명가", en: "The Inventor", emoji: "⚙️", desc: "논리와 호기심으로 혼자 새로운 것을 탐구하는 독립적 사상가. 깊이 파고드는 집중력이 무기다." },
    DIME: { name: "방랑자", en: "The Wanderer", emoji: "🧭", desc: "의미를 찾아 자유롭게 떠나는 감성적인 영혼. 남의 시선에 흔들리지 않고 자신의 길을 간다." },
    DIMR: { name: "철학자", en: "The Philosopher", emoji: "💭", desc: "혼자 논리적으로 삶의 의미를 탐구하는 사상가. 끊임없이 깊은 질문을 던지며 세상을 이해하려 한다." },
    DCAE: { name: "탐험가", en: "The Explorer", emoji: "🔥", desc: "사람들과 함께 새로운 것을 찾아 나서는 감성적 모험가. 인정받는 에너지로 더 멀리 나아간다." },
    DCAR: { name: "전략가", en: "The Strategist", emoji: "♟️", desc: "논리적으로 관계를 활용해 목표를 달성하는 냉철한 리더. 인정받기 위해 치밀하게 설계하고 실행한다." },
    DCME: { name: "혁신가", en: "The Innovator", emoji: "✨", desc: "사람들과 함께 의미있는 변화를 만들어가는 감성적 선구자. 함께할 때 더 크게 빛난다." },
    DCMR: { name: "개척자", en: "The Pioneer", emoji: "🚀", desc: "논리와 관계를 활용해 의미있는 새 길을 여는 리더. 비전을 향해 체계적으로 나아간다." },
    SIAE: { name: "예술가", en: "The Artist", emoji: "🎨", desc: "안정 속에서 혼자 감성을 키우며 인정받고자 하는 창조적인 사람. 자신만의 세계를 조용히 구축한다." },
    SIAR: { name: "연구자", en: "The Researcher", emoji: "🔬", desc: "안정적인 환경에서 혼자 논리적으로 파고드는 탐구자. 전문성으로 세상을 이해하고 인정받는다." },
    SIME: { name: "치유자", en: "The Healer", emoji: "🌿", desc: "안정 속에서 혼자 의미를 찾는 내면의 탐구자. 조용하지만 깊은 감수성으로 주변을 치유한다." },
    SIMR: { name: "관찰자", en: "The Observer", emoji: "🔭", desc: "안정 속에서 혼자 논리적으로 세상을 분석하는 냉철한 사람. 말보다 생각이 많고 깊다." },
    SCAE: { name: "수호자", en: "The Guardian", emoji: "🛡️", desc: "안정된 관계 속에서 감성적으로 인정받는 따뜻한 보호자. 소중한 것을 지키는 데 삶의 의미가 있다." },
    SCAR: { name: "설계자", en: "The Architect", emoji: "📐", desc: "논리적으로 관계를 설계하고 안정 속에서 인정받는 체계적인 사람. 질서와 신뢰를 만든다." },
    SCME: { name: "양육자", en: "The Nurturer", emoji: "🤝", desc: "안정 속에서 함께 의미를 만들어가는 따뜻한 돌봄의 사람. 주변 사람의 성장이 곧 내 행복이다." },
    SCMR: { name: "조율자", en: "The Mediator", emoji: "⚖️", desc: "논리적으로 관계를 조율하며 안정 속에서 의미를 만드는 균형의 사람. 갈등을 조용히 해소한다." },
};

const ALL_TYPE_CODES = Object.keys(TYPES);

// ─────────────────────────────────────────────
// 유틸리티
// ─────────────────────────────────────────────
function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function calcResult(answers, shuffled) {
    // 방향별 점수 합산 + 문항 수 카운트
    const acc = { D: 0, S: 0, I: 0, C: 0, A: 0, M: 0, E: 0, R: 0 };
    const cnt = { D: 0, S: 0, I: 0, C: 0, A: 0, M: 0, E: 0, R: 0 };
    shuffled.forEach((q, i) => {
        const s = answers[i];
        if (!s) return;
        acc[q.direction] += s;
        cnt[q.direction] += 1;
    });

    // 문항 수로 나눠서 평균 점수로 정규화 (1~5 스케일)
    const avg = {};
    for (const key of Object.keys(acc)) {
        avg[key] = cnt[key] > 0 ? acc[key] / cnt[key] : 0;
    }

    // 같은 축의 두 방향 평균을 비교해서 퍼센트 계산
    const safe = (a, b) => (a + b) || 1;
    const pct = {
        D: Math.round(avg.D / safe(avg.D, avg.S) * 100),
        S: Math.round(avg.S / safe(avg.D, avg.S) * 100),
        I: Math.round(avg.I / safe(avg.I, avg.C) * 100),
        C: Math.round(avg.C / safe(avg.I, avg.C) * 100),
        A: Math.round(avg.A / safe(avg.A, avg.M) * 100),
        M: Math.round(avg.M / safe(avg.A, avg.M) * 100),
        E: Math.round(avg.E / safe(avg.E, avg.R) * 100),
        R: Math.round(avg.R / safe(avg.E, avg.R) * 100),
    };

    function axInfo(pA, pB) {
        const diff = Math.abs(pA - pB);
        if (diff <= 3) return { balanced: true, weak: false };
        if (diff < 15) return { balanced: false, weak: true };
        return { balanced: false, weak: false };
    }

    const a1 = pct.D >= pct.S ? "D" : "S";
    const a2 = pct.I >= pct.C ? "I" : "C";
    const a3 = pct.A >= pct.M ? "A" : "M";
    const a4 = pct.E >= pct.R ? "E" : "R";
    const code = a1 + a2 + a3 + a4;
    const type = TYPES[code] || TYPES["SIMR"];

    return {
        type, code, pct,
        axes: [
            { left: "발전", right: "안정", lP: pct.D, rP: pct.S, info: axInfo(pct.D, pct.S) },
            { left: "개인", right: "관계", lP: pct.I, rP: pct.C, info: axInfo(pct.I, pct.C) },
            { left: "인정", right: "의미", lP: pct.A, rP: pct.M, info: axInfo(pct.A, pct.M) },
            { left: "감성", right: "이성", lP: pct.E, rP: pct.R, info: axInfo(pct.E, pct.R) },
        ],
    };
}

// ─────────────────────────────────────────────
// 스타일 상수
// ─────────────────────────────────────────────
const BG = "linear-gradient(145deg,#f5f3ff 0%,#eff6ff 50%,#f0f9ff 100%)";
const CARD = {
    background: "#fff",
    borderRadius: 20,
    padding: "1.5rem",
    boxShadow: "0 2px 20px rgba(109,40,217,0.08)",
    border: "1px solid rgba(109,40,217,0.08)",
};
const SCALE_COLORS = ["#ef4444", "#f97316", "#eab308", "#84cc16", "#22c55e"];
const SCALE_LABELS = ["전혀\n아니다", "아니다", "보통", "그렇다", "매우\n그렇다"];
const FONT = "'Pretendard Variable','Pretendard','Apple SD Gothic Neo',sans-serif";

// ─────────────────────────────────────────────
// 컴포넌트: 로고
// ─────────────────────────────────────────────
function Logo() {
    return (
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            <span style={{
                fontSize: 28, fontWeight: 900, letterSpacing: -1,
                background: "linear-gradient(135deg,#7c3aed,#2563eb)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>VERI</span>
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2, letterSpacing: 2 }}>가치관 유형 테스트</div>
        </div>
    );
}

// ─────────────────────────────────────────────
// 컴포넌트: 축 바 차트
// ─────────────────────────────────────────────
function AxisBar({ ax }) {
    const dominant = ax.lP > ax.rP ? "left" : "right";
    return (
        <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
                <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 500 }}>{ax.left}</span>
                {ax.info.balanced && <span style={{ fontSize: 10, background: "#fef9c3", color: "#854d0e", borderRadius: 999, padding: "0.1rem 0.6rem", fontWeight: 600 }}>균형</span>}
                {ax.info.weak && !ax.info.balanced && <span style={{ fontSize: 10, background: "#ede9fe", color: "#5b21b6", borderRadius: 999, padding: "0.1rem 0.6rem", fontWeight: 600 }}>약한 성향</span>}
                <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 500 }}>{ax.right}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "0.35rem" }}>
                <span style={{ fontSize: 26, fontWeight: 800, color: dominant === "left" ? "#6d28d9" : "#d1d5db" }}>{ax.lP}%</span>
                <span style={{ fontSize: 11, color: "#e5e7eb" }}>vs</span>
                <span style={{ fontSize: 26, fontWeight: 800, color: dominant === "right" ? "#2563eb" : "#d1d5db" }}>{ax.rP}%</span>
            </div>
            <div style={{ height: 10, background: "#f3f4f6", borderRadius: 999, overflow: "hidden", display: "flex" }}>
                <div style={{ height: "100%", width: `${ax.lP}%`, background: ax.info.balanced ? "linear-gradient(90deg,#f59e0b,#eab308)" : "linear-gradient(90deg,#7c3aed,#4f46e5)", transition: "width 1.2s cubic-bezier(0.4,0,0.2,1)" }} />
                <div style={{ height: "100%", width: `${ax.rP}%`, background: ax.info.balanced ? "linear-gradient(90deg,#eab308,#ca8a04)" : "linear-gradient(90deg,#93c5fd,#60a5fa)", transition: "width 1.2s cubic-bezier(0.4,0,0.2,1)" }} />
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────
// 컴포넌트: 통계 분포 차트 (NEW!)
// ─────────────────────────────────────────────
function StatsSection({ stats, myCode }) {
    if (!stats) return null;

    const { total, distribution, myType } = stats;

    // 분포 데이터를 정렬 (내 유형 하이라이트)
    const sorted = ALL_TYPE_CODES
        .map(code => ({
            code,
            count: distribution[code] || 0,
            pct: total > 0 ? Math.round(((distribution[code] || 0) / total) * 1000) / 10 : 0,
            isMine: code === myCode,
        }))
        .sort((a, b) => b.count - a.count);

    const maxCount = Math.max(...sorted.map(s => s.count), 1);

    return (
        <div style={{ ...CARD, marginBottom: "1rem" }}>
            {/* 내 유형 통계 요약 */}
            <div style={{
                textAlign: "center",
                marginBottom: "1.5rem",
                padding: "1.2rem",
                background: "linear-gradient(135deg, #f5f3ff, #eff6ff)",
                borderRadius: 16,
            }}>
                <div style={{ fontSize: 13, color: "#6b7280", marginBottom: "0.5rem" }}>
                    전체 <span style={{ fontWeight: 800, color: "#1e1b4b" }}>{total.toLocaleString()}</span>명의 응시자 중
                </div>
                <div style={{ fontSize: 36, fontWeight: 900, color: "#1e1b4b", lineHeight: 1.2 }}>
                    <span style={{
                        background: "linear-gradient(135deg,#7c3aed,#2563eb)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                    }}>{myType.percentage}%</span>
                </div>
                <div style={{ fontSize: 14, color: "#4b5563", marginTop: "0.3rem" }}>
                    가 당신과 같은 <strong>{myCode}</strong> 유형이에요
                </div>

                {/* 희귀도 뱃지 */}
                {myType.rarity && (
                    <div style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.4rem",
                        marginTop: "0.8rem",
                        padding: "0.4rem 1rem",
                        background: "#fff",
                        borderRadius: 999,
                        border: `1.5px solid ${myType.rarity.color}20`,
                        boxShadow: `0 2px 12px ${myType.rarity.color}15`,
                    }}>
                        <span style={{ fontSize: 16 }}>{myType.rarity.emoji}</span>
                        <span style={{ fontSize: 13, fontWeight: 700, color: myType.rarity.color }}>
                            {myType.rarity.label}
                        </span>
                        <span style={{ fontSize: 11, color: "#9ca3af" }}>
                            ({myType.count}명)
                        </span>
                    </div>
                )}
            </div>

            {/* 16개 유형 분포 차트 */}
            <div style={{ marginBottom: "0.5rem" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#1e1b4b", marginBottom: "0.8rem" }}>
                    📊 전체 유형 분포
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                    {sorted.map(item => (
                        <div key={item.code} style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            padding: item.isMine ? "0.35rem 0.5rem" : "0.2rem 0.5rem",
                            background: item.isMine ? "linear-gradient(90deg, #ede9fe, #dbeafe)" : "transparent",
                            borderRadius: 10,
                            transition: "all 0.3s ease",
                        }}>
                            {/* 유형 코드 + 이모지 */}
                            <div style={{
                                width: 70,
                                display: "flex",
                                alignItems: "center",
                                gap: "0.3rem",
                                flexShrink: 0,
                            }}>
                                <span style={{ fontSize: 14 }}>{TYPES[item.code]?.emoji}</span>
                                <span style={{
                                    fontSize: 12,
                                    fontWeight: item.isMine ? 800 : 500,
                                    color: item.isMine ? "#5b21b6" : "#6b7280",
                                    fontFamily: "monospace",
                                }}>{item.code}</span>
                            </div>

                            {/* 바 */}
                            <div style={{ flex: 1, height: item.isMine ? 16 : 10, background: "#f3f4f6", borderRadius: 999, overflow: "hidden" }}>
                                <div style={{
                                    height: "100%",
                                    width: `${maxCount > 0 ? (item.count / maxCount) * 100 : 0}%`,
                                    background: item.isMine
                                        ? "linear-gradient(90deg, #7c3aed, #2563eb)"
                                        : "linear-gradient(90deg, #c4b5fd, #93c5fd)",
                                    borderRadius: 999,
                                    transition: "width 1s cubic-bezier(0.4,0,0.2,1)",
                                    minWidth: item.count > 0 ? 4 : 0,
                                }} />
                            </div>

                            {/* 퍼센트 */}
                            <span style={{
                                width: 42,
                                textAlign: "right",
                                fontSize: 11,
                                fontWeight: item.isMine ? 800 : 500,
                                color: item.isMine ? "#5b21b6" : "#9ca3af",
                                flexShrink: 0,
                            }}>
                                {item.pct}%
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────
// 컴포넌트: 인트로 화면 (NEW!)
// ─────────────────────────────────────────────
function IntroScreen({ onStart }) {
    return (
        <div style={{
            minHeight: "100vh",
            background: BG,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem 1rem",
            fontFamily: FONT,
        }}>
            <div style={{ width: "100%", maxWidth: 480, textAlign: "center", animation: "fu 0.6s ease" }}>
                {/* 로고 */}
                <div style={{ marginBottom: "2rem" }}>
                    <div style={{ fontSize: 64, marginBottom: "0.5rem" }}>🔮</div>
                    <div style={{
                        fontSize: 48, fontWeight: 900, letterSpacing: -2,
                        background: "linear-gradient(135deg,#7c3aed,#2563eb)",
                        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                        lineHeight: 1.1,
                    }}>VERI</div>
                    <div style={{ fontSize: 15, color: "#6b7280", marginTop: "0.5rem", letterSpacing: 4 }}>
                        가치관 유형 테스트
                    </div>
                </div>

                {/* 설명 */}
                <div style={{ ...CARD, marginBottom: "1.5rem", textAlign: "left" }}>
                    <div style={{ fontSize: 15, color: "#1e1b4b", fontWeight: 700, marginBottom: "0.8rem" }}>
                        나의 가치관 DNA를 알아보세요
                    </div>
                    <div style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.8 }}>
                        40개의 질문을 통해 당신의 가치관을 4가지 축으로 분석합니다.
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "1rem" }}>
                        {[
                            { label: "발전 vs 안정", color: "#7c3aed" },
                            { label: "개인 vs 관계", color: "#2563eb" },
                            { label: "인정 vs 의미", color: "#0891b2" },
                            { label: "감성 vs 이성", color: "#059669" },
                        ].map(tag => (
                            <span key={tag.label} style={{
                                fontSize: 11, fontWeight: 600,
                                padding: "0.3rem 0.7rem",
                                borderRadius: 999,
                                background: `${tag.color}10`,
                                color: tag.color,
                                border: `1px solid ${tag.color}20`,
                            }}>{tag.label}</span>
                        ))}
                    </div>
                </div>

                {/* 특징 */}
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
                    {[
                        { icon: "⏱️", text: "약 5분" },
                        { icon: "🎯", text: "40문항" },
                        { icon: "📊", text: "16유형" },
                    ].map(item => (
                        <div key={item.text} style={{
                            flex: 1, ...CARD, padding: "0.8rem",
                            display: "flex", flexDirection: "column", alignItems: "center", gap: "0.3rem",
                        }}>
                            <span style={{ fontSize: 20 }}>{item.icon}</span>
                            <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>{item.text}</span>
                        </div>
                    ))}
                </div>

                {/* 시작 버튼 */}
                <button onClick={onStart} style={{
                    width: "100%", padding: "1.1rem",
                    background: "linear-gradient(135deg,#7c3aed,#2563eb)",
                    border: "none", borderRadius: 16,
                    color: "#fff", fontSize: 17, fontWeight: 800,
                    cursor: "pointer", letterSpacing: 1,
                    boxShadow: "0 4px 24px rgba(124,58,237,0.3)",
                    transition: "transform 0.2s ease, box-shadow 0.2s ease",
                }}
                    onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 6px 30px rgba(124,58,237,0.4)"; }}
                    onMouseLeave={e => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "0 4px 24px rgba(124,58,237,0.3)"; }}
                >
                    테스트 시작하기 →
                </button>
            </div>
            <style>{`@keyframes fu{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}`}</style>
        </div>
    );
}

// ─────────────────────────────────────────────
// 메인 컴포넌트
// ─────────────────────────────────────────────
export default function App() {
    const [phase, setPhase] = useState("intro"); // intro | test | result
    const [shuffled] = useState(() => shuffle(QUESTIONS));
    const [current, setCurrent] = useState(0);
    const [answers, setAnswers] = useState({});
    const [result, setResult] = useState(null);
    const [stats, setStats] = useState(null);
    const [anim, setAnim] = useState(false);
    const [statsLoading, setStatsLoading] = useState(false);
    const submitted = useRef(false);

    // 결과 나오면 서버에 전송
    useEffect(() => {
        if (result && !submitted.current) {
            submitted.current = true;
            setStatsLoading(true);
            submitResult(result.code, result.axes)
                .then(data => {
                    if (data) setStats(data);
                })
                .finally(() => setStatsLoading(false));
        }
    }, [result]);

    function handleAnswer(score) {
        if (anim) return;
        const na = { ...answers, [current]: score };
        setAnswers(na);
        setAnim(true);
        setTimeout(() => {
            if (current < shuffled.length - 1) {
                setCurrent(current + 1);
            } else {
                const r = calcResult(na, shuffled);
                setResult(r);
                setPhase("result");
            }
            setAnim(false);
        }, 260);
    }

    function restart() {
        setCurrent(0);
        setAnswers({});
        setResult(null);
        setStats(null);
        setStatsLoading(false);
        submitted.current = false;
        setPhase("test");
    }

    // ── 인트로 화면 ──
    if (phase === "intro") {
        return <IntroScreen onStart={() => setPhase("test")} />;
    }

    // ── 결과 화면 ──
    if (phase === "result" && result) {
        const { type, code, axes } = result;
        const hasBalanced = axes.some(a => a.info.balanced);
        const hasWeak = axes.some(a => a.info.weak);

        return (
            <div style={{ minHeight: "100vh", background: BG, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", padding: "2rem 1rem", fontFamily: FONT }}>
                <div style={{ width: "100%", maxWidth: 520, animation: "fu 0.5s ease" }}>
                    <Logo />

                    {/* 유형 카드 */}
                    <div style={{ ...CARD, textAlign: "center", marginBottom: "1rem" }}>
                        <div style={{ display: "inline-block", background: "linear-gradient(135deg,#ede9fe,#dbeafe)", borderRadius: 999, padding: "0.25rem 1rem", fontSize: 11, color: "#5b21b6", letterSpacing: 3, marginBottom: "0.8rem", textTransform: "uppercase", fontWeight: 600 }}>Your VERI Type</div>
                        <div style={{ fontSize: 52, marginBottom: "0.3rem" }}>{type.emoji}</div>
                        <div style={{ fontSize: 56, fontWeight: 900, letterSpacing: -3, background: "linear-gradient(135deg,#6d28d9,#2563eb)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1, marginBottom: "0.4rem" }}>{code}</div>
                        <div style={{ fontSize: 22, fontWeight: 700, color: "#1e1b4b", marginBottom: "0.2rem" }}>{type.name}</div>
                        <div style={{ fontSize: 13, color: "#7c3aed", letterSpacing: 1, marginBottom: "1rem" }}>{type.en}</div>
                        <p style={{ color: "#4b5563", lineHeight: 1.8, fontSize: 14, margin: 0 }}>{type.desc}</p>
                    </div>

                    {/* 안내 배너 */}
                    {hasBalanced && (
                        <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 14, padding: "0.75rem 1rem", marginBottom: "1rem", fontSize: 13, color: "#92400e" }}>
                            ⚖️ 일부 축이 <strong>균형 상태</strong>예요. 두 성향을 모두 가진 유연한 사람일 수 있어요.
                        </div>
                    )}
                    {hasWeak && !hasBalanced && (
                        <div style={{ background: "#f5f3ff", border: "1px solid #ddd6fe", borderRadius: 14, padding: "0.75rem 1rem", marginBottom: "1rem", fontSize: 13, color: "#5b21b6" }}>
                            💡 일부 축의 성향 차이가 크지 않아요. 상황에 따라 다르게 행동할 수 있어요.
                        </div>
                    )}

                    {/* 축 분석 */}
                    <div style={{ ...CARD, marginBottom: "1rem" }}>
                        {axes.map((ax, i) => (
                            <div key={i} style={{ marginBottom: i < 3 ? "1.4rem" : 0 }}>
                                <AxisBar ax={ax} />
                            </div>
                        ))}
                    </div>

                    {/* ★ 통계 섹션 (NEW!) */}
                    {statsLoading && (
                        <div style={{ ...CARD, textAlign: "center", marginBottom: "1rem", padding: "2rem" }}>
                            <div style={{ fontSize: 24, marginBottom: "0.5rem", animation: "spin 1s linear infinite" }}>📊</div>
                            <div style={{ fontSize: 13, color: "#6b7280" }}>전체 응시자 통계를 불러오는 중...</div>
                            <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
                        </div>
                    )}
                    {stats && <StatsSection stats={stats} myCode={code} />}
                    {!stats && !statsLoading && (
                        <div style={{ ...CARD, textAlign: "center", marginBottom: "1rem", padding: "1.2rem" }}>
                            <div style={{ fontSize: 13, color: "#9ca3af" }}>
                                📊 통계 서버에 연결할 수 없어요. 통계는 서버 실행 후 확인 가능해요.
                            </div>
                        </div>
                    )}

                    {/* 다시 테스트 */}
                    <button onClick={restart} style={{
                        width: "100%", padding: "1rem",
                        background: "linear-gradient(135deg,#7c3aed,#2563eb)",
                        border: "none", borderRadius: 14,
                        color: "#fff", fontSize: 16, fontWeight: 700,
                        cursor: "pointer", letterSpacing: 1,
                        boxShadow: "0 4px 20px rgba(124,58,237,0.25)",
                    }}>다시 테스트하기</button>
                </div>
                <style>{`@keyframes fu{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}`}</style>
            </div>
        );
    }

    // ── 질문 화면 ──
    const progress = Math.round(current / shuffled.length * 100);
    const q = shuffled[current];

    return (
        <div style={{ minHeight: "100vh", background: BG, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem 1rem", fontFamily: FONT }}>
            <div style={{ width: "100%", maxWidth: 540 }}>
                <Logo />

                {/* 진행도 */}
                <div style={{ marginBottom: "1.5rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                        <span style={{ fontSize: 12, color: "#9ca3af" }}>진행도</span>
                        <span style={{ fontSize: 12, color: "#7c3aed", fontWeight: 600 }}>{current + 1} / {shuffled.length}</span>
                    </div>
                    <div style={{ height: 6, background: "#e9d5ff", borderRadius: 999 }}>
                        <div style={{ height: "100%", width: `${progress}%`, background: "linear-gradient(90deg,#7c3aed,#2563eb)", borderRadius: 999, transition: "width 0.4s ease" }} />
                    </div>
                </div>

                {/* 질문 카드 */}
                <div style={{
                    ...CARD,
                    minHeight: 130,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: "1.5rem",
                    opacity: anim ? 0 : 1,
                    transform: anim ? "translateY(-8px)" : "translateY(0)",
                    transition: "opacity 0.26s ease,transform 0.26s ease",
                }}>
                    <p style={{ color: "#1e1b4b", fontSize: 18, lineHeight: 1.7, textAlign: "center", margin: 0, fontWeight: 600 }}>
                        {q.text}
                    </p>
                </div>

                {/* 척도 버튼 */}
                <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
                    {[1, 2, 3, 4, 5].map(score => {
                        const sel = answers[current] === score;
                        const c = SCALE_COLORS[score - 1];
                        return (
                            <button key={score} onClick={() => handleAnswer(score)} style={{
                                flex: 1,
                                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                                gap: "0.35rem",
                                padding: "0.7rem 0.1rem",
                                borderRadius: 16,
                                border: sel ? `2px solid ${c}` : "1.5px solid #e9d5ff",
                                background: sel ? `${c}15` : "#fff",
                                color: sel ? c : "#9ca3af",
                                cursor: "pointer",
                                transition: "all 0.18s ease",
                                boxShadow: sel ? `0 2px 12px ${c}30` : "0 1px 4px rgba(109,40,217,0.05)",
                            }}>
                                <span style={{ fontSize: 20, fontWeight: 800 }}>{score}</span>
                                <span style={{ fontSize: 9, fontWeight: 500, lineHeight: 1.3, textAlign: "center", whiteSpace: "pre-line" }}>{SCALE_LABELS[score - 1]}</span>
                            </button>
                        );
                    })}
                </div>

                {/* 이전 버튼 */}
                {current > 0 && (
                    <button onClick={() => setCurrent(current - 1)} style={{
                        width: "100%", padding: "0.75rem",
                        background: "transparent",
                        border: "1.5px solid #e9d5ff",
                        borderRadius: 12,
                        color: "#9ca3af", fontSize: 14, cursor: "pointer",
                    }}>← 이전 문항</button>
                )}
            </div>
        </div>
    );
}
