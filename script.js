/* ============================================================
   밥메추 추천 로직 (순수 JavaScript)
   - 외부 API/서버 없이, 사용자가 고른 조건과 메뉴 데이터를
     비교해 "점수"를 매기고 가장 잘 맞는 메뉴를 추천한다.
   - 선호 "음식 종류"는 점수가 아니라 "필터"로 동작한다.
     (일식을 고르면 일식만, 디저트를 고르면 디저트만 나온다)
   - 후보 중 점수가 높을수록 잘 뽑히되, 같은 메뉴만 반복되지
     않도록 "가중치 랜덤"으로 골라 다양성을 확보한다.
   ============================================================ */

/* ------------------------------------------------------------
   1) 메뉴 데이터
   각 메뉴 속성:
   - name      : 메뉴 이름
   - type      : 음식 종류 (한식/중식/일식/양식/분식/패스트푸드/디저트)
   - price     : 1인당 대략 가격(원) — 예산 필터·표시에 사용
   - priceText : 화면에 보여줄 예상 가격대 문구
   - weather   : 잘 어울리는 날씨 (더움/추움/비/눈)
   - situation : 잘 어울리는 식사 상황 (혼밥/친구/모임/데이트/가족)
   - features  : 맛/특징 (매운/따뜻한/시원한/국물/든든한/가벼운)
   - mood      : 잘 어울리는 기분 (행복함/우울함/피곤함/스트레스받음)
   - exclude   : 이 메뉴가 포함하는 "제외 가능" 태그
                 (해산물/고기/면/밥/매운/국물) — 사용자가 제외하면 걸러짐
   - keywords  : 직접 입력 제외 매칭용 추가 키워드(재료 등)
   ------------------------------------------------------------ */
