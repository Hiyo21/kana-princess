# 가나 공주

도쿄에 사는 어린이(3–5살)를 위한 히라가나·가타카나 짝맞추기입니다. 카드를 뒤집으며 같은 소리를 찾고, 맞출 때마다 공주 옷을 모읍니다. 휴대폰과 태블릿을 세로로도 가로로도 쓸 수 있고, 홈 화면 설치와 오프라인을 기준으로 만들었습니다.

그림은 이 게임을 위해 직접 그린 SVG입니다. 서버는 없고, 진행 상황은 브라우저 `localStorage`에만 저장됩니다.

## 실행

```bash
npm install
npm run dev
```

브라우저에서 http://127.0.0.1:43123/kana-princess/ 을 엽니다. 주소의 `/kana-princess/`는 GitHub Pages 프로젝트 사이트와 같습니다.

```bash
npm run build
npm run preview
```

빌드 결과는 `dist/`이고, 미리보기는 http://127.0.0.1:43124 입니다.

```bash
npm test
```

Playwright로 휴대폰·태블릿의 세로와 가로 화면에서 레이아웃, 짝 맞추기, 옷장, 프로필, 보호자 잠금, 오프라인을 확인합니다.

## 화면 방향

세로와 가로 모두 한 화면에 들어갑니다. 휴대폰을 가로로 돌리면 공주가 카드 옆으로 옮겨 가고, 카드 칸 수는 화면 비율에 맞춰 커지게 다시 잡습니다. 게임을 하다가 돌려도 뒤집던 카드는 그대로입니다. 태블릿에서는 글자와 단추, 공주가 더 크게 보이되, 카드가 지나치게 커지지는 않습니다.

## 놀이

1. 하영 또는 한나를 고릅니다. 이름은 보호자 설정에서 바꿀 수 있습니다.
2. 공주 네 명 중 한 명을 고릅니다. 머리색과 기본 드레스 색이 다릅니다.
3. 히라가나 / 가타카나 / 섞기, 4·6·8쌍, 카드 뒷면, 오십음 줄을 고르고 시작합니다.
4. 시작할 때 카드가 약 2초 앞면을 보인 뒤 뒤집힙니다. 힌트도 약 2초입니다.
5. 같은 소리 두 장을 맞추면 일본어로 읽고, 한글 발음이 크게 나옵니다. 틀린 짝은 잠깐 뒤 다시 뒤집히고, 감점이나 시간은 없습니다.
6. 맞출 때마다 드레스, 왕관, 신발, 목걸이, 지팡이 중 하나를 받습니다. 같은 칸이 연속으로 나오지 않게 돌아가며 줍니다. 옷장에서 눌러 입히거나 벗길 수 있습니다.
7. 모두 찾으면 색종이와 함께 지금 옷차림의 공주가 나옵니다.

고른 줄의 글자 수가 쌍보다 적으면, 가능한 만큼(8, 6, 4쌍)으로 줄여 시작합니다. 4쌍도 안 되면 줄을 더 고르라는 안내가 나옵니다.

기본 줄은 あ행과 か행입니다. 와행에는 を와 ん이 들어 있습니다.

## 보호자

톱니 아이콘을 2초 동안 누르고, 덧셈을 맞추면 보호자 화면이 열립니다.

- 아이 이름, 진행(공주·옷·차림) 지우기
- 목소리(TTS) 또는 녹음
- 소리 시험: あいうえお
- 두 아이에게 같이 적용되는 기본 글자 줄
- 설치, 일본어 음성 데이터, 앱 고정 안내

놀이 중 기기의 뒤로 가기는 바로 앱을 나가지 않고, 그만둘지 먼저 묻습니다.

## 일본어 목소리

안드로이드 크롬은 일본어 음성 데이터가 있어야 글자를 읽습니다.

설정 → 접근성 → 텍스트 읽어주기 → Google → 음성 데이터 설치 → 일본어

