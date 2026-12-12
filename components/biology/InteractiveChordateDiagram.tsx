"use client";

import React, { useState } from "react";
import Link from "next/link";

interface Hallmark {
  id: string;
  number: string;
  name: string;
  etymology: string;
  explanation: string;
  termId: string;
  cx: number;
  cy: number;
  color: string;
}

const HALLMARKS: Hallmark[] = [
  {
    id: "nerve-cord",
    number: "01",
    name: "Dorsal hollow nerve cord",
    etymology: "Latin dorsum (back) + Greek chordē (cord)",
    explanation:
      "A longitudinal, fluid-filled neural tube positioned dorsal to the notochord. In vertebrates it differentiates into the brain and spinal cord.",
    termId: "EBMA-CH-005",
    cx: 410,
    cy: 112,
    color: "#2B5B84",
  },
  {
    id: "notochord",
    number: "02",
    name: "Notochord",
    etymology: "Greek nōton (back) + chordē (cord/string)",
    explanation:
      "A flexible, rod-like mesodermal structure providing axial support between the digestive tract and dorsal nerve cord. Persists in lancelets; largely replaced by vertebrae in most adult vertebrates.",
    termId: "EBMA-CH-002",
    cx: 430,
    cy: 148,
    color: "#0F6B52",
  },
  {
    id: "pharyngeal",
    number: "03",
    name: "Pharyngeal slits / pouches",
    etymology: "Greek pharynx (throat)",
    explanation:
      "Paired openings or pouches in the throat region. Used for suspension feeding or gas exchange in aquatic chordates, and modified into head and neck structures in tetrapod embryos.",
    termId: "EBMA-CH-004",
    cx: 245,
    cy: 196,
    color: "#C88A1E",
  },
  {
    id: "endostyle",
    number: "04",
    name: "Endostyle / thyroid gland",
    etymology: "Greek endon (within) + stylos (pillar)",
    explanation:
      "A ciliated, mucus-secreting groove on the ventral floor of the pharynx in tunicates and lancelets that traps food particles; evolutionarily homologous to the vertebrate thyroid gland.",
    termId: "EBMA-CH-006",
    cx: 215,
    cy: 222,
    color: "#9E4F7D",
  },
  {
    id: "tail",
    number: "05",
    name: "Post-anal tail",
    etymology: "Latin post- (behind) + anus",
    explanation:
      "A muscular body extension projecting posterior to the anus, containing skeletal/notochordal support and assisting locomotion or balance during at least some life stage.",
    termId: "EBMA-CH-003",
    cx: 665,
    cy: 168,
    color: "#1E7A50",
  },
];