const MENUS = [
  /* ===== 한식 ===== */
  { name: "김치찌개", type: "한식", price: 8000, priceText: "7,000~9,000원",
    weather: ["추움","비","눈"], situation: ["혼밥","친구","가족"],
    features: ["매운","따뜻한","국물","든든한"], mood: ["우울함","스트레스받음","피곤함"],
    exclude: ["고기","밥","매운","국물"], keywords: ["돼지고기","김치"] },
  { name: "된장찌개", type: "한식", price: 8000, priceText: "7,000~9,000원",
    weather: ["추움","비"], situation: ["혼밥","가족","친구"],
    features: ["따뜻한","국물","든든한"], mood: ["피곤함","우울함"],
    exclude: ["밥","국물"], keywords: ["두부","된장"] },
  { name: "순두부찌개", type: "한식", price: 8000, priceText: "7,000~9,000원",
    weather: ["추움","비","눈"], situation: ["혼밥","가족"],
    features: ["매운","따뜻한","국물"], mood: ["우울함","스트레스받음"],
    exclude: ["밥","매운","국물","해산물"], keywords: ["두부","계란","바지락"] },
  { name: "부대찌개", type: "한식", price: 10000, priceText: "9,000~12,000원",
    weather: ["추움","비"], situation: ["친구","모임","가족"],
    features: ["매운","따뜻한","국물","든든한"], mood: ["스트레스받음","행복함"],
    exclude: ["고기","밥","매운","국물"], keywords: ["햄","소세지","라면사리"] },
  { name: "제육볶음", type: "한식", price: 9000, priceText: "8,000~10,000원",
    weather: ["추움"], situation: ["혼밥","친구","가족"],
    features: ["매운","든든한"], mood: ["스트레스받음","행복함"],
    exclude: ["고기","밥","매운"], keywords: ["돼지고기"] },
  { name: "비빔밥", type: "한식", price: 8000, priceText: "7,000~9,000원",
    weather: ["더움"], situation: ["혼밥","가족"],
    features: ["가벼운","든든한"], mood: ["피곤함","아무거나"],
    exclude: ["밥"], keywords: ["나물","계란","고추장"] },
  { name: "국밥", type: "한식", price: 8500, priceText: "8,000~10,000원",
    weather: ["추움","비","눈"], situation: ["혼밥","가족"],
    features: ["따뜻한","국물","든든한"], mood: ["피곤함","우울함"],
    exclude: ["고기","밥","국물"], keywords: ["돼지","소고기","순대"] },
  { name: "삼겹살", type: "한식", price: 15000, priceText: "13,000~18,000원",
    weather: ["추움"], situation: ["친구","모임","가족","데이트"],
    features: ["든든한"], mood: ["행복함","스트레스받음"],
    exclude: ["고기"], keywords: ["돼지고기"] },
  { name: "닭갈비", type: "한식", price: 12000, priceText: "11,000~14,000원",
    weather: ["추움"], situation: ["친구","모임","데이트"],
    features: ["매운","따뜻한","든든한"], mood: ["행복함","스트레스받음"],
    exclude: ["고기","매운"], keywords: ["닭고기"] },
  { name: "냉면", type: "한식", price: 10000, priceText: "9,000~11,000원",
    weather: ["더움"], situation: ["혼밥","친구","가족"],
    features: ["시원한","면","가벼운"], mood: ["행복함"],
    exclude: ["면"], keywords: ["메밀","육수"] },
  { name: "칼국수", type: "한식", price: 8000, priceText: "7,000~9,000원",
    weather: ["추움","비","눈"], situation: ["혼밥","가족","친구"],
    features: ["따뜻한","국물","면"], mood: ["우울함","피곤함"],
    exclude: ["면","국물"], keywords: ["밀가루","바지락"] },
  { name: "불고기", type: "한식", price: 12000, priceText: "11,000~14,000원",
    weather: ["추움"], situation: ["가족","친구","모임"],
    features: ["따뜻한","든든한"], mood: ["행복함"],
    exclude: ["고기"], keywords: ["소고기","양파"] },
  { name: "갈비탕", type: "한식", price: 11000, priceText: "10,000~13,000원",
    weather: ["추움","비"], situation: ["가족","혼밥"],
    features: ["따뜻한","국물","든든한"], mood: ["피곤함","우울함"],
    exclude: ["고기","국물"], keywords: ["소고기","갈비"] },
  { name: "설렁탕", type: "한식", price: 10000, priceText: "9,000~12,000원",
    weather: ["추움","눈"], situation: ["혼밥","가족"],
    features: ["따뜻한","국물","든든한"], mood: ["피곤함"],
    exclude: ["고기","국물","밥"], keywords: ["소고기","사골"] },
  { name: "김치볶음밥", type: "한식", price: 7000, priceText: "6,000~8,000원",
    weather: ["비"], situation: ["혼밥"],
    features: ["매운","따뜻한","든든한"], mood: ["피곤함","스트레스받음"],
    exclude: ["밥","매운","고기"], keywords: ["김치","햄","계란"] },
  { name: "보쌈", type: "한식", price: 14000, priceText: "13,000~17,000원",
    weather: ["추움"], situation: ["친구","모임","가족"],
    features: ["든든한"], mood: ["행복함"],
    exclude: ["고기"], keywords: ["돼지고기","김치"] },
  { name: "비빔국수", type: "한식", price: 7000, priceText: "6,000~8,000원",
    weather: ["더움"], situation: ["혼밥","친구"],
    features: ["매운","시원한","면"], mood: ["행복함","스트레스받음"],
    exclude: ["면","매운"], keywords: ["소면","고추장"] },
  { name: "콩국수", type: "한식", price: 8000, priceText: "8,000~10,000원",
    weather: ["더움"], situation: ["혼밥","가족"],
    features: ["시원한","면","가벼운"], mood: ["피곤함"],
    exclude: ["면"], keywords: ["콩","소면"] },
  { name: "감자탕", type: "한식", price: 11000, priceText: "10,000~14,000원",
    weather: ["추움","비","눈"], situation: ["친구","모임","가족"],
    features: ["매운","따뜻한","국물","든든한"], mood: ["스트레스받음"],
    exclude: ["고기","매운","국물"], keywords: ["돼지등뼈","감자"] },

  /* ===== 중식 ===== */
  { name: "짜장면", type: "중식", price: 7000, priceText: "6,000~8,000원",
    weather: ["비"], situation: ["혼밥","친구","가족"],
    features: ["면","든든한"], mood: ["행복함"],
    exclude: ["면"], keywords: ["춘장","양파"] },
  { name: "짬뽕", type: "중식", price: 9000, priceText: "8,000~10,000원",
    weather: ["추움","비","눈"], situation: ["혼밥","친구"],
    features: ["매운","따뜻한","국물","면"], mood: ["스트레스받음","우울함"],
    exclude: ["면","매운","국물","해산물"], keywords: ["오징어","홍합","해물"] },
  { name: "마라탕", type: "중식", price: 12000, priceText: "10,000~14,000원",
    weather: ["추움","비"], situation: ["혼밥","친구"],
    features: ["매운","따뜻한","국물","든든한"], mood: ["스트레스받음","행복함"],
    exclude: ["매운","국물"], keywords: ["마라","두부","채소"] },
  { name: "탕수육", type: "중식", price: 13000, priceText: "12,000~16,000원",
    weather: ["비"], situation: ["친구","모임","가족","데이트"],
    features: ["든든한"], mood: ["행복함"],
    exclude: ["고기"], keywords: ["돼지고기","소스"] },
  { name: "중화볶음밥", type: "중식", price: 7500, priceText: "6,500~8,500원",
    weather: ["비"], situation: ["혼밥","친구"],
    features: ["든든한"], mood: ["피곤함"],
    exclude: ["밥"], keywords: ["계란","짜장"] },
  { name: "깐풍기", type: "중식", price: 14000, priceText: "13,000~17,000원",
    weather: ["비"], situation: ["친구","모임"],
    features: ["매운","든든한"], mood: ["행복함","스트레스받음"],
    exclude: ["고기","매운"], keywords: ["닭고기","튀김"] },
  { name: "양꼬치", type: "중식", price: 13000, priceText: "12,000~16,000원",
    weather: ["추움"], situation: ["친구","모임"],
    features: ["든든한"], mood: ["행복함"],
    exclude: ["고기"], keywords: ["양고기","향신료"] },
  { name: "군만두", type: "중식", price: 6000, priceText: "5,000~7,000원",
    weather: ["추움","비"], situation: ["혼밥","친구"],
    features: ["따뜻한","든든한"], mood: ["피곤함"],
    exclude: ["고기"], keywords: ["돼지고기","부추"] },
  { name: "마라샹궈", type: "중식", price: 14000, priceText: "13,000~17,000원",
    weather: ["추움"], situation: ["친구","모임"],
    features: ["매운","따뜻한","든든한"], mood: ["스트레스받음"],
    exclude: ["고기","매운"], keywords: ["마라","고기","채소"] },

  /* ===== 일식 ===== */
  { name: "초밥", type: "일식", price: 15000, priceText: "13,000~18,000원",
    weather: ["더움"], situation: ["데이트","친구","가족"],
    features: ["시원한","가벼운"], mood: ["행복함"],
    exclude: ["해산물","밥"], keywords: ["회","생선","연어","참치"] },
  { name: "돈코츠 라멘", type: "일식", price: 10000, priceText: "9,000~12,000원",
    weather: ["추움","비","눈"], situation: ["혼밥","데이트","친구"],
    features: ["따뜻한","국물","면","든든한"], mood: ["우울함","피곤함"],
    exclude: ["면","국물","고기"], keywords: ["돼지","차슈","사골","육수"] },
  { name: "미소 라멘", type: "일식", price: 10000, priceText: "9,000~12,000원",
    weather: ["추움","비","눈"], situation: ["혼밥","데이트","친구"],
    features: ["따뜻한","국물","면"], mood: ["우울함","피곤함"],
    exclude: ["면","국물","고기"], keywords: ["된장","미소","차슈"] },
  { name: "돈가스", type: "일식", price: 9000, priceText: "8,000~11,000원",
    weather: ["추움"], situation: ["혼밥","친구","가족","데이트"],
    features: ["든든한"], mood: ["행복함","피곤함"],
    exclude: ["고기"], keywords: ["돼지고기","튀김"] },
  { name: "우동", type: "일식", price: 6000, priceText: "5,000~7,000원",
    weather: ["추움","비","눈"], situation: ["혼밥","친구"],
    features: ["따뜻한","국물","면","가벼운"], mood: ["피곤함","우울함"],
    exclude: ["면","국물"], keywords: ["가쓰오","어묵"] },
  { name: "규동", type: "일식", price: 9000, priceText: "8,000~10,000원",
    weather: ["추움"], situation: ["혼밥"],
    features: ["따뜻한","든든한"], mood: ["피곤함"],
    exclude: ["고기","밥"], keywords: ["소고기","양파","덮밥"] },
  { name: "텐동", type: "일식", price: 11000, priceText: "10,000~13,000원",
    weather: ["비"], situation: ["혼밥","데이트"],
    features: ["든든한"], mood: ["행복함"],
    exclude: ["밥","해산물"], keywords: ["새우","튀김","덮밥"] },
  { name: "오므라이스", type: "일식", price: 9000, priceText: "8,000~10,000원",
    weather: ["비"], situation: ["혼밥","데이트","가족"],
    features: ["따뜻한","든든한"], mood: ["행복함","피곤함"],
    exclude: ["밥"], keywords: ["계란","케첩"] },
  { name: "카레", type: "일식", price: 8500, priceText: "8,000~10,000원",
    weather: ["비","추움"], situation: ["혼밥","가족"],
    features: ["따뜻한","든든한"], mood: ["피곤함"],
    exclude: ["밥"], keywords: ["감자","당근"] },
  { name: "소바", type: "일식", price: 9000, priceText: "8,000~10,000원",
    weather: ["더움"], situation: ["혼밥","데이트"],
    features: ["시원한","면","가벼운"], mood: ["행복함"],
    exclude: ["면"], keywords: ["메밀","간장"] },
  { name: "연어덮밥", type: "일식", price: 13000, priceText: "12,000~15,000원",
    weather: ["더움"], situation: ["혼밥","데이트"],
    features: ["시원한","가벼운"], mood: ["행복함"],
    exclude: ["해산물","밥"], keywords: ["연어","회","덮밥"] },
  { name: "가츠동", type: "일식", price: 10000, priceText: "9,000~12,000원",
    weather: ["추움"], situation: ["혼밥"],
    features: ["따뜻한","든든한"], mood: ["피곤함"],
    exclude: ["고기","밥"], keywords: ["돼지고기","계란","덮밥"] },
  { name: "샤부샤부", type: "일식", price: 18000, priceText: "16,000~22,000원",
    weather: ["추움","눈","비"], situation: ["모임","데이트","가족"],
    features: ["따뜻한","국물","든든한"], mood: ["행복함"],
    exclude: ["고기","국물"], keywords: ["소고기","채소","육수"] },
  { name: "쌀국수", type: "일식", price: 9000, priceText: "8,000~11,000원",
    weather: ["추움","비","더움"], situation: ["혼밥","친구","데이트"],
    features: ["따뜻한","국물","면","가벼운"], mood: ["피곤함","우울함"],
    exclude: ["면","국물","고기"], keywords: ["소고기","숙주","고수"] },

  /* ===== 양식 ===== */
  /* -- 파스타 종류 -- */
  { name: "크림 파스타", type: "양식", price: 13000, priceText: "12,000~16,000원",
    weather: ["추움","비"], situation: ["데이트","친구","가족"],
    features: ["따뜻한","든든한","면"], mood: ["행복함","피곤함"],
    exclude: ["면","고기"], keywords: ["베이컨","크림","까르보나라"] },
  { name: "토마토 파스타", type: "양식", price: 13000, priceText: "12,000~16,000원",
    weather: ["더움","비"], situation: ["데이트","친구","가족"],
    features: ["든든한","면"], mood: ["행복함"],
    exclude: ["면"], keywords: ["토마토","바질","아라비아타"] },
  { name: "로제 파스타", type: "양식", price: 13500, priceText: "12,000~16,000원",
    weather: ["비"], situation: ["데이트","친구"],
    features: ["따뜻한","든든한","면"], mood: ["행복함"],
    exclude: ["면"], keywords: ["토마토","크림"] },
  { name: "알리오 올리오", type: "양식", price: 12000, priceText: "11,000~14,000원",
    weather: ["비"], situation: ["데이트","혼밥","친구"],
    features: ["가벼운","면"], mood: ["행복함"],
    exclude: ["면"], keywords: ["마늘","올리브유","페페론치노"] },
  { name: "봉골레 파스타", type: "양식", price: 14000, priceText: "13,000~17,000원",
    weather: ["더움","비"], situation: ["데이트","친구"],
    features: ["가벼운","면"], mood: ["행복함"],
    exclude: ["면","해산물"], keywords: ["조개","바지락","화이트와인"] },
  /* -- 피자 종류 -- */
  { name: "페퍼로니 피자", type: "양식", price: 13000, priceText: "조각 5,000원~ / 한 판 20,000원~",
    weather: ["비"], situation: ["친구","모임","데이트","가족"],
    features: ["든든한"], mood: ["행복함","스트레스받음"],
    exclude: ["고기"], keywords: ["페퍼로니","치즈","햄"] },
  { name: "치즈 피자", type: "양식", price: 12000, priceText: "조각 5,000원~ / 한 판 18,000원~",
    weather: ["비"], situation: ["친구","모임","데이트","가족"],
    features: ["든든한"], mood: ["행복함"],
    exclude: [], keywords: ["치즈","토마토","바질","마르게리타"] },
  { name: "불고기 피자", type: "양식", price: 14000, priceText: "조각 5,500원~ / 한 판 22,000원~",
    weather: ["비"], situation: ["친구","모임","가족"],
    features: ["든든한"], mood: ["행복함","스트레스받음"],
    exclude: ["고기"], keywords: ["불고기","소고기","치즈"] },
  { name: "하와이안 피자", type: "양식", price: 14000, priceText: "조각 5,500원~ / 한 판 22,000원~",
    weather: ["더움","비"], situation: ["친구","모임","가족"],
    features: ["든든한"], mood: ["행복함"],
    exclude: ["고기"], keywords: ["파인애플","햄","치즈"] },
  { name: "고르곤졸라 피자", type: "양식", price: 14000, priceText: "조각 5,500원~ / 한 판 22,000원~",
    weather: ["비"], situation: ["데이트","친구","모임"],
    features: ["든든한"], mood: ["행복함"],
    exclude: [], keywords: ["치즈","꿀"] },
  { name: "함박스테이크", type: "양식", price: 12000, priceText: "11,000~15,000원",
    weather: ["추움"], situation: ["데이트","가족","혼밥"],
    features: ["따뜻한","든든한"], mood: ["행복함","피곤함"],
    exclude: ["고기"], keywords: ["소고기","돼지고기","소스"] },
  { name: "샐러드", type: "양식", price: 9000, priceText: "8,000~11,000원",
    weather: ["더움"], situation: ["혼밥","데이트"],
    features: ["시원한","가벼운"], mood: ["행복함"],
    exclude: [], keywords: ["채소","닭가슴살","드레싱"] },
  { name: "스테이크", type: "양식", price: 22000, priceText: "20,000~30,000원",
    weather: ["추움"], situation: ["데이트","가족","모임"],
    features: ["든든한"], mood: ["행복함"],
    exclude: ["고기"], keywords: ["소고기","스테이크"] },
  { name: "리조또", type: "양식", price: 13000, priceText: "12,000~15,000원",
    weather: ["추움","비"], situation: ["데이트","혼밥"],
    features: ["따뜻한","든든한"], mood: ["행복함","피곤함"],
    exclude: ["밥"], keywords: ["치즈","크림"] },
  { name: "감바스", type: "양식", price: 14000, priceText: "13,000~17,000원",
    weather: ["추움"], situation: ["친구","데이트","모임"],
    features: ["따뜻한"], mood: ["행복함"],
    exclude: ["해산물"], keywords: ["새우","올리브유","마늘"] },
  { name: "그라탕", type: "양식", price: 12000, priceText: "11,000~14,000원",
    weather: ["추움","눈"], situation: ["데이트","가족"],
    features: ["따뜻한","든든한"], mood: ["행복함"],
    exclude: [], keywords: ["치즈","크림"] },

  /* ===== 분식 ===== */
  /* -- 떡볶이 종류 -- */
  { name: "떡볶이", type: "분식", price: 4000, priceText: "3,500~5,000원",
    weather: ["추움","비"], situation: ["혼밥","친구"],
    features: ["매운","따뜻한"], mood: ["스트레스받음","우울함","행복함"],
    exclude: ["매운"], keywords: ["떡","고추장"] },
  { name: "로제 떡볶이", type: "분식", price: 5500, priceText: "5,000~7,000원",
    weather: ["추움","비"], situation: ["혼밥","친구","데이트"],
    features: ["따뜻한","든든한"], mood: ["행복함","스트레스받음"],
    exclude: [], keywords: ["떡","크림","치즈"] },
  { name: "국물 떡볶이", type: "분식", price: 4500, priceText: "4,000~6,000원",
    weather: ["추움","비","눈"], situation: ["혼밥","친구"],
    features: ["매운","따뜻한","국물"], mood: ["스트레스받음","우울함"],
    exclude: ["매운","국물"], keywords: ["떡","고추장","어묵"] },
  /* -- 김밥 종류 -- */
  { name: "김밥", type: "분식", price: 3500, priceText: "3,000~4,500원",
    weather: ["더움"], situation: ["혼밥","친구"],
    features: ["가벼운"], mood: ["피곤함"],
    exclude: ["밥"], keywords: ["김","단무지","햄"] },
  { name: "참치김밥", type: "분식", price: 4000, priceText: "3,500~5,000원",
    weather: ["더움"], situation: ["혼밥","친구"],
    features: ["가벼운","든든한"], mood: ["피곤함"],
    exclude: ["밥","해산물"], keywords: ["참치","마요","김"] },
  { name: "치즈김밥", type: "분식", price: 4000, priceText: "3,500~5,000원",
    weather: ["더움"], situation: ["혼밥","친구"],
    features: ["가벼운","든든한"], mood: ["행복함","피곤함"],
    exclude: ["밥"], keywords: ["치즈","김","햄"] },
  { name: "라면", type: "분식", price: 4000, priceText: "3,500~5,000원",
    weather: ["추움","비","눈"], situation: ["혼밥"],
    features: ["매운","따뜻한","국물","면"], mood: ["우울함","피곤함","스트레스받음"],
    exclude: ["면","매운","국물"], keywords: ["계란","파"] },
  { name: "순대", type: "분식", price: 5000, priceText: "4,000~6,000원",
    weather: ["추움","비"], situation: ["혼밥","친구"],
    features: ["따뜻한","든든한"], mood: ["피곤함"],
    exclude: ["고기"], keywords: ["순대","내장"] },
  { name: "튀김", type: "분식", price: 4500, priceText: "3,500~5,500원",
    weather: ["비"], situation: ["혼밥","친구"],
    features: ["든든한"], mood: ["스트레스받음"],
    exclude: [], keywords: ["야채튀김","오징어튀김"] },
  { name: "쫄면", type: "분식", price: 5000, priceText: "4,500~6,000원",
    weather: ["더움"], situation: ["혼밥","친구"],
    features: ["매운","시원한","면"], mood: ["스트레스받음","행복함"],
    exclude: ["면","매운"], keywords: ["쫄면","채소"] },
  { name: "라볶이", type: "분식", price: 5500, priceText: "5,000~6,500원",
    weather: ["추움","비"], situation: ["혼밥","친구"],
    features: ["매운","따뜻한","국물","면"], mood: ["스트레스받음","우울함"],
    exclude: ["면","매운","국물"], keywords: ["떡","라면"] },

  /* ===== 패스트푸드 ===== */
  /* -- 버거 종류 -- */
  { name: "치즈버거", type: "패스트푸드", price: 8000, priceText: "6,000~9,000원",
    weather: ["더움"], situation: ["혼밥","친구"],
    features: ["든든한"], mood: ["행복함","피곤함"],
    exclude: ["고기"], keywords: ["패티","소고기","치즈","감자튀김"] },
  { name: "불고기버거", type: "패스트푸드", price: 8000, priceText: "6,000~9,000원",
    weather: ["더움"], situation: ["혼밥","친구"],
    features: ["든든한"], mood: ["행복함","피곤함"],
    exclude: ["고기"], keywords: ["불고기","소고기","패티"] },
  { name: "새우버거", type: "패스트푸드", price: 8000, priceText: "6,000~9,000원",
    weather: ["더움"], situation: ["혼밥","친구"],
    features: ["든든한"], mood: ["행복함"],
    exclude: ["해산물"], keywords: ["새우","패티","감자튀김"] },
  /* -- 치킨 종류 -- */
  { name: "후라이드 치킨", type: "패스트푸드", price: 18000, priceText: "16,000~22,000원",
    weather: ["비"], situation: ["친구","모임","가족"],
    features: ["든든한"], mood: ["행복함","스트레스받음"],
    exclude: ["고기"], keywords: ["닭고기","튀김"] },
  { name: "양념 치킨", type: "패스트푸드", price: 19000, priceText: "17,000~23,000원",
    weather: ["비"], situation: ["친구","모임","가족"],
    features: ["매운","든든한"], mood: ["행복함","스트레스받음"],
    exclude: ["고기","매운"], keywords: ["닭고기","고추장","튀김"] },
  { name: "간장 치킨", type: "패스트푸드", price: 19000, priceText: "17,000~23,000원",
    weather: ["비"], situation: ["친구","모임","가족"],
    features: ["든든한"], mood: ["행복함"],
    exclude: ["고기"], keywords: ["닭고기","간장","마늘"] },
  { name: "핫도그", type: "패스트푸드", price: 5000, priceText: "3,500~6,000원",
    weather: ["더움"], situation: ["혼밥","친구"],
    features: ["든든한"], mood: ["행복함"],
    exclude: ["고기"], keywords: ["소세지","빵"] },
  { name: "타코", type: "패스트푸드", price: 9000, priceText: "8,000~11,000원",
    weather: ["더움"], situation: ["친구","데이트"],
    features: ["가벼운"], mood: ["행복함"],
    exclude: ["고기"], keywords: ["토르티야","소고기"] },

  /* ===== 디저트 ===== */
  { name: "팥빙수", type: "디저트", price: 8000, priceText: "6,000~10,000원",
    weather: ["더움"], situation: ["친구","데이트","가족"],
    features: ["시원한","가벼운"], mood: ["행복함","스트레스받음"],
    exclude: [], keywords: ["팥","얼음","우유"] },
  { name: "와플", type: "디저트", price: 6000, priceText: "5,000~8,000원",
    weather: ["비"], situation: ["데이트","친구"],
    features: ["가벼운"], mood: ["행복함"],
    exclude: [], keywords: ["밀가루","생크림"] },
  { name: "케이크", type: "디저트", price: 7000, priceText: "6,000~9,000원",
    weather: ["비"], situation: ["데이트","친구"],
    features: ["가벼운"], mood: ["행복함","우울함"],
    exclude: [], keywords: ["밀가루","생크림","초콜릿"] },
  { name: "크로플", type: "디저트", price: 5500, priceText: "4,500~7,000원",
    weather: ["비"], situation: ["혼밥","데이트","친구"],
    features: ["가벼운"], mood: ["행복함"],
    exclude: [], keywords: ["크루아상","버터"] },
  { name: "아이스크림", type: "디저트", price: 4000, priceText: "3,000~5,500원",
    weather: ["더움"], situation: ["혼밥","친구","데이트"],
    features: ["시원한","가벼운"], mood: ["행복함","스트레스받음"],
    exclude: [], keywords: ["우유","바닐라"] },
  { name: "마카롱", type: "디저트", price: 4000, priceText: "개당 2,500~3,500원",
    weather: ["더움"], situation: ["친구","데이트"],
    features: ["가벼운"], mood: ["행복함"],
    exclude: [], keywords: ["아몬드","크림"] },
  { name: "도넛", type: "디저트", price: 3500, priceText: "개당 2,000~4,000원",
    weather: ["비"], situation: ["혼밥","친구"],
    features: ["가벼운"], mood: ["행복함","피곤함"],
    exclude: [], keywords: ["밀가루","설탕"] },
  { name: "호떡", type: "디저트", price: 3000, priceText: "1,500~3,000원",
    weather: ["추움","눈","비"], situation: ["혼밥","친구"],
    features: ["따뜻한","가벼운"], mood: ["행복함","우울함"],
    exclude: [], keywords: ["밀가루","설탕","견과"] },
  { name: "붕어빵", type: "디저트", price: 3000, priceText: "3개 2,000원~",
    weather: ["추움","눈"], situation: ["혼밥","친구"],
    features: ["따뜻한","가벼운"], mood: ["행복함","우울함"],
    exclude: [], keywords: ["밀가루","팥"] },
  { name: "츄러스", type: "디저트", price: 4000, priceText: "3,000~5,000원",
    weather: ["비"], situation: ["혼밥","친구","데이트"],
    features: ["가벼운"], mood: ["행복함"],
    exclude: [], keywords: ["밀가루","설탕","시나몬"] }
];

