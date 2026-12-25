# 시간의 사다리 — 빅뱅에서 오늘까지 · Deep Time Ladder: From the Big Bang to Today

빅뱅부터 오늘까지를 여덟 장으로 나누고, 사건 72개의 연대에 범위가 있으면 한 점이 아니라 막대로 그린 사이트입니다. 지질 시대, 바다 동물 속의 수, 지구 평균 기온, 이산화탄소, 세계 인구를 같은 시간축에 놓았습니다. 연구에 따라 연대가 갈리는 사건은 평균 내지 않고 줄을 나누어 그렸습니다. 한국어와 영어로 읽을 수 있습니다. 판 0.1입니다.

A site that divides the time from the Big Bang to today into eight chapters and covers 72 events, drawing a date as a bar rather than a single point where it has a range. Geological time, marine animal genera, global mean temperature, carbon dioxide and world population share the same time axes. Where studies disagree on a date, each view has its own row and none are averaged. It can be read in Korean and in English. This is version 0.1.

- 사이트 · Site: https://bowonkwon.github.io/Deep-Time-Ladder/

## 면 · Pages

| 면 · Page | 내용 · Contents |
|---|---|
| 1~3장 · Chapters 1–3 | 우주, 태양계와 지구, 미생물 · the universe, the Solar System and Earth, microbial life |
| 4~5장 · Chapters 4–5 | 동물의 시대, 포유류의 시대 · the age of animals, the age of mammals |
| 6~8장 · Chapters 6–8 | 사람족과 사람, 농경, 근대 · hominins and humans, agriculture, the modern era |
| 우주 달력 · Cosmic calendar | 우주의 나이를 한 해로 옮긴 달력 · the age of the universe scaled to one year |
| 자료와 출처 · Data and sources | 출처, 이용 조건, 이 사이트가 계산한 값, 넣지 않은 자료 · sources, terms of use, values computed here, data left out |

## 데이터 · Data

| 파일 · File | 내용 · Contents |
|---|---|
| `data/events.csv` | 사건 95줄: 원 자료의 값, 그린 값과 단위, 2026년 기준 햇수, 출처 · 95 event rows: value in the source, value drawn, years before 2026, source |
| `data/marine-genera-by-stage.csv` | 절별 바다 동물 속의 수 · marine animal genera by geological stage |
| `data/temperature-map-means.csv` | 기온 지도 100장의 평균 · means of 100 temperature maps |
| `data/co2-class1.csv` | 이산화탄소 추정치 1,596개 · 1,596 carbon dioxide estimates |
| `data/world-population.csv` | 세계 인구 1950~2023년 · world population, 1950–2023 |
| `data/world-population-hyde.csv` | 세계 인구, 기원전 1만 년~1950년 · world population, 10,000 BCE–1950 |

## 확인한 방법 · How it was checked

- 이 사이트는 AI 도구의 도움을 받아 만들었습니다. 사건의 연대와 글, 계산한 값은 별도 AI 모델이 원자료와 따로 대조했고, 그 지적은 원자료를 다시 확인한 뒤 반영했습니다. · This site was built with the help of AI tools. A separate AI model checked the dates, the text and the computed values against the sources, and its findings were rechecked against the sources before they were incorporated.
- 일부 논문은 본문을 열지 못해 초록이나 다른 문헌의 인용으로 확인했습니다. · Some papers could not be opened in full and were checked through their abstracts or through quotations in other works.
- 6,500만 년 전 기온 하나는 앞뒤와 크게 다른 까닭을 알지 못해 「확인 전」으로 표시했습니다. · One temperature value, for 65 million years ago, is marked “unchecked” because the reason for its large difference from its neighbors is not known.

## 알려 주세요 · Corrections

틀린 곳은 [이슈](https://github.com/BowonKwon/Deep-Time-Ladder/issues)로 알려 주시면 고칩니다. 면과 문장을 함께 적어 주십시오.

Please report errors as [issues](https://github.com/BowonKwon/Deep-Time-Ladder/issues), naming the page and the sentence.

## 라이선스 · License

코드는 MIT, 사이트의 글과 그림은 CC BY 4.0입니다. 실은 자료는 원 자료의 이용 조건을 따릅니다. 자세한 것은 [LICENSE.md](LICENSE.md)에 적었습니다.

Code: MIT. Site text and charts: CC BY 4.0. The data follow the terms of their sources; see [LICENSE.md](LICENSE.md).

## 일러두기 · Note

이 저장소의 자료는 엮은이가 개인적으로 공부하며 엮은 것입니다. 엮은이가 속한 기관의 견해나 업무와는 관계가 없습니다.

These are personal study materials and do not represent the views or work of any institution the editor belongs to.
