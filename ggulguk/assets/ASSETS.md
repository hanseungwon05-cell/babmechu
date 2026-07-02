# 실제 렌더 이미지 넣는 법 (중요)

채팅에 붙인 이미지는 코드가 파일로 읽을 수 없습니다. **파일이 저장소에 있어야** 사이트에
실제 렌더가 나옵니다. 사이트는 이미 아래 파일명을 바라보도록 배선되어 있고, 파일이 없으면
자동으로 SVG 플레이스홀더가 보입니다. **파일을 올리는 순간 실제 렌더로 자동 교체됩니다.**

## 가장 쉬운 방법 — GitHub 웹에서 드래그 업로드 (git 몰라도 됨)

1. 브라우저에서 저장소 열기 → 브랜치를 **`claude/ggulguk-landing-page-djc7tx`** 로 변경
2. 폴더로 이동: `ggulguk/assets/hero/` (또는 아래 표의 폴더)
3. 우측 상단 **Add file → Upload files**
4. 이미지를 드래그해서 올리고, **파일명을 아래 표와 똑같이** 맞춤
5. 하단 **Commit changes** (브랜치는 위 브랜치 그대로) → 끝
6. 저에게 "올렸어" 라고 알려주시면 `git pull` 후 확인/보정하겠습니다

> 파일명은 **정확히** 일치해야 합니다. 확장자는 `.jpg` 권장(‑ png면 이름의 .jpg를 .png로).

## 보내주신 렌더 → 파일명 매핑

| 보내주신 이미지 | 저장 위치 / 파일명 | 들어갈 섹션 |
|---|---|---|
| 스튜디오 흰 배경, 2대 정면 3/4 (페이스 `0 ｜ 1`) | `hero/hero-main.jpg` | 01 Hero (플로팅) |
| 〃 (동일 파일 재사용 가능) | `sections/solution.jpg` | 03 Solution |
| 〃 | `sequence/front.jpg` | 04 Showcase · 정면 |
| 바다 위 · 부산 스카이라인 · 쓰레기 수거 | `sections/problem-city.jpg` | 02 Problem |
| 〃 (동일 파일 재사용) | `sequence/water.jpg` | 04 Showcase · 바다 |
| 항공 함대 top뷰 (여러 대 수거) | `sections/problem-fleet.jpg` | 02 Problem |
| 스튜디오 · 바퀴 전개 정면 3/4 | `sequence/land.jpg` | 04 Showcase · 육상 |
| 〃 (동일 파일 재사용) | `features/wheel.jpg` | 05 Wheel Mobility |
| 다크 3/4 물살 샷 (콜라주 좌하단) | `sections/final.jpg` | 09 Final Hero |
| 측면 프로파일 (있으면) | `sequence/side.jpg` | 04 Showcase · 측면 / 08 Specs |

### 05 Core Features — 개별 렌더 (콜라주에서 따로 export 추천)
| 파일명 | 렌더 |
|---|---|
| `features/camera.jpg` | Integrated Vision Module / LED 페이스 |
| `features/thruster.jpg` | Open Thruster Guard 컷어웨이 |
| `features/anti-backflow.jpg` | One-Way Flap 컷어웨이 |
| `features/led.jpg` | 다크 배경 LED 발광 정면 |
| `features/net-cartridge.jpg` | 내부 저장부(수거물) 컷어웨이 |

### 선택 · 영상
| 파일명 | 용도 |
|---|---|
| `video/hero.mp4` (+ `video/hero-poster.jpg`) | Hero 배경 영상 (있으면 자동 재생) |

## 팁
- **콜라주(작업화면 스크린샷)** 는 그대로 올리지 말고, 그 안의 컷어웨이·다크 LED 정면 등
  개별 렌더를 따로 내보내 위 이름으로 올려주세요. (화질/비율 보존)
- 한 이미지를 여러 슬롯에 쓰려면 **같은 파일을 여러 이름으로** 올리면 됩니다.
- 스튜디오(흰 배경) 샷은 Hero/Solution/Showcase에서 배경이 자연스럽게 사라지도록 처리됩니다.