/* ------------------------------------------------------------
   2) 현재 선택 상태
   ------------------------------------------------------------ */
const state = {
  mood: null,        // 기분 (단일)
  weather: null,     // 날씨 (단일)
  budget: null,      // 예산 (단일: "5000" | "10000" | "15000" | "any")
  situation: null,   // 상황 (단일)
  types: [],         // 선호 종류 (다중) — "필터"로 동작
  features: [],      // 원하는 특징 (다중)
  excludes: [],      // 제외 태그 (다중)
  excludeText: ""    // 직접 입력한 제외어
};

// 마지막 추천에 사용한 "후보 목록"(점수 포함)을 기억 →
// '다른 메뉴 추천받기'에서 같은 조건으로 다시 고른다.
let lastPool = [];
// 직전에 뽑힌 메뉴 이름 → 바로 다음에 같은 게 또 나오지 않게 피한다.
let lastPickName = null;

/* ------------------------------------------------------------
   3) 칩(선택 버튼) 클릭 처리
   ------------------------------------------------------------ */
document.querySelectorAll(".options").forEach((groupEl) => {
  const group = groupEl.dataset.group; // 상태 키
  const type = groupEl.dataset.type;   // single | multi

  // 항목 제목 옆 "선택 개수 배지" 동적 추가
  const titleEl = groupEl.closest(".field").querySelector(".field-title");
  const badge = document.createElement("span");
  badge.className = "count-badge";
  badge.dataset.for = group;
  titleEl.appendChild(badge);

  groupEl.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const value = chip.dataset.value;

      if (type === "single") {
        // 단일 선택: 같은 칩 재클릭 시 해제, 아니면 교체
        const already = chip.classList.contains("is-selected");
        groupEl.querySelectorAll(".chip").forEach((c) => c.classList.remove("is-selected"));
        state[group] = already ? null : value;
        if (!already) chip.classList.add("is-selected");
      } else {
        // 다중 선택: 토글
        chip.classList.toggle("is-selected");
        if (chip.classList.contains("is-selected")) state[group].push(value);
        else state[group] = state[group].filter((v) => v !== value);
      }

      updateSelectionUI();
    });
  });
});

