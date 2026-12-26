---
title: "전투 액션 게임"
summary: "보스 셋과 싸우는 싱글플레이 액션. 조합식 스킬과 몬스터 AI, 락온, 암살, 데이터 추출 툴을 만들었습니다."
intro: "일반 몬스터와 보스 셋을 차례로 상대하는 전투 포트폴리오입니다. 행동, 스킬, 상태 이상, 락온을 컴포넌트로 나누고 데이터 테이블로 조합하는 구조를 만드는 데 집중했습니다."
order: 4
kind: "personal"
cover: "../../assets/combat/slash.jpg"
coverAlt: "붉은 검기를 휘두르는 보스와 맞서는 기사"
facts:
  - label: "엔진"
    value: "Unreal Engine 5, C++"
  - label: "AI"
    value: "Behavior Tree, EQS, AI Perception"
  - label: "만든 것"
    value: "행동, 스킬, 몬스터 AI, 상태 이상, 락온, 암살, 에디터 툴"
videos:
  - id: "GHh-IlVhQBs"
    title: "5분 29초 영상"
---

## 작은 동작을 이어 붙이는 스킬

스킬 하나를 통째로 짜지 않고 Exec이라는 단위로 쪼갰습니다. Exec 하나에 애니메이션, 이펙트, 카메라, 충돌 모양과 범위, 때릴 대상, 이동 방식이 들어 있습니다. 투사체나 바닥 표시를 만들거나 상태 이상을 거는 것도 Exec에 적습니다.

스킬은 데이터 테이블에 적힌 Exec을 순서대로 실행합니다. 그래서 조합만 바꿔도 새 스킬이 나옵니다. 영상은 순간 이동으로 파고들어 충격파를 터뜨리는 스킬입니다.

![순간 이동으로 파고든 뒤 충격파를 터뜨리는 연속 스킬](../../assets/combat/skill-chain.jpg)

![검기 공격 스킬](../../assets/combat/skill-slash.jpg) ![투사체 발사 스킬](../../assets/combat/skill-projectile.jpg)

![휠윈드 스킬](../../assets/combat/skill-whirlwind.jpg) ![충격파 방출 스킬](../../assets/combat/skill-shockwave.jpg) ![순간 이동 스킬](../../assets/combat/skill-blink.jpg)

## 구르는 중에는 공격할 수 없게

구르기, 막기, 조준, 공격, 점프는 Action Component가 관리합니다. 입력이 들어오면 지금 할 수 있는 동작인지, 스태미나가 남았는지 보고 실행합니다.

어떤 동작이 무엇을 막고 있는지 원인과 함께 기록합니다. 컴포넌트는 캐릭터 클래스를 직접 부르지 않고 인터페이스로만 정보를 가져옵니다.

## 거리에 맞는 공격을 고르는 몬스터

공격 애니메이션마다 루트 모션으로 얼마나 이동하는지 테이블에 적어 둡니다. 몬스터는 플레이어와의 거리에 가장 가까운 공격들을 추리고 그중 하나를 씁니다.

플레이어는 보거나, 듣거나, 맞아서 알아챕니다. 싸우다가는 EQS로 고른 자리로 옆걸음질하고, 놓치면 소리가 난 곳을 확인한 뒤 정해진 길로 돌아가 정찰합니다. 이 판단은 Behavior Tree에 있습니다.

![거리를 재고 달려들어 공격하는 보스](../../assets/combat/attack-distance.jpg)

![스플라인을 따라 정찰하는 몬스터](../../assets/combat/ai-patrol.jpg) ![EQS로 플레이어 주변 이동 위치를 고르는 몬스터](../../assets/combat/ai-eqs.jpg)

![공격, 접근, 정찰 시퀀스로 나뉜 Behavior Tree](../../assets/combat/behavior-tree.jpg)

## 거대 보스의 공격 범위

덩치가 크면 거리만으로는 부족합니다. 발밑과 등 뒤가 같은 거리일 수 있어서, 초근접과 근접, 장거리로 나눈 뒤 앞뒤 좌우를 한 번 더 나눴습니다.

바짝 붙으면 내려찍고, 조금 떨어지면 밀쳐내거나 넓게 때리고, 그보다 멀면 원거리 공격을 씁니다. 초록색 선 안이 초근접 범위입니다.

![보스 주위에 공격 범위를 초록색 선으로 표시한 디버그 화면](../../assets/combat/range.jpg)

## 기절, 빙결, 밀쳐내기

스킬이 상태 이상을 걸면 CC Component가 받아서 정해진 시간 동안 행동을 막습니다. AI Controller에도 알려 블랙보드를 갱신하므로, Behavior Tree도 지금 어떤 상태인지 압니다. 어떤 상태인지는 Niagara와 머티리얼로 보여 줍니다.

![광역 스킬에 맞아 굳어 버린 몬스터](../../assets/combat/stun-area.jpg)

![기절한 몬스터](../../assets/combat/cc-stun.jpg) ![빙결된 몬스터](../../assets/combat/cc-frozen.jpg) ![밀려나는 몬스터](../../assets/combat/cc-pushback.jpg)

## 락온과 암살

락온은 시야각과 거리로 대상을 고릅니다. 걸리면 시점이 대상에 고정되고, 이동 방향과 애니메이션도 락온용으로 바뀝니다.

암살은 주변 적 중에서 아직 나를 못 봤고 내가 등 뒤에 있는 적을 찾아 머리 위에 아이콘을 띄웁니다. 키를 누르면 두 캐릭터가 짝이 맞는 애니메이션을 같이 재생합니다.

![두 번째 보스를 락온한 채 싸우는 기사](../../assets/combat/lockon.jpg)

## 부위와 이동 거리를 뽑는 툴

손으로 적으면 틀리기 쉬운 값 두 가지를 Editor Utility Widget으로 뽑습니다. 하나는 Physics Asset의 바디 이름을 읽어 머리, 몸, 팔, 다리로 나누고, 다른 하나는 애니메이션의 루트 모션 이동 거리를 잽니다.

결과는 데이터 테이블에 바로 들어갑니다. 부위별 피격과 거리에 맞는 공격 고르기가 이 값을 씁니다.

![부위별 판정으로 거대 보스의 몸을 맞히는 화면](../../assets/combat/bodypart.jpg)
