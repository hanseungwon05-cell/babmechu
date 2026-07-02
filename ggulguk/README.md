# GGULGUK 🌊

> A smarter way to clean the ocean.

**GGULGUK** — 자율주행 해양 쓰레기 수거 로봇의 프리미엄 제품 소개 랜딩페이지입니다.
Apple / DJI / Nothing / Tesla 스타일의 미니멀하고 고급스러운 인터랙티브 웹사이트로 제작되었습니다.

## 디자인 시스템

| 토큰 | 값 |
| --- | --- |
| Primary | `#006CFF` |
| Secondary | `#111111` |
| Background | `#FFFFFF` |
| Sub Background | `#F6F8FB` |
| Gradient | White → Light Blue |
| Typography | Pretendard (Variable) |

- White Space 중심의 프리미엄 산업 디자인
- 큰 타이포그래피 · 넓은 여백 · 최소한의 Glass 효과
- 제품 이미지가 가장 돋보이도록 구성

## 섹션 구조

1. **Hero** — Full-screen, floating 제품 + LED 점멸 + Scroll cue
2. **Problem** — 큰 숫자 통계 + Apple 스타일 교차 레이아웃
3. **Solution** — 인터랙티브 기능 핫스팟 (선택 시 제품 위치 Glow)
4. **Product Showcase** — Sticky Scroll 360° 뷰 (정면·측면·바다·육상)
5. **Core Features** — 6개 기능 카드 + Hover Lift
6. **Operation Flow** — 6단계 타임라인 (스크롤 시 단계별 활성화)
7. **Applications** — Marina · Harbor · River · Lake · Beach
8. **Specifications** — Sticky 미디어 + 사양 테이블
9. **Final Hero** — 바다 위 제품 + "Reimagining Ocean Cleaning." + Explore More

## 인터랙션

Fade Up · Fade In · Scale · Parallax · Sticky Scroll · Image Zoom · Mask Reveal ·
Text Reveal · Opacity · Floating · Hover Lift · Smooth Scroll — 모두 부드럽고 과하지 않게.

`prefers-reduced-motion`을 존중하며, 스크롤 이벤트는 `requestAnimationFrame`으로 배치 처리해 성능을 우선했습니다.

## 기술

프레임워크·빌드 도구 없이 순수 **HTML / CSS / JavaScript**로 동작합니다.

- `index.html` — 섹션 구조 (컴포넌트 단위로 구성)
- `styles.css` — 디자인 시스템 및 애니메이션
- `script.js` — IntersectionObserver 기반 스크롤 인터랙션
- `assets/` — 제품 렌더 (SVG)

## 실제 제품 렌더 교체

현재 `assets/`의 SVG는 실제 렌더로 손쉽게 교체할 수 있도록 설계된 플레이스홀더입니다.
동일한 파일명(또는 확장자만 변경)으로 실제 렌더 이미지를 넣으면 그대로 반영됩니다.

| 파일 | 용도 |
| --- | --- |
| `ggulguk-hero.svg` | Hero / Solution 메인 렌더 (가장 임팩트 있는 각도) |
| `view-front.svg` | 정면 |
| `view-side.svg` | 측면 (사양 도면) |
| `view-water.svg` | 바다 위 운용 |
| `view-land.svg` | 육상 이동 (바퀴 전개) |

> 제품 이미지는 왜곡하거나 잘라 사용하지 않습니다.

## 로컬에서 실행

`index.html` 파일을 브라우저로 열거나, 정적 서버로 서빙하면 됩니다.

```bash
npx serve ggulguk
```
