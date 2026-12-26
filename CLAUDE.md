# Game Developer Portfolio — Project Rules

## Language

- Respond in Korean (한국어)
- Code comments in English

## Tech Stack

- **Framework**: Astro
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Deploy**: GitHub Pages

## Design Direction

- **플레이 화면이 중심** — 선명한 스크린샷을 본문 폭 안에서 크게 보여준다 (배경 영상과 전체 폭 확대는 쓰지 않는다)
- **색** — 검은 배경 `canvas`, 본문 `fg`, 포인트는 `crimson` 하나만 사용
- **폰트** — Pretendard (자체 호스팅)
- **절제** — 네온, 글로우, 터미널 장식, 스크롤 등장 애니메이션은 쓰지 않는다
- **반응형 필수** — 모바일 우선

## Site Structure

```
Pages:
├── / (Home)          — 소개 문구와 대표 화면, 참여한 게임, 개인 프로젝트
├── /projects         — 프로젝트 목록
├── /projects/[slug]  — 프로젝트 상세
└── /about            — 소개, 경력, 스킬, 연락처
```

## Content Management

프로젝트 데이터는 `src/content/projects/` 에 Markdown으로 관리:

```markdown
---
title: "프로젝트명"
description: "한 줄 설명"
tags: ["UE5", "C++", "Action"]
cover: "../../assets/<project>/cover.jpg"
coverAlt: "대표 이미지 설명"
date: 2026-01-01
period: "2024 – 2026"  # 선택
videos:               # 선택
  - id: "유튜브 영상 ID"
    title: "영상 제목"
---

프로젝트 상세 설명...
```

## Development Cycle

1. **Plan** — 페이지/섹션 기획 → Plans.md
2. **Work** — Astro 컴포넌트 구현 + Tailwind 스타일링
3. **Review** — 반응형, 접근성, 성능, SEO, 코드 품질 검증
4. **Deploy** — `npm run build` → GitHub Pages

## Conventions

- 컴포넌트: PascalCase (`ProjectCard.astro`)
- 페이지: kebab-case (`about.astro`)
- 스타일: Tailwind 유틸리티 우선, 커스텀 CSS 최소화
- 이미지: Astro `<Image />` 컴포넌트, WebP 포맷
- 타입: interface 선언 (`src/types.ts`)

## Visual Editor

- `edit.bat` 실행 → 개발 서버 화면에서 글자와 이미지를 바로 수정 (`editor/`, 공개 빌드에는 포함되지 않음)
- 화면의 글자를 원본과 연결하려면 문자열을 `join`이나 템플릿으로 합치지 말고 `<span>`으로 나눠 출력한다
- 데이터 파일에서 온 글자는 상위 요소에 `data-edit-file`을 지정한다
