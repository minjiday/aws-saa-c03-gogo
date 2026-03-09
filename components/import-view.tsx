"use client";

import { useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { useStudy } from "@/components/study-provider";
import { validateImportPayload } from "@/lib/import";

const sampleImportJson = `{
  "questions": [
    {
      "id": "custom-vpc-endpoint-001",
      "exam": "SAA-C03",
      "type": "single",
      "question": "사설 서브넷의 EC2가 인터넷을 거치지 않고 S3에 접근해야 한다. 가장 적절한 선택지는 무엇인가?",
      "options": [
        "S3용 Gateway VPC Endpoint",
        "NAT Gateway",
        "인터넷 게이트웨이",
        "퍼블릭 프록시 서버"
      ],
      "answers": [0],
      "difficulty": "medium",
      "services": ["VPC Endpoint", "S3", "VPC"],
      "domain": "네트워킹",
      "keywords": ["사설 접속", "인터넷 미경유", "S3"],
      "trapKeywords": ["NAT Gateway", "인터넷 게이트웨이"],
      "explanation": {
        "correctReason": "S3는 Gateway Endpoint로 사설 연결할 수 있다.",
        "wrongReasons": [
          "",
          "NAT는 인터넷 경유라 핵심 요구를 놓친다.",
          "인터넷 게이트웨이는 사설 연결이 아니다.",
          "프록시는 운영 부담만 늘어난다."
        ],
        "summary": "S3 사설 접속 키워드면 Gateway Endpoint.",
        "memoryTip": "S3/DynamoDB는 Gateway Endpoint를 먼저 본다.",
        "compare": ["Gateway Endpoint vs NAT Gateway"],
        "pitfall": "사설 서브넷이라는 이유만으로 NAT를 고르면 함정이다."
      }
    }
  ]
}`;

export function ImportView() {
  const { ready, questions, importQuestions } = useStudy();
  const [rawJson, setRawJson] = useState(sampleImportJson);
  const [result, setResult] = useState<{ added: number; duplicates: string[]; invalids: string[] } | null>(null);

  if (!ready) {
    return <EmptyState title="문제 import 화면을 준비하는 중입니다" description="현재 문제 풀과 기존 ID를 읽고 있습니다." />;
  }

  return (
    <div className="grid gap-5">
      <section className="panel px-6 py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-700">Import</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">합법적으로 보유한 문제 JSON 가져오기</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">스크래핑 기능 없이 JSON 붙여넣기 또는 파일 업로드로 문제 풀을 확장할 수 있습니다.</p>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <article className="panel px-5 py-5">
          <textarea
            value={rawJson}
            onChange={(event) => setRawJson(event.target.value)}
            className="min-h-[420px] w-full rounded-[24px] border border-slate-200 bg-slate-950 px-4 py-4 font-mono text-sm text-slate-100"
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <label className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">
              파일 업로드
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) {
                    return;
                  }
                  const text = await file.text();
                  setRawJson(text);
                }}
              />
            </label>
            <button
              type="button"
              onClick={async () => {
                const validation = validateImportPayload(rawJson, new Set(questions.map((question) => question.id)));
                if (validation.validQuestions.length > 0) {
                  await importQuestions(validation.validQuestions);
                }
                setResult({
                  added: validation.validQuestions.length,
                  duplicates: validation.duplicateIds,
                  invalids: validation.invalidItems,
                });
              }}
              className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
            >
              유효성 검사 후 병합
            </button>
          </div>
        </article>

        <aside className="space-y-4">
          <section className="panel px-5 py-5">
            <h3 className="section-title">현재 문제 풀</h3>
            <p className="mt-3 text-3xl font-semibold text-slate-950">{questions.length}</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">내장 문제와 import 문제를 합친 전체 개수입니다.</p>
          </section>
          <section className="panel px-5 py-5">
            <h3 className="section-title">검사 결과</h3>
            {result ? (
              <div className="mt-4 space-y-3 text-sm text-slate-700">
                <p>추가됨: {result.added}</p>
                <p>중복 ID: {result.duplicates.length === 0 ? "없음" : result.duplicates.join(", ")}</p>
                <p>유효하지 않은 항목: {result.invalids.length === 0 ? "없음" : result.invalids.join(" / ")}</p>
              </div>
            ) : (
              <p className="mt-4 text-sm leading-6 text-slate-600">아직 검사하지 않았습니다.</p>
            )}
          </section>
        </aside>
      </section>
    </div>
  );
}