// 직접 입력 제외어
const excludeInput = document.getElementById("excludeInput");
excludeInput.addEventListener("input", (e) => {
  state.excludeText = e.target.value;
  updateSelectionUI();
});

/* ------------------------------------------------------------
   선택 상태를 화면에 반영 (배지 + 하단 카운터)
   ------------------------------------------------------------ */
function updateSelectionUI() {
  const counts = {
    mood: state.mood ? 1 : 0,
    weather: state.weather ? 1 : 0,
    budget: state.budget ? 1 : 0,
    situation: state.situation ? 1 : 0,
    types: state.types.length,
    features: state.features.length,
    excludes: state.excludes.length + (state.excludeText.trim() ? 1 : 0)
  };

  document.querySelectorAll(".count-badge").forEach((badge) => {
    const n = counts[badge.dataset.for] || 0;
    if (n > 0) { badge.textContent = n; badge.classList.add("show"); }
    else badge.classList.remove("show");
  });

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const countEl = document.getElementById("bottomCount");
  if (total > 0) {
    countEl.textContent = `조건 ${total}개 선택됨 · 추천 준비 완료!`;
    countEl.classList.add("has-selection");
  } else {
    countEl.textContent = "아직 고른 조건이 없어요 (그래도 추천 가능!)";
    countEl.classList.remove("has-selection");
  }
}

