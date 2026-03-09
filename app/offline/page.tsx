import Link from "next/link";

export default function OfflinePage() {
  return (
    <div className="panel px-6 py-6">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-700">Offline</p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">오프라인 상태입니다</h2>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        최근에 열어 본 문제, 복습 목록, 학습 기록은 IndexedDB에 남아 있으므로 다시 연결되기 전까지도 확인할 수 있습니다.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/quiz" className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white">
          학습 모드로 이동
        </Link>
        <Link href="/review" className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">
          복습 목록 보기
        </Link>
      </div>
    </div>
  );
}
