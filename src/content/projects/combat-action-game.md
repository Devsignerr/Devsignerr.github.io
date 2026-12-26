---
title: "전투 액션 게임"
description: "세 종류의 보스와 싸우는 싱글플레이 전투 프로젝트입니다. 스킬과 몬스터 AI를 구현하고, 공격 거리를 애니메이션에서 추출하는 툴을 만들었습니다."
cover: "../../assets/combat/slash.jpg"
coverAlt: "붉은 검기를 휘두르는 보스와 맞서는 기사"
tags: ["Unreal Engine 5", "C++", "Behavior Tree", "Niagara"]
date: 2024-06-01
videos:
  - id: "GHh-IlVhQBs"
    title: "5분 29초 영상"
---

## 스킬

한 번의 입력으로 여러 동작을 이어서 실행할 수 있도록 스킬을 Exec이라는 실행 단위로 나눴습니다. Exec마다 애니메이션과 이펙트, 대상 선택, 이동 방식을 지정하고 데이터에 등록한 순서대로 실행합니다.

![검기 공격 스킬](../../assets/combat/skill-slash.jpg) ![투사체 발사 스킬](../../assets/combat/skill-projectile.jpg)

![휠윈드 스킬](../../assets/combat/skill-whirlwind.jpg) ![충격파 방출 스킬](../../assets/combat/skill-shockwave.jpg) ![순간 이동 스킬](../../assets/combat/skill-blink.jpg)

## 몬스터 AI

시각과 청각, 데미지로 대상을 인지하고 Behavior Tree로 상황을 판단합니다. 일반 몬스터는 대상까지의 거리와 각 공격 애니메이션의 루트 모션 이동 거리를 비교해 알맞은 공격을 고릅니다.

![스플라인을 따라 정찰하는 몬스터](../../assets/combat/ai-patrol.jpg) ![EQS로 플레이어 주변 이동 위치를 고르는 몬스터](../../assets/combat/ai-eqs.jpg)

![공격, 접근, 정찰 시퀀스로 나뉜 Behavior Tree](../../assets/combat/behavior-tree.jpg)

## 거대 보스

초근접, 근접, 장거리로 큰 범위를 나누고 그 안에서 전후좌우를 구분해 공격 패턴을 결정합니다.

![보스 주위에 공격 범위를 초록색 선으로 표시한 디버그 화면](../../assets/combat/range.jpg)

## 상태 이상

기절과 빙결, 밀쳐내기에 따라 캐릭터의 행동을 제한하고, Niagara와 머티리얼로 각 상태를 구분해 표시했습니다.

![기절한 몬스터](../../assets/combat/cc-stun.jpg) ![빙결된 몬스터](../../assets/combat/cc-frozen.jpg) ![밀려나는 몬스터](../../assets/combat/cc-pushback.jpg)

## 락온과 암살

시야각과 거리로 대상을 골라 시점을 고정하고, 이동 방향과 애니메이션을 락온 상태에 맞게 바꿉니다. 플레이어를 감지하지 못한 적의 뒤로 접근하면 암살할 수 있습니다.

![방패를 든 적을 락온한 화면](../../assets/combat/lockon.jpg)

## 데이터 추출 툴

Physics Asset에서 부위 정보를 추출해 머리와 몸, 팔, 다리로 매핑하는 툴과, 애니메이션의 루트 모션 이동 거리를 추출하는 툴을 만들었습니다. 두 툴 모두 결과를 데이터 테이블에 바로 기록합니다.

![부위별 판정으로 거대 보스의 몸을 맞히는 화면](../../assets/combat/bodypart.jpg)