/* ------------------------------------------------------------
   4) 제외 필터
   ------------------------------------------------------------ */
function isExcluded(menu) {
  // (1) 체크박스형 제외 태그
  for (const tag of state.excludes) {
    if (menu.exclude.includes(tag)) return true;
  }
  // (2) 직접 입력한 단어 (쉼표/공백 구분) — 이름/키워드/태그/종류에 걸리면 제외
  const words = state.excludeText.split(/[,\s]+/).map((w) => w.trim()).filter(Boolean);
  for (const w of words) {
    const haystack = [menu.name, ...menu.keywords, ...menu.exclude, menu.type].join(" ");
    if (haystack.includes(w)) return true;
  }
  return false;
}

/* ------------------------------------------------------------
   5) 예산 필터
   ------------------------------------------------------------ */
function withinBudget(menu) {
  if (!state.budget || state.budget === "any") return true;
  return menu.price <= Number(state.budget);
}

/* ------------------------------------------------------------
   6) 점수 계산 (종류는 필터로 처리하므로 점수에 넣지 않는다)
   ------------------------------------------------------------ */
function scoreMenu(menu) {
  let score = 0;
  // 원하는 특징: 일치마다 +3 (가장 영향 큼)
  for (const f of state.features) if (menu.features.includes(f)) score += 3;
  // 날씨: +3 (상관없음은 가산 없음)
  if (state.weather && state.weather !== "상관없음" && menu.weather.includes(state.weather)) score += 3;
  // 상황: +2
  if (state.situation && menu.situation.includes(state.situation)) score += 2;
  // 기분: +2 (아무거나는 가산 없음)
  if (state.mood && state.mood !== "아무거나" && menu.mood.includes(state.mood)) score += 2;
  return score;
}