export function InteractiveChordateDiagram({
  showTermLinks = true,
}: {
  showTermLinks?: boolean;
}) {
  const [selectedId, setSelectedId] = useState<string>(HALLMARKS[1].id);
  const active =
    HALLMARKS.find((item) => item.id === selectedId) ?? HALLMARKS[0];

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      <div className="lg:col-span-7 rounded-3xl border border-border bg-surface p-5 shadow-xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="font-mono-code text-xs uppercase tracking-wider text-text-muted">
            Plate I · Generalised Chordate Body Plan
          </span>
          <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
            Select a hallmark
          </span>
        </div>

        <svg
          viewBox="0 0 760 320"
          role="img"
          aria-label="Schematic anatomical diagram of a generalised chordate illustrating the five defining hallmarks"
          className="w-full h-auto rounded-2xl bg-surface-alt border border-border"
        >
          {/* Outer body silhouette */}
          <path
            d="M 85 162 C 110 92, 235 72, 415 80 C 540 86, 635 128, 718 164 C 635 202, 540 242, 415 246 C 245 252, 132 230, 85 162 Z"
            fill="currentColor"
            fillOpacity="0.06"
            stroke="currentColor"
            strokeOpacity="0.32"
            strokeWidth="2.5"
          />

          {/* Mouth & Digestive tract */}
          <path
            d="M 96 172 L 195 178 C 235 180, 290 198, 495 202 L 548 228"
            fill="none"
            stroke="#9B7A54"
            strokeWidth="12"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />
          <text
            x="555"
            y="246"
            className="fill-current text-[11px] font-mono"
            opacity="0.65"
          >
            Anus
          </text>
          <text
            x="92"
            y="152"
            className="fill-current text-[11px] font-mono"
            opacity="0.65"
          >
            Mouth
          </text>

          {/* 1. Dorsal hollow nerve cord */}
          <path
            d="M 135 124 C 245 102, 455 104, 678 154"
            fill="none"
            stroke="#2B5B84"
            strokeWidth={selectedId === "nerve-cord" ? "11" : "8"}
            strokeLinecap="round"
            opacity={selectedId === "nerve-cord" ? 1 : 0.72}
          />

          {/* 2. Notochord */}
          <path
            d="M 142 146 C 260 132, 470 134, 686 164"
            fill="none"
            stroke="#0F6B52"
            strokeWidth={selectedId === "notochord" ? "15" : "12"}
            strokeLinecap="round"
            opacity={selectedId === "notochord" ? 1 : 0.78}
          />

          {/* 3. Pharyngeal slits */}
          {[218, 240, 262, 284].map((x) => (
            <rect
              key={x}
              x={x}
              y="180"
              width="9"
              height="30"
              rx="4.5"
              fill="#C88A1E"
              opacity={selectedId === "pharyngeal" ? 1 : 0.75}
            />
          ))}

          {/* 4. Endostyle */}
          <path
            d="M 185 218 Q 235 232 285 218"
            fill="none"
            stroke="#9E4F7D"
            strokeWidth={selectedId === "endostyle" ? "8" : "6"}
            strokeLinecap="round"
            opacity={selectedId === "endostyle" ? 1 : 0.75}
          />

          {/* 5. Post-anal tail indicator */}
          <path
            d="M 556 168 L 702 168"
            fill="none"
            stroke="#1E7A50"
            strokeDasharray="6 5"
            strokeWidth="3"
            opacity={selectedId === "tail" ? 1 : 0.6}
          />

          {/* Interactive hotspot markers */}
          {HALLMARKS.map((h) => {
            const isSelected = h.id === selectedId;
            return (
              <g
                key={h.id}
                role="button"
                tabIndex={0}
                aria-label={`Select ${h.name}`}
                aria-pressed={isSelected}
                onClick={() => setSelectedId(h.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedId(h.id);
                  }
                }}
                className="cursor-pointer"
              >
                <circle
                  cx={h.cx}
                  cy={h.cy}
                  r={isSelected ? 19 : 15}
                  fill={h.color}
                  stroke="#FFFFFF"
                  strokeWidth="3"
                />
                <text
                  x={h.cx}
                  y={h.cy + 4}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="11"
                  fontWeight="700"
                >
                  {h.number}
                </text>
              </g>
            );
          })}
        </svg>

        <p className="mt-3 text-xs text-text-muted">
          Schematic teaching plate illustrating the five chordate hallmarks across developmental stages.
        </p>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: active.color }}
            >
              {active.number}
            </span>
            <h2 className="font-display text-xl font-bold text-text">
              {active.name}
            </h2>
          </div>

          <div className="mt-4 rounded-xl bg-accent-soft px-3.5 py-2.5">
            <p className="font-mono-code text-[11px] uppercase tracking-wider text-accent font-semibold">
              Etymology
            </p>
            <p className="text-sm font-medium text-text mt-0.5">
              {active.etymology}
            </p>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-text">
            {active.explanation}
          </p>

          {showTermLinks ? (
            <div className="mt-5 pt-4 border-t border-border">
              <Link
                href={`/student/terms/${active.termId}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                Open full dictionary entry →
              </Link>
            </div>
          ) : null}
        </div>

        <div className="grid gap-2">
          {HALLMARKS.map((h) => {
            const isSelected = h.id === selectedId;
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => setSelectedId(h.id)}
                aria-pressed={isSelected}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  isSelected
                    ? "border-primary bg-primary-soft text-text font-semibold"
                    : "border-border bg-surface text-text hover:bg-surface-alt"
                }`}
              >
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                  style={{ backgroundColor: h.color }}
                >
                  {h.number}
                </span>
                <span className="text-sm flex-1">{h.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
