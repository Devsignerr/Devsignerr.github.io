import type { Career } from '../types';
import archeage from '../assets/career/archeage-chronicles.jpg';
import chrono from '../assets/career/chrono-odyssey.jpg';

export const careers: Career[] = [
  {
    period: '2026.03 – 현재',
    dateFrom: '2026-03',
    game: '아키에이지 크로니클',
    company: '엑스엘게임즈',
    role: '프로그램팀 전투파트, UE5 MMO 액션 RPG',
    summary: '스킬과 타격 판정, 네트워크 동기화, 전투 연출과 UI를 개발합니다. Steam 데모와 얼리 액세스 출시에 참여했습니다.',
    image: archeage,
    imageAlt: '아키에이지 크로니클에서 거대한 보스와 싸우는 파티',
    imageCredit: '© XLGAMES',
    details: [
      '스킬 사용부터 타격 판정까지 전투 로직 개발 및 유지보수',
      '스킬과 투사체의 네트워크 지연 보정, 다른 플레이어의 동작과 상태 효과 동기화',
      '타격과 카메라 연출, 보스 페이즈에 따른 환경 이펙트, 전투 UI 개발',
      'Niagara 이펙트 수명 관리와 컬링 개선, 타격 판정 처리와 메모리 사용 최적화',
      '아트팀용 에디터 툴과 QA용 전투 테스트 툴 개발, 데이터 검증 자동화',
      'Steam 데모 및 얼리 액세스 출시 참여, 핫픽스 준비와 크래시 대응',
    ],
  },
  {
    period: '2021.12 – 2024.03',
    dateFrom: '2021-12',
    game: '크로노 오디세이',
    company: '엔픽셀',
    role: '클라이언트팀 전투파트, UE5 MMORPG',
    summary: '채널링 스킬과 조준·락온, 몬스터 부위별 피격 판정을 만들고 스킬 편집 툴을 확장했습니다.',
    image: chrono,
    imageAlt: '크로노 오디세이에서 창을 들고 용과 마주한 전사',
    imageCredit: '© Chrono Studio, Kakao Games',
    details: [
      '채널링 스킬과 조준·락온 시스템 개발, Enhanced Input 도입에 맞춘 스킬 입력 구조 개편',
      '몬스터 부위별 피격 판정, 재질별 타격 연출, 전투 정보 UI 개발',
      '캐릭터 체형에 맞춘 Foot IK, 엎드린 자세에서의 전투 동작과 충돌 처리',
      '스킬 편집 및 전투 시뮬레이션 툴 확장, 부위 판정 데이터 생성 자동화',
    ],
  },
];
