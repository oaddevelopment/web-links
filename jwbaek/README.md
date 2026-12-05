# My little corner

JSON으로 관리하는 정적 링크 페이지입니다. 프레임워크나 빌드 과정 없이 정적 웹 호스팅에 배포할 수 있습니다.

## 실행

프로젝트 폴더에서 로컬 서버를 실행하고 브라우저에서 표시된 주소를 엽니다.

```sh
python -m http.server 8000
```

예: `http://localhost:8000`. JSON을 불러오기 때문에 HTML 파일을 직접 더블클릭하지 말고 HTTP 서버를 사용하세요.

페이지와 이미지를 불러오는 동안 스켈레톤이 표시됩니다. 이미지를 불러오지 못하면 기본 이미지로 대체하고, 배경 이미지 오류는 브라우저 콘솔에 표시합니다.

## 콘텐츠 수정

`data.json`을 수정합니다. JSON은 주석과 마지막 쉼표를 허용하지 않습니다. 이미지는 `assets` 폴더에 넣고 `assets/photo.jpg`처럼 경로를 적거나 HTTP(S) URL을 사용할 수 있습니다. 배포 서버에서 이미지가 정상적으로 표시되도록 파일명의 대소문자를 정확히 일치시켜 주세요. 예시 링크와 이메일을 실제 주소로 바꿔 주세요.

- `site`: 브라우저 제목(`title`), 페이지 `background`
- `profile`: 이름(`name`), 계정명(`handle`), 소개(`description`), 이미지(`image`), 이미지 설명(`imageAlt`), 프로필 카드 `background`. 프로필 이미지는 클릭하면 크게 볼 수 있습니다. 텍스트 색상은 각각 `nameColor`, `handleColor`, `descriptionColor`에 `#ffffff` 또는 `rgb(255 255 255 / 80%)` 같은 CSS 색상을 지정합니다. 비우거나 생략하면 기본 색상이 적용됩니다.
- `items`: 표시할 항목의 배열. 배열 순서대로 나타나며 항목을 추가, 삭제, 이동할 수 있습니다.
  - `text`: `eyebrow`, `title`, `body` 중 원하는 텍스트를 입력합니다. `align`으로 왼쪽(`left`), 가운데(`center`), 오른쪽(`right`) 정렬을 지정하며, 생략하거나 비우면 왼쪽 정렬됩니다. 텍스트가 모두 비어 있거나 생략된 항목은 표시되지 않습니다.
    `titleColor`, `bodyColor`는 각 텍스트 색상, `titleShadow`, `bodyShadow`는 각 텍스트 그림자(예: `0 2px 4px rgba(0, 0, 0, 0.5);`), `backgroundColor`와 `borderColor`는 항목의 배경과 1px 테두리 색상입니다. 그림자 값 끝의 세미콜론은 생략할 수 있습니다. 색상은 `#ffffff` 또는 `rgba(0, 0, 0, 0.5)` 같은 CSS 색상을 사용합니다. 값을 비우거나 생략하면 기존 스타일을 유지합니다.
  - `link`: `title`, `url`을 입력하고 선택적으로 `description`을 입력합니다. `image.enabled`를 `false`로 설정하거나 `image`를 생략하면 이미지가 표시되지 않습니다. 이미지가 켜져 있을 때 `image.useFavicon`이 `true`이거나 생략되면 HTTP(S) 링크의 사이트 루트에서 `/favicon.ico`, `/favicon.png`, `/favicon.jpg`, `/favicon.jpeg`, `/favicon.webp`, `/favicon.svg`를 순서대로 시도합니다. `false`이면 `image.src`를 사용합니다. 파비콘을 불러오지 못하거나 이메일·전화 등 웹 링크가 아닌 경우에는 `image.src`를 사용하며, 이 값도 비어 있으면 기본 이미지를 사용합니다. 정적 사이트에서는 다른 사이트의 HTML에 지정된 파비콘을 읽을 수 없으므로 다른 이름이나 경로의 파비콘은 자동으로 찾지 못할 수 있습니다. 이 경우 `image.useFavicon`을 `false`로 설정하고 `image.src`에 직접 이미지 경로를 입력하세요. 링크 사이트에 직접 접속하므로 방문자의 IP가 해당 사이트에 전달될 수 있습니다.
  - `image`: `src`, 이미지 설명 `alt`, 선택적인 `label`을 입력합니다. `action`은 크게 보기 `zoom`, 링크 열기 `link`, 동작 없음 `none` 중 하나입니다. `link`인 경우 `url`도 입력합니다.
- 링크 항목과 이미지 링크에 `newTab: true`를 설정하면 새 탭에서 열립니다. 생략하면 현재 탭에서 열립니다. 링크는 HTTP(S), `mailto:`, `tel:` 및 상대 경로를 지원합니다.

각 항목, `profile`, 배경 설정에 `"hide": true`를 지정하면 해당 항목이나 영역이 숨겨집니다. `false` 또는 생략 시 표시됩니다. 링크의 `image`에도 `hide`를 설정할 수 있습니다.

값을 비워 두거나 생략하면 가능한 내용만 표시합니다. 주소가 없는 링크는 클릭할 수 없으며 이미지 링크도 일반 이미지로 표시됩니다. 이미지 주소가 비어 있으면 기본 이미지를 사용합니다. 배경 종류가 없거나 단색·그라디언트 값이 비어 있으면 해당 배경을 적용하지 않습니다. 패턴의 빈 값은 기본값으로 채웁니다. 잘못된 형식이나 허용되지 않은 URL은 오류로 표시합니다.

프로필 소개, 링크 설명, 텍스트 항목 본문에서 줄을 바꾸려면 `\n`을 사용합니다.

## 배경 설정

`site.background`와 `profile.background`에 같은 형식을 사용합니다.

```json
{ "type": "color", "value": "#f5f3ee" }
```
```json
{ "type": "gradient", "value": "linear-gradient(135deg, #dce5d2, #f5cfc4)" }
```
```json
{ "type": "image", "value": "assets/background.jpg" }
```
```json
{ "type": "pattern", "pattern": "dots", "color": "#a7b49b", "base": "#f5f3ee", "size": 28 }
```

패턴은 `dots`, `grid`, `diagonal` 중에서 선택합니다. `color`는 무늬 색상, `base`는 바탕색, `size`는 간격(픽셀)입니다. 이미지 배경은 영역을 덮도록 중앙에 배치됩니다. 페이지 배경은 스크롤해도 화면에 고정되며, 프로필 배경은 프로필 카드와 함께 이동합니다.