/* ------------------------------------------------------------
   7) 후보 목록 만들기
   - 선호 "종류"는 하드 필터 (고른 종류만 남긴다)
   - 제외/예산도 하드 필터
   - 비면 단계적으로 완화
   - 반환: [{menu, score}, ...]
   ------------------------------------------------------------ */
function buildPool() {
  // (1) 종류 필터: 선택했다면 그 종류만
  let base = MENUS.slice();
  if (state.types.length) base = base.filter((m) => state.types.includes(m.type));

  // (2) 제외 + 예산 필터
  let filtered = base.filter((m) => !isExcluded(m) && withinBudget(m));

  // (3) 비었으면 단계적 완화 (제외는 끝까지 존중)
  if (!filtered.length) filtered = base.filter((m) => !isExcluded(m));               // 예산 완화
  if (!filtered.length) filtered = MENUS.filter((m) => !isExcluded(m) && withinBudget(m)); // 종류 완화
  if (!filtered.length) filtered = MENUS.filter((m) => !isExcluded(m));               // 종류+예산 완화

  // (4) 점수 매겨 반환
  return filtered.map((m) => ({ menu: m, score: scoreMenu(m) }));
}

/* ------------------------------------------------------------
   8) 가중치 랜덤 선택
   - 점수가 높을수록 잘 뽑히되, 낮은 것도 가끔 나와 다양성 확보
   - 가중치 = 점수² + 1  (점수가 클수록 강하게 우대, 0점도 최소 1)
   ------------------------------------------------------------ */