설치한 뒤 크롬을 완전히 종료했다가 다시 엽니다. 게임은 `speechSynthesis.speak`를 카드를 누르는 그 순간 호출합니다. `getVoices()`가 비어 있으면 `voiceschanged`를 기다렸다가, 목록에 일본어 목소리가 있으면 그 목소리를 고릅니다.

## 녹음 넣기

녹음 파일 없이도 동작합니다. 부모 목소리로 바꾸려면:

1. 파일 이름은 아래 로마자 id입니다. 예: `public/audio/a.mp3` 또는 `public/audio/shi.m4a`
2. `public/audio/index.json`의 `files`에 그 파일 이름을 적습니다.

```json
{ "files": ["a.mp3", "shi.m4a"] }
```

3. 보호자 설정에서 **녹음으로 읽기**를 고릅니다.

목록에 없는 글자는 목소리(TTS)로 읽습니다. 정적 호스트가 없는 주소를 `index.html`로 되돌리는 경우가 있어서, 파일이 있는지만 추측하지 않고 이 목록을 봅니다.

id: a i u e o, ka ki ku ke ko, sa shi su se so, ta chi tsu te to, na ni nu ne no, ha hi fu he ho, ma mi mu me mo, ya yu yo, ra ri ru re ro, wa wo n

## 배포

정적 파일만 있으면 됩니다. `npm run build` 후 `dist/`를 올립니다.

### Vercel

저장소를 연결하고 프레임워크는 Vite, 출력은 `dist`로 두면 됩니다. 저장소의 `vercel.json`이 화면 주소를 `index.html`로 보냅니다. 있는 파일(글꼴, 녹음, 아이콘)은 그대로 제공됩니다.

### GitHub Pages

공개 저장소 이름은 `kana-princess`여야 합니다. Vite `base`, 매니페스트 `start_url`/`scope`, 글꼴 주소가 `/kana-princess/`로 맞춰져 있습니다.

`main`에 푸시하면 `.github/workflows/pages.yml`이 빌드하고 GitHub Pages로 배포합니다. 저장소 설정에서 Pages 원본을 **GitHub Actions**로 켜 둡니다. 공개 주소는 `https://<사용자>.github.io/kana-princess/` 입니다.

```bash
gh repo create kana-princess --public --source=. --remote=github --push
gh api --method POST repos/<사용자>/kana-princess/pages -f build_type=workflow
```

빌드는 `404.html`과 `.nojekyll`도 넣습니다. 처음 한 번 온라인으로 열면 서비스 워커가 앱을 저장하고, 이후에는 오프라인으로도 열립니다. 매니페스트는 `display: standalone`, `orientation: portrait`입니다.

## 글꼴

UI 한글은 [Jua](https://fonts.google.com/specimen/Jua)입니다. 카드의 가나에는 [M PLUS Rounded 1c](https://fonts.google.com/specimen/M+PLUS+Rounded+1c)를 씁니다. 둘 다 SIL Open Font License 1.1입니다.

- `public/fonts/OFL-Jua.txt` — Copyright 2018 The BM JUA Project Authors
- `public/fonts/OFL-MPLUSRounded1c.txt` — Copyright 2016 The Rounded M+ Project Authors
- `public/fonts/SUBSET.txt` — 가나 파일은 M PLUS Rounded 1c를 히라가나·가타카나만 남긴 부분집합입니다. 라이선스는 그대로입니다.

`@font-face`의 `unicode-range`로 한글·라틴은 Jua, 가나는 M PLUS Rounded 1c를 쓰고, 글꼴이 없으면 기기 한글 글꼴로 이어집니다. 글꼴 파일은 앱에 포함되어 있고, 외부 CDN을 부르지 않습니다.

## 그림

공주, 카드 뒷면(공주·디저트·보석·별), 아이콘은 이 프로젝트를 위해 만든 원본 SVG입니다.
