# AWS SAA-C03 Sprint Webapp

한 달 안에 AWS Certified Solutions Architect - Associate 시험 합격을 목표로 하는 실전형 학습 웹앱입니다.

## 포함 기능

- 대시보드
- 문제 풀이
- 오답노트
- 키워드 암기
- 오늘 공부 요약

## 기술 스택

- Next.js App Router
- TypeScript
- Tailwind CSS
- localStorage
- 로컬 JSON 문제 데이터

## 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`을 열면 됩니다.

## 페이지

- `/` 대시보드
- `/quiz` 문제 풀이
- `/review` 오답노트
- `/keywords` 키워드 암기
- `/summary` 오늘 공부 요약

## 데이터 구조

문제 데이터는 [`data/questions.json`](./data/questions.json)에 있으며, `Question` 타입은 [`types/exam.ts`](./types/exam.ts)에 정의되어 있습니다.

## 이후 확장 예시

- Supabase 기반 사용자별 동기화
- 문제 수백 개 이상으로 확장
- 실제 시험 모드
- 스페이스드 리피티션
- 서비스별 약점 리포트
