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

- **첫 화면에 게임 전부** — 큰 문구와 큰 대표 사진 없이 게임 일곱 개를 바로 보여준다
- **문제 중심의 글** — 제목은 만들거나 고친 것을 그대로 쓰고, 본문은 무엇이 문제였고 어떻게 고쳤는지 짧게 적는다
- **색** — 검은 배경 `canvas`, 본문 `fg`, 보조 `muted`. 포인트 색은 쓰지 않는다 (`crimson`은 `/edit` 오류 표시 전용)
- **폰트** — Pretendard (자체 호스팅)
- **절제** — 네온, 글로우, 터미널 장식, 스크롤 등장 애니메이션은 쓰지 않는다
- **반응형 필수** — 모바일 우선

## Site Structure

```
Pages:
├── / (Home)          — 게임 목록, 고친 문제, 경력, 기술, 학력과 자격증
└── /projects/[slug]  — 게임 상세 (회사 게임, 개인 작업, 모작 공통)
```

## Content Management

프로젝트 데이터는 `src/content/projects/` 에 Markdown으로 관리:

```markdown
---
title: "프로젝트명"
summary: "홈에서 제목 아래 나오는 한 줄"
intro: "상세 페이지 제목 아래 소개"  # 선택
order: 1
kind: "work"          # work | personal | study
cover: "../../assets/<project>/cover.jpg"
coverAlt: "대표 이미지 설명"
credit: "이미지 출처"  # 선택
facts:
  - label: "기간"
    value: "2024 – 2026"
videos:               # 선택
  - id: "유튜브 영상 ID"
    title: "영상 제목"
---

## 고친 문제

설명과 이미지...
```

`h2`마다 한 구역이 된다(`src/rehype-sections.mjs`). 홈의 "고친 문제"는 `src/pages/index.astro`에서 대표 여섯 개만 고른다.

짧은 영상: `public/clips/`에 이미지와 같은 이름의 mp4(1280px, 10초 안팎, 소리 없음)를 넣으면 그 이미지에 재생 아이콘이 생긴다. 아이콘은 마우스를 올렸을 때만 보이고, 누르면 재생과 정지가 바뀐다.

## Development Cycle

1. **Plan** — 페이지/섹션 기획 → Plans.md
2. **Work** — Astro 컴포넌트 구현 + Tailwind 스타일링
3. **Review** — 반응형, 접근성, 성능, SEO, 코드 품질 검증
4. **Deploy** — `npm run build` → GitHub Pages

## Conventions

- 컴포넌트: PascalCase (`GameGrid.astro`)
- 페이지: kebab-case (`edit.astro`)
- 스타일: Tailwind 유틸리티 우선, 커스텀 CSS 최소화
- 이미지: Astro `<Image />` 컴포넌트, WebP 포맷

## Visual Editor

- `/edit`에서 GitHub 토큰으로 로그인하면 공개 사이트에서 글자와 이미지를 바로 수정한다 (`src/editor/`)
- 수정 내용은 GitHub API로 `main`에 커밋되고 자동 배포된다. 로컬 작업 전에는 `git pull`
- 화면의 글자를 원본과 연결하려면 문자열을 `join`이나 템플릿으로 합치지 말고 `<span>`으로 나눠 출력한다
- 글자의 원본 파일은 상위 요소의 `data-edit-file`로 지정한다
- `src/assets`의 이미지 파일 이름은 서로 겹치지 않아야 한다