function weightedPick(list, excludeNames) {
  let pool = list.filter((s) => !excludeNames.includes(s.menu.name));
  if (!pool.length) pool = list; // 피할 게 없으면 전체에서
  const weights = pool.map((s) => s.score * s.score + 1);
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i].menu;
  }
  return pool[pool.length - 1].menu;
}

/* ------------------------------------------------------------
   9) 추천 이유 / 특징 요약
   ------------------------------------------------------------ */
function buildReason(menu) {
  const reasons = [];
  if (state.weather && state.weather !== "상관없음" && menu.weather.includes(state.weather)) {
    const map = { 더움: "더운 날", 추움: "추운 날", 비: "비 오는 날", 눈: "눈 오는 날" };
    reasons.push(`${map[state.weather]}에 잘 어울려요`);
  }
  if (state.mood && state.mood !== "아무거나" && menu.mood.includes(state.mood)) {
    reasons.push(`${state.mood} 기분일 때 딱이에요`);
  }
  for (const f of state.features) {
    if (menu.features.includes(f)) { reasons.push(`${f} 음식을 원했잖아요`); break; }
  }
  if (state.situation && menu.situation.includes(state.situation)) {
    reasons.push(`${state.situation} 상황에 좋아요`);
  }
  if (state.types.includes(menu.type)) reasons.push(`좋아하는 ${menu.type}이에요`);

  if (reasons.length === 0) return "지금 같은 날, 부담 없이 즐기기 좋은 대중적인 메뉴예요.";
  return reasons.slice(0, 2).join(", ") + "!";
}

