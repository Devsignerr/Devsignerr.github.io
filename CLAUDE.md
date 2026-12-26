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

- `/edit`에서 GitHub 토큰으로 로그인하면 공개 사이트에서 글자와 이미지를 바로 수정한다 (`src/editor/`)
- 수정 내용은 GitHub API로 `main`에 커밋되고 자동 배포된다. 로컬 작업 전에는 `git pull`
- 화면의 글자를 원본과 연결하려면 문자열을 `join`이나 템플릿으로 합치지 말고 `<span>`으로 나눠 출력한다
- 글자의 원본 파일은 상위 요소의 `data-edit-file`로 지정한다
- `src/assets`의 이미지 파일 이름은 서로 겹치지 않아야 한다
