# 제품 렌더 자산 드롭 가이드

아래 파일명 그대로 각 폴더에 넣고 커밋하면, 웹사이트 각 섹션에 자동 연결됩니다.
이미지는 **왜곡/크롭 없이 원본 비율** 그대로 사용합니다. (JPG/PNG/WebP 모두 가능)

## 체크리스트

### hero/
- [ ] `hero-main.jpg` — 바다 위 3/4, 파란 물살 라인 (가장 임팩트 있는 샷) → **01 Hero**

### sections/
- [ ] `problem-fleet.jpg` — 항공 함대샷 (여러 대 수거) → **02 Problem**
- [ ] `problem-city.jpg` — 도심 연안샷 (광안대교 배경) → **02 Problem**
- [ ] `solution.jpg` — 스튜디오 흰 배경 정면 3/4 → **03 Solution**
- [ ] `final.jpg` — 바다 위 히어로급 샷 → **09 Final Hero**

### sequence/  (04 Product Showcase · 스크롤 회전 시퀀스)
- [ ] `front.jpg` — 정면
- [ ] `side.jpg` — 측면 (물살)
- [ ] `water.jpg` — 항공 top 뷰
- [ ] `land.jpg` — 바퀴 전개
> 회전 애니메이션을 더 부드럽게 원하면 `seq-001.jpg` … `seq-030.jpg` 형태의
> 연속 회전 프레임(24~36장)을 주세요. 있으면 캔버스 스크러빙으로 처리합니다.

### features/  (05 Core Features)
- [ ] `camera.jpg` — Integrated Vision Module / LED 얼굴부
- [ ] `thruster.jpg` — Open Thruster Guard 컷어웨이 (Self Cleaning/Anti-entanglement)
- [ ] `anti-backflow.jpg` — One-Way Flap 컷어웨이
- [ ] `led.jpg` — 어두운 배경 LED 발광 정면
- [ ] `net-cartridge.jpg` — 내부 저장부(수거물) 컷어웨이
- [ ] `wheel.jpg` — 바퀴 전개

### video/  (선택 · MP4 배경 영상)
- [ ] `hero.mp4` + `hero-poster.jpg` — Hero 배경 (muted·loop·autoplay)
- [ ] `flow.mp4` (선택) — Operation Flow 등 섹션 배경

## 참고
- 콜라주(작업화면 스크린샷) 대신 개별 렌더를 따로 내보내 주세요.
- 파일이 없어도 현재 SVG 플레이스홀더로 정상 동작하며, 파일을 넣는 즉시 교체됩니다.