function buildHighlight(menu) {
  const tags = menu.features.slice(0, 3).join(" / ");
  if (state.situation && menu.situation.includes(state.situation)) return `${state.situation} · ${tags}`;
  return tags;
}

/* ------------------------------------------------------------
   10) 결과 렌더링
   - 메인 1개(가중치 랜덤, 직전 메뉴 회피) + 대체 2개
   ------------------------------------------------------------ */
function render(candidates) {
  const resultEl = document.getElementById("result");

  if (!candidates || candidates.length === 0) {
    resultEl.innerHTML = `
      <div class="notice">
        조건에 맞는 메뉴를 찾지 못했어요. 제외 조건을 조금 줄여보는 건 어때요?
      </div>`;
    smoothScrollTo(resultEl);
    return;
  }

  // 메인 추천: 직전에 나온 메뉴는 피해서 뽑기
  const main = weightedPick(candidates, lastPickName ? [lastPickName] : []);
  lastPickName = main.name;

  // 대체 메뉴 최대 2개: 반드시 "같은 후보 목록(candidates)" 안에서만 고른다.
  // → 한식을 골랐으면 대체 메뉴도 무조건 한식. 다른 카테고리를 섞지 않는다.
  //   후보가 부족하면 보여줄 수 있는 만큼만(1개 또는 0개) 보여준다.
  const alts = [];
  const taken = [main.name];
  while (alts.length < 2) {
    const remaining = candidates.filter((s) => !taken.includes(s.menu.name));
    if (!remaining.length) break; // 더 보여줄 후보가 없으면 중단
    const cand = weightedPick(remaining, []);
    alts.push(cand);
    taken.push(cand.name);
  }

  const altCards = alts.map((a) => `
    <div class="alt-card">
      <div class="alt-name">${a.name}</div>
      <div class="alt-info">${a.type} · ${a.priceText}</div>
    </div>`).join("");

  // 대체 메뉴가 하나도 없으면 섹션 자체를 숨긴다
  const altsSection = alts.length ? `
      <div class="alts">
        <div class="alts-title">이건 어때요? (대체 메뉴)</div>
        <div class="alts-list">${altCards}</div>
      </div>` : "";

  resultEl.innerHTML = `
    <div class="result-card">
      <span class="result-badge">오늘의 추천 메뉴</span>
      <div class="result-name">${main.name}</div>
      <div class="result-type">${main.type}</div>

      <p class="result-reason">${buildReason(main)}</p>

      <div class="result-meta">
        <div class="meta-item">
          <div class="meta-label">예상 가격대</div>
          <div class="meta-value">${main.priceText}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">추천 상황 · 특징</div>
          <div class="meta-value">${buildHighlight(main)}</div>
        </div>
      </div>

      ${altsSection}

      <div class="result-actions">
        <button type="button" id="rerollBtn" class="btn btn-primary">다른 메뉴 추천받기</button>
        <button type="button" id="restartBtn" class="btn btn-ghost">처음부터 다시 선택하기</button>
      </div>
    </div>`;

  smoothScrollTo(resultEl);

  // '다른 메뉴 추천받기': 누를 때마다 "지금 선택된 조건"으로 후보를 다시 계산한다.
  // → 결과를 본 뒤 위로 올라가 조건(예: 양식→한식)을 바꾸고 눌러도 바로 반영된다.
  //   직전에 보여준 메뉴(lastPickName)는 피해서 다른 메뉴가 나오게 한다.
  document.getElementById("rerollBtn").addEventListener("click", () => {
    lastPool = buildPool();
    render(lastPool);
  });
  document.getElementById("restartBtn").addEventListener("click", resetAll);
}

/* 결과 영역으로 부드럽게 스크롤 (전역 smooth 대신 여기서만 처리) */
function smoothScrollTo(el) {
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ------------------------------------------------------------
   11) 추천 실행 (폼 제출)
   ------------------------------------------------------------ */
document.getElementById("prefForm").addEventListener("submit", (e) => {
  e.preventDefault();
  lastPool = buildPool();   // 조건 기반 후보 목록 생성·저장
  lastPickName = null;      // 새 추천이므로 직전 회피 초기화
  render(lastPool);
});

/* ------------------------------------------------------------
   12) 전체 초기화
   ------------------------------------------------------------ */
function resetAll() {
  state.mood = null; state.weather = null; state.budget = null; state.situation = null;
  state.types = []; state.features = []; state.excludes = []; state.excludeText = "";
  lastPool = []; lastPickName = null;

  document.querySelectorAll(".chip.is-selected").forEach((c) => c.classList.remove("is-selected"));
  excludeInput.value = "";
  document.getElementById("result").innerHTML = "";
  updateSelectionUI();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("resetBtn").addEventListener("click", resetAll);

// 페이지 로드 시 초기 안내 문구 세팅
updateSelectionUI();
