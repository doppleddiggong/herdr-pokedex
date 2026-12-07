# Pokémon Pixel Skin Fix1 작업 보고서

작성일 2026-12-07 · Windows · Herdr 0.1.20 · herdr-core 0.1.23

## 환경과 원인

- 실제 작업 저장소는 `E:/DoppleDoc/Herdr/herdr-pokedex`의 `dev`다. 작업 전 추적 파일과 미추적 파일에 변경이 없었고 stash가 비어 있었다. 이력과 원격 HEAD는 `458c6a6`이었다. `C:/111p/dopple/herdr-pokedex`는 이 PC에 없었다. 작업공간 경로에서 파일 생성이 실패해 임시 dev 복제본에서 검증한 뒤 원래 체크아웃에 패치를 적용했다.
- 설치본, Herdr 백업과 이전 설치 채팅, 별도 임시 체크아웃을 확인했다. 이전 체크아웃에는 현재 설치본과 같은 ANSI 팔레트 수정이 있었다. 이 수정은 이번 저장소 테마에 반영했다.
- 기존 애니메이션은 32×32 5세대 메뉴 APNG를 두 장으로 잘라 opacity를 보간했다. 기존 PNG 팩은 8세대 메뉴 아이콘을 전제로 했다. 계정 사용량 표시는 기존 스킨에서 발견되지 않았으며, 에이전트 카드의 모델명 및 컨텍스트 바가 화면에 표시된 Usage 정보였다. [Middle-earth 원본](https://github.com/joaovitorwoliveira/herdr-middle-earth)

## D01 · 정면 PNG와 GIF

- Black/White 정면 GIF를 Herdr의 GPUI `image()`에 직접 넘긴다. Working 카드에서만 GIF 이미지 요소가 들어가고, 상태를 다시 보고해도 에이전트 행과 이미지의 ID를 유지한다. Working을 벗어나면 PNG로 바뀐다. 애니메이션 타이머는 GPUI가 화면에 표시되는 이미지의 수명에 맞춰 관리한다.
- 정지 PNG는 투명 여백을 정리하고, 기존 36px 카드와 28px 접힌 목록 안에서 비율을 유지한다. GIF는 원본 파일의 프레임, 시간, 합성, 투명도와 반복 메타데이터를 그대로 가져온다. 런타임에서는 파일을 로컬에서 읽고 가져오기 시 생성한 체크섬을 확인한다. GIF가 없거나 손상되면 PNG를, 새 PNG를 사용할 수 없으면 기존 로컬 PNG 또는 기본 마커를 표시한다.
- 실사용 설정에 관동 151종의 PNG와 GIF를 로컬로 가져왔다. 151개 GIF 모두 다운로드한 원본과 SHA-256이 동일했다. 원본 자산의 저장소 재배포 권한은 미확정이다. [Black/White 스프라이트](https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/versions/generation-v/black-white) · [PokéAPI 이미지 고지](https://github.com/PokeAPI/sprites/blob/master/LICENCE.txt) · [Herdr 0.1.20 이미지 테스트](https://github.com/herdrdev/herdr-app/blob/v0.1.20/src/mods/render_tests.rs)

## D02 · 에이전트 이름과 아바타

- 우클릭에서 **Change Pokémon**과 **Rename Agent**를 각각 제공한다. 기존 `pokedex.agents`의 터미널 주소 기반 매핑을 유지한다. 사용자 이름은 Herdr `pane.rename`으로 저장하므로 같은 pane을 다시 열어도 복원되며 터미널의 주소와 프로그램 식별자는 유지된다.
- 기본 이름은 기존 공식 한국어 카탈로그의 이름이다. 픽커 결과와 카드에는 도감 번호가 표시되지 않으며, `#094` 같은 검색은 가능하다. **Reset**은 pane의 사용자 이름을 비워 현재 선택한 포켓몬의 이름을 복원한다.

## D03 · Usage 연동

- [herdr-usage-limits](https://github.com/nozikov/herdr-usage-limits)의 Codex·Claude Code 조회 방식을 적용했다. Codex의 `app-server`에서 `account/rateLimits/read`를 호출한다. Claude Code는 `get_usage` 스트림 제어 요청을 사용한다. CLI가 자신의 로그인으로 요청을 처리하며 헬퍼는 한도 표시용 숫자와 초기화 시각만 전달한다. 터미널 컨텍스트 바는 기존 `hc read` 경로를 유지한다.
- 실사용 Herdr 상태줄에서 Codex 5시간 및 주간 사용률이 표시되는 것을 확인했다. **Usage** 상세에는 응답이 제공한 초기화 시각을 로컬 시각으로 표시한다. 이 환경에서 Claude Code가 사용률 값을 제공하지 않아 `—`가 표시된다. 파서 테스트에서는 새 응답과 기존 응답 형식을 각각 확인했다. [상태줄 캡처](<C:/Users/User/AppData/Local/Temp/pokedex-fix1-live-e2e/production-usage.png>)
- 이전 작업의 5시간·주간 UI 배치와 추가 규칙은 작업 기록에서 확인되지 않았다. 이번 상태줄과 상세 대화상자는 공유된 참조 모드의 배치를 참고했다. 참조 모드의 다른 서비스와 Codex 로그 기반 대체 조회는 이번 연동 범위 밖이다.

## D04 · 화면과 회귀 검증

| 확인 항목 | 결과 |
| --- | --- |
| 실제 Working 카드 | 테스트 전용 herdr-core의 피카츄, 팬텀, 이브이를 동시에 실행했다. 12회 캡처에서 각 카드의 스프라이트 영역에 서로 다른 프레임이 12, 11, 9개 나왔다. |
| 상태 반복과 종료 | Working을 반복 보고하는 동안 영역에서 15회 중 10가지 이미지가 나왔다. 한 에이전트만 Working을 마친 화면에서도 다른 에이전트는 계속 움직였다. 전체가 Working을 마친 뒤 8회 캡처의 스프라이트 영역은 모두 동일했다. |
| 이름·선택·영속성 | 실제 우클릭 프롬프트에서 한국어 이름을 저장하고 `#094`로 팬텀을 선택했다. 이름과 변경한 아바타가 코드 업데이트 및 앱 재시작 후 유지됐다. **Reset** 후 기본 이름 팬텀으로 복원됐다. |
| 잘못된 자산 | 가져오기 테스트에서 손상된 GIF와 PNG가 제외됐다. 실행 중 다시 로드한 테스트에서는 파일이 없는 팬텀 GIF가 정지 팬텀으로, 손상된 피카츄 PNG가 기본 마커로 대체됐다. |
| Spaces·터미널 | 기본 몬스터볼 및 블루배지 선택을 확인했다. 단색 터미널에 녹색 ANSI 테스트 출력과 기존 ctx 바가 표시됐고, 네이티브 분할로 두 번째 pane이 생성됐다. 실제 계정의 터미널 입력 전수 검사와 Codex Pet의 개별 동작 재검증은 미실행이다. |
| 정적 검사 | Windows에서 JavaScript 테스트 16개와 Usage 파서 테스트 3개 통과. `git diff --check` 통과. |
| Herdr 공식 검사 | 실제 설치된 세 모드의 `herdr-app check`가 통과했다. Spaces의 기존 headless 검사에서 `hc` 호출 경고가 있었으며 종료 코드는 0이었다. 실사용 `herdr-app status`의 레이아웃은 `herdr-pokedex`, 오류는 0개였다. |

[실제 Working 카드 연속 프레임](<C:/Users/User/AppData/Local/Temp/pokedex-fix1-live-e2e/working-cards-frames.png>) · [파일이 없거나 손상된 경우의 화면](<C:/Users/User/AppData/Local/Temp/pokedex-fix1-live-e2e/missing-and-corrupt-small.png>)

## D05 · 설치, 복원 및 배포

- 로컬 `AGENTS.md`에 따라 격리 홈에서 레이아웃, 테마와 세 모드 폴더를 표준 방식으로 복사했다. 세 모드 검사를 거쳐 레이아웃을 전환했고 실제 UI에서 확인했다. Node 보조 설치기의 신규 설치, 업데이트, 제거도 별도 홈에서 검증했다. 업데이트 후 스프라이트 팩, 사용자 `jsconfig.json`과 기존 아바타·Space 매핑이 유지됐다. [표준 설치 지침](https://github.com/herdrdev/herdr-app/blob/v0.1.20/defaults/AGENTS.md)
- 실사용본을 업데이트하기 전 설정과 상태를 `~/.config/herdr-app/backups/herdr-pokedex/fix1-user-state-9ewwij2q/`에 백업했다. 교체한 버전은 같은 상위 폴더의 `transaction-ontZPj/previous/`에 있다. 적용 후 기존 설정 파일이 바이트 단위로 같고, 아바타와 Space 매핑의 기존 항목도 유지됐음을 확인했다.
- 복원하려면 Herdr에서 다른 레이아웃으로 전환한 뒤 해당 트랜잭션의 `previous/`에서 레이아웃, 테마와 세 모드를 같은 경로에 복사하고 트랜잭션의 `manifest.json`도 설치 매니페스트 경로로 복원한다. `shared.json`이나 `settings.json`은 이전 사용자 설정까지 되돌릴 경우에만 사용자 상태 백업에서 복원한다. 다시 `herdr-pokedex`를 선택하고 세 모드를 검사한다.
- 원격은 비공개이며 `dev`만 존재한다. 한 문장 설치 링크의 원격 커밋은 기존 `458c6a6`이다. 이번 작업은 로컬에서 설치 검증을 마쳤고 원격 반영, 공개 전환, Gallery 등록 및 미리보기 교체는 수행하지 않았다. Gallery 제출에는 공개 소스, 실제 화면 미리보기와 `herdr-layout` 주제가 필요하다. [Herdr Gallery](https://herdr.dev/gallery/)

## 변경 파일

| 경로 | 변경 |
| --- | --- |
| `mods/pokedex-agents/main.js`, `avatars.js` | 상태별 GPUI 이미지, 우클릭 메뉴, 포켓몬 선택과 native pane 이름 |
| `mods/pokedex-agents/gen-v.js`, `tools/prepare-gen-v.mjs` | 이전 두 장 APNG 경로 제거 |
| `tools/prepare-gen-v.py`, `tools/install-pokedex.mjs`, `.gitignore` | 로컬 자산 검증·가져오기, 표준 검사 및 설치 백업, 생성 파일과 원본 스프라이트 제외 |
| `mods/pokedex-status/main.js`, `usage.js`, `usage-limits.py`, `USAGE-LICENSE` | 상태줄과 Usage 상세, 참조 CLI 프로토콜과 MIT 고지 |
| `themes/herdr-pokedex.json` | 현재 설치본에서 사용하던 16색 ANSI 팔레트 반영 |
| `tests/agent-stats.test.js`, `tests/test_usage_limits.py` | 실제 스킨의 컨텍스트 파서와 한도 응답 검증 |
| `README.md`, `RECIPE.md`, 이 보고서 | 표준 설치, 로컬 팩, 검증 및 복원 절차 |

## 후속 UI 개선 · 2026-12-07

- Usage 상태줄에 Codex·Claude Code의 계정별 막대를 추가했다. 막대는 사용률, 가는 눈금은 리셋까지의 경과를 나타낸다. 클릭 상세에서 실제 Codex 5시간·주간 값과 리셋 시각이 표시됨을 확인했다. 이 PC에서 Claude Code는 한도 데이터 없음으로 표시된다. [참조 모드](https://github.com/nozikov/herdr-usage-limits)
- 에이전트 우클릭 메뉴와 이름 입력 UI를 정리했다. Space에는 아이콘 변경과 이름 변경을 독립 항목으로 배치했다. 컬러 아이콘 선택창을 열어 이브이를 적용했고 Space 목록 및 저장된 아이콘 ID에서 반영을 확인했다. 테스트 Space의 native 이름 변경도 확인했다.
- 컬러 Space 팩에는 PokéAPI 5세대 Black/White 메뉴 포켓몬 8종, PokéAPI 볼 4종, FireRed/LeafGreen 관동 배지 원본 픽셀을 컬러화한 8종이 있다. 배지와 볼의 기존 저장 슬롯을 유지한다. `tools/prepare-space-icons.py`로 로컬 팩을 재현한다. [PokéAPI Gen V 메뉴 스프라이트](https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/versions/generation-v/icons) · [관동 배지 원본 시트](https://github.com/pret/pokefirered/blob/master/graphics/trainer_card/badges.png)
- JavaScript 16개, Python 3개, Herdr 모드 검사 3개를 통과했다. 활성 Herdr에 자산 20개가 적용됐고 기존 포켓몬 팩, 매핑, 설정이 유지됐다. 이번 교체의 백업은 `~/.config/herdr-app/backups/herdr-pokedex/transaction-bzXxTA/`에 있다.

## 후속 우클릭 편집 · 2026-12-07

- 에이전트와 Space는 우클릭 한 번으로 이름과 아이콘을 함께 편집한다. **Save**가 변경을 저장하며, **Cancel**은 편집을 취소한다. Agents 카드와 편집 창에는 실제 `hc` 주소가 표시된다. 편집 창의 **Copy**는 표시된 주소를 복사한다.
- 격리 실행에서 에이전트의 한국어 표시 이름과 아이콘을 한 창에서 저장했다. 저장한 아이콘과 기존 core 이름, `hc` 주소가 유지됨을 확인했다. 최종 Space 편집 창에는 컬러 관동 배지 8종이 표시된다. 기존 관동 배지는 유지되고, 저장된 선택이 배지가 아니거나 없는 경우 회색배지가 표시된다.
- 실사용 Herdr를 업데이트했고 오류가 없음을 확인했다. 기존 설정 및 저장 매핑을 유지했다. 현재 활성 에이전트 주소는 `t5`이며, 이번 교체 전 버전은 `~/.config/herdr-app/backups/herdr-pokedex/transaction-xm31WZ/`에 백업됐다.

## 로컬 스프라이트, 원본 Usage 및 터미널 헤더 · 2026-12-07

- 기존에 내려받은 Black/White PNG 151개와 GIF 151개를 프로젝트의 Git 제외 폴더 `.pokedex-sprites/black-white/`에 저장했다. 302개 파일을 인덱스 체크섬으로 검증했다. 로컬 팩만 있는 새 Herdr 홈에서 설치기가 이 폴더를 복사하는 것을 확인했다. 에이전트 편집 창은 목록이 검증한 정지 이미지 정보를 재사용하고, 로딩이 필요하면 안내를 표시한다. 기본 포켓몬 이름과 관동 배지 이름은 영어로 표시하되, 한국어 검색과 사용자가 지정한 이름은 유지한다.
- 축약 Usage를 [원본 Herdr Usage Limits 런타임](https://github.com/nozikov/herdr-usage-limits/tree/aaef5756960fe6889e6314a2c55311a59bd3c213)으로 교체했다. 원본의 서비스, 모델별 한도, Bar/Panel 설정, 새로고침과 세션 선택을 그대로 제공한다. Windows Git 셸로 Codex의 실시간 응답을 받았고 실사용 상태줄에서도 표시를 확인했다. 이 환경의 Claude는 한도 없음으로 응답했다. 선택한 원본 자동 테스트 156개 중 153개가 통과했다. Windows에서 Antigravity 타임아웃 후 프로세스 정리를 검사하는 원본 테스트 3개는 통과하지 않았다.
- 터미널 상단의 Working 경과 시간은 Herdr의 보고 시각으로 계산한다. 검증된 Codex 요청의 누적 토큰 변화량은 `tokens`, 세션 컨텍스트 값은 `ctx`로 표시한다. 헤더 실기 프레임 두 장에서 경과 시간이 갱신되는 것을 확인했다. 실사용 `t5`에는 가능한 세션이 두 개여서 자동 연결하지 않았고, Usage의 **Choose Codex session**에서 수동 연결할 수 있다. 연결 전 또는 토큰 정보가 없을 때는 `Tokens —`가 표시된다.
- JavaScript 테스트 16개, 요청별 토큰 계산 테스트 2개, Herdr 모드 검사 5개를 통과했다. 실사용 설치 백업은 `~/.config/herdr-app/backups/herdr-pokedex/transaction-5yBjNP/`에 있다.
