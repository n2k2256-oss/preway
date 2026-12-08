# PREWAY

초보 운전자를 위한 경로 브리핑 서비스 소개 웹사이트입니다.
HTML, CSS, JavaScript로 구성되어 있으며 별도의 설치나 빌드가 필요하지 않습니다.

## GitHub Pages에 올리기

1. ZIP 압축을 풉니다.
2. GitHub 저장소의 최상위에 `index.html`, CSS, JavaScript 파일과 `assets` 폴더, `.nojekyll` 파일을 함께 올립니다. ZIP 파일 자체를 올리면 웹사이트로 실행되지 않습니다.
3. 저장소의 Settings → Pages에서 Deploy from a branch를 선택합니다.
4. 업로드한 브랜치(예: main)와 `/(root)`를 선택하고 Save를 누릅니다.
5. 배포가 완료되면 Pages에 표시되는 웹사이트 주소를 엽니다.

`index.html`이 저장소 최상위에 있어야 합니다. 파일명과 `assets` 폴더 구조는 그대로 유지해 주세요.

## 포함된 기능

- 키비주얼 자동 전환
- Service Process 스크롤에 따른 바 및 텍스트 색상 변화
- Preparation 및 Review 화면 자동 전환
- Direction 항목 호버 색상 변화
- Preview 단계 전환 및 운전자 시점 영상
- 푸터 TOP 버튼
- Preparation 설명 텍스트 하단 정렬 및 푸터 위 여백 확대

이미지와 영상은 `assets` 폴더에 포함되어 있습니다. 글꼴은 Google Fonts와 jsDelivr에서 불러옵니다.

## 로컬 미리보기

`index.html`을 브라우저로 열면 확인할 수 있습니다. 배포 환경과 같은 HTTP 환경에서 확인하려면 이 폴더를 정적 웹 서버로 실행하세요.
