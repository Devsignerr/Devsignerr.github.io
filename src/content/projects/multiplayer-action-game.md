---
title: "KatchTag"
description: "술래잡기와 땅따먹기를 결합한 멀티플레이 액션 게임입니다. 리슨 서버에서 동작하는 이동 액션과 덱 강화, 맵 제작 툴을 구현했습니다."
cover: "../../assets/katchtag/keyart.jpg"
coverAlt: "KatchTag 로고와 네 명의 캐릭터가 모인 키 아트"
tags: ["Unreal Engine 5", "C++", "Listen Server", "Steam"]
date: 2024-12-01
period: "2024 – 2026"
videos:
  - id: "jtfkLDV6-Ms"
    title: "1분 10초 영상"
  - id: "bccGWWdCS6k"
    title: "6분 51초 영상"
---

## 게임 규칙

투사체와 스킬, 맵 기믹을 활용해 술래를 쫓으며 발판을 점령합니다. 경기가 끝날 때 더 많은 발판을 차지한 쪽이 이깁니다. 기획과 개발 전반을 직접 진행했습니다.

![발판을 점령하며 달리는 캐릭터의 플레이 화면](../../assets/katchtag/concept.jpg)

## 이동과 행동 제한

벽 점프, 벽 타기, 벽 오르기, 로프, 슬라이딩, 대시까지 여섯 가지 이동 액션을 만들었습니다.

여러 조건이 같은 동작을 막고 있을 때 하나가 풀렸다고 움직이면 안 됩니다. Action Lock은 제한할 동작과 원인을 한 쌍으로 기록하고, 해제할 때 해당 원인의 횟수만 차감합니다. 남은 제한이 없을 때만 동작을 허용합니다.

![캐릭터를 튕겨 올리는 맵 기믹 앞에 선 캐릭터](../../assets/katchtag/gimmick.jpg) ![경기장에 선 캐릭터와 점수 표시](../../assets/katchtag/match.jpg)

## 이동 동기화

벽면 방향과 로프 연결 지점을 Replication과 RPC로 공유해 다른 플레이어의 화면에서도 같은 움직임을 재현합니다. 본인이 이미 처리한 상태는 `COND_SkipOwner`로 중복 전송을 막았습니다.

## 투척 지연 보정

투척을 입력한 뒤 서버가 물리 연산을 시작할 때까지 캐릭터가 움직여, 손의 위치와 물체가 날아가는 지점이 어긋났습니다. 서버가 평균 핑을 반영해 대기 시간을 조정하고, 타이머가 끝나면 물체를 손에서 분리하도록 보정했습니다.

![농구공을 던지려는 캐릭터](../../assets/katchtag/prop.jpg)

## 스킬과 덱 강화

스킬에 필요한 애니메이션과 이펙트, 상태 효과를 데이터 테이블에서 읽습니다. 매 라운드 선택하는 덱은 발판을 밟을 때 발동하는 특수 능력과 점프 횟수 같은 스탯 강화를 서로 다른 테이블로 나눠, 한 덱에 조합할 수 있게 했습니다.

## 세션과 라운드

Steam Online Subsystem을 연동하고 세션 생성과 탐색, 시작과 종료를 서브시스템으로 분리했습니다. 서버의 GameMode가 승패를 판정하고 GameState가 라운드와 시간, 점수를 각 클라이언트에 공유합니다.

![Steam에 등록된 KatchTag Playtest 화면](../../assets/katchtag/steam.jpg)

## 맵 제작 툴

바닥으로 쓸 메시를 선택하면 크기에 맞춰 점령 발판을 격자로 배치하는 Editor Utility Widget을 만들었습니다. 왼쪽이 배치 전, 오른쪽이 배치 후입니다.

![발판을 배치하기 전의 맵](../../assets/katchtag/tiles-before.jpg) ![툴로 발판을 격자로 배치한 맵](../../assets/katchtag/tiles-after.jpg)
