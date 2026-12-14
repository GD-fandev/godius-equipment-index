# Godius Equipment Index

가디우스 장비도감의 독립 웹UI입니다. 한국어·일본어·영어·중국어 번체를 지원합니다.

- 장비 330개 검색, 분류·성별·차수·무기 종류 필터, 정렬과 공통 염색 선택
- 장비 상세, 염색, 강화·내구도 강화, 세트 및 신발 능력치, 같은 분류 비교
- 성별·머리·배경 변경과 장비 조합 미리보기, 착용 무게, 기기별 설정 저장
- 모바일 반응형 화면과 장비별 URL

화면과 조작 기준은 GodiNavi의 `catalog_workbench.py`와 `armor_catalog_ui.py`입니다. 왼쪽 라디오 필터와 목록, 중앙 상세 및 하단 2열 비교, 오른쪽 착용 미리보기와 하단 성별·착용 버튼을 따릅니다. 강화는 −/+ 버튼, 비교는 비교 영역의 차수·종류·아이템 드롭다운 또는 Ctrl+클릭, 착용은 목록·염색의 더블클릭 또는 오른쪽 착용 버튼을 사용합니다. 방어구와 신발 비교는 선택 장비의 성별을 따릅니다. 착용 미리보기 우측 하단의 이미지 저장 버튼은 현재 배경과 캐릭터를 PNG로 저장합니다. 헤어는 별도 캐릭터 창에서 선택합니다. 작은 화면에서만 세 패널을 위아래로 배치합니다.

4차 무기도 착용할 수 있습니다. 좌우 화살표는 배경을 고정하고 캐릭터 방향을 바꾸며 저장 이미지에도 적용됩니다. 착용 목록 옆에 강화와 세트를 포함한 장비 합계를 표시합니다. 강화 광원·입자는 가디내비의 `catalog_glow.py` 계산을 이식했습니다. 갑옷 반짝이는 원본 스프라이트 기준 범위를, 무기는 몸통을 제외한 무기 축과 앞쪽 장비의 가림을 사용합니다.

렌더링 회귀 테스트는 원본 가디내비가 생성한 기준 결과와 RGBA 값을 비교합니다. 남녀 캐릭터·무기 8종의 7~9강 합성 48개, 무기 축 16개, 상세 광원 12개, 반짝이 합성 8개를 포함합니다. 기준 파일 갱신은 `python scripts/reference-effects.py /absolute/path/to/godimap`으로 수행하며 Python·Pillow·numpy가 필요합니다. 웹 실행과 CI 테스트에는 Python이 필요하지 않습니다.

## 실행

Node.js 22 이상. 외부 패키지 설치가 필요하지 않습니다.

```sh
npm test
npm run build
npm start
```

`http://127.0.0.1:4173`에서 확인합니다. `web/`이 UI 소스, `data/`가 공개 런타임 데이터입니다. `dist/`는 생성된 정적 배포본이며 Git에서 제외됩니다.

## 데이터 갱신

Python과 Pillow가 필요합니다.

```sh
python scripts/import-data.py /absolute/path/to/godimap
```

원본 작업 트리에서 허용된 런타임 필드와 참조 이미지만 추출합니다. 분석 주소, 실행 파일 해시, 로컬 경로 및 원본 조사 문서는 배포하지 않습니다. 원본 작업 트리 전체를 복사하지 마세요.

## 배포

[GitHub Pages](https://gd-fandev.github.io/godius-equipment-index/)에 배포합니다. `main`에 푸시하면 `.github/workflows/pages.yml`이 테스트와 빌드를 실행하고 `dist`를 공개합니다. 저장소 Settings → Pages의 Source는 GitHub Actions입니다. 별도 호스팅 서비스나 배포 비밀키는 필요하지 않습니다.

## 라이선스

고유 소스 코드는 [MIT](LICENSE.txt)입니다. 게임 이미지와 게임 관련 자료는 MIT 적용 대상이 아니며 권리는 원저작권자에게 있습니다. [리소스 안내](data/ASSET_NOTICE.txt)를 확인하세요. 비공식 팬 프로젝트이며 공식적인 승인이나 제휴를 뜻하지 않습니다.

GodiNavi에 포함된 Noto 글꼴을 WOFF2로 변환해 사용합니다. 글꼴은 MIT가 아닌 [SIL OFL 1.1](web/assets/fonts/Noto-OFL-1.1.txt)을 따릅니다. [저작권 고지](web/assets/fonts/Noto-NOTICE.txt)를 함께 배포합니다.
