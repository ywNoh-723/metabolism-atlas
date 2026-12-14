# 대사 경로 아틀라스

생화학2 (Ch.17 Overview, Ch.18 Glycolysis, Ch.19 TCA cycle, Ch.20 ETC·OxPhos, Ch.21 Photosynthesis, Ch.22 Gluconeogenesis·Glycogen·PPP, Ch.23 Lipid catabolism, Ch.24 Lipid biosynthesis, Ch.25 Amino acid metabolism, Ch.26 Nucleotide metabolism)
대사 경로를 효소·기질·산물·조절자 단위로 학습하는 웹/모바일 앱(PWA).

- 경로 도식: 반응 사슬, 효소 카드(반응식·cofactor·기전·조절자·상태별 반응·약물/질환)
- 조절 시뮬레이터: 식후 / 공복 / 운동 / Metformin / Type 1 diabetes
- 연결 지도: 챕터를 잇는 분자·보조인자, 대비표
- 퀴즈: 자동 생성 문제 + 개념 문제, 오답 노트

휴대폰: Android Chrome 메뉴 → "앱 설치", iPhone Safari 공유 → "홈 화면에 추가". 설치 후 오프라인 사용 가능.

## 수정 후 다시 만들기

```
python -X utf8 build.py
```

앱 파일을 바꿨다면 `sw.js`의 `VERSION`을 올려야 설치된 기기에 새 버전이 반영됩니다.
