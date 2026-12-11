# Godius Equipment Index

가디우스 장비도감의 독립 웹UI입니다. 한국어·일본어·영어·중국어 번체를 지원합니다.

- 장비 330개 검색, 분류·성별·차수·무기 종류 필터, 정렬과 즐겨찾기
- 장비 상세, 염색, 강화·내구도 강화, 세트 및 신발 능력치, 같은 분류 비교
- 성별·머리·배경 변경과 장비 조합 미리보기, 착용 무게, 기기별 설정 저장
- 모바일 반응형 화면과 장비별 URL

4차 무기는 기존 도감과 동일하게 착용 미리보기를 지원하지 않습니다. 강화 광원·입자는 웹 Canvas로 표현되며 게임 렌더러와 픽셀 단위로 동일하지 않습니다.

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
