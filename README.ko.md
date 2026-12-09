# Pokémon Pixel Skin for Herdr

[English](README.md) · **한국어**

Herdr를 위한 포켓몬 도트 스킨입니다. 블랙·화이트 테마, 관동 151종의 영어 이름과 5세대 Black/White 정면 애니메이션, 볼 26종 Space 아이콘, 에이전트 편집, Usage 표시를 제공합니다.

![포켓몬 픽셀 스킨: 블랙·화이트 테마 비교](preview.png)

| Pokémon Black · 제크로무 | Pokémon White · 레시라무 |
| --- | --- |
| 어두운 배경과 전기빛 파란 포커스 | 밝은 배경과 따뜻한 주황 포커스 |
| [전체 화면 보기](docs/images/pokemon-black.png) | [전체 화면 보기](docs/images/pokemon-white.png) |

Windows 앱의 실제 화면입니다. 터미널에는 촬영용 기능 안내를 표시했습니다.

[Middle-earth for Herdr](https://github.com/joaovitorwoliveira/herdr-middle-earth)를 기반으로 제작했습니다. 원본 라이선스는 [LICENSE](LICENSE)에 유지됩니다.

## 주요 기능

![두 테마의 포켓몬 에이전트 카드와 기본 상태명](docs/images/agent-cards.png)

포켓몬 스프라이트, 에이전트 이름, `Working`·`Idle` 상태를 한눈에 확인합니다. 카드를 우클릭하면 이름과 포켓몬을 바꿀 수 있습니다.

- Working 에이전트는 로컬 GIF를 반복 재생합니다. 다른 상태와 선택 창에서는 정지 이미지를 표시합니다.
- 에이전트를 우클릭하면 이름과 포켓몬 아이콘을 한 창에서 편집할 수 있습니다.
- 카드와 편집 창에 실제 `hc` 주소를 표시합니다. 편집 창의 **Copy**로 `t5`, `vps/t7` 같은 주소를 복사할 수 있습니다.
- Space를 우클릭하면 이름과 볼 26종을 선택할 수 있습니다.
- 원본 Herdr Usage Limits 모드의 서비스·모델별 한도, 초기화 시각, 표시 설정과 세션 선택을 제공합니다.
- 터미널 헤더에 마지막 명령의 시간과 확인 가능한 소비 토큰을 완료 후에도 표시합니다.
- 상태명은 Herdr 기본 표기인 `Idle`, `Working`, `Needs you`, `Done`을 사용합니다.

## 설치

Herdr 안의 에이전트에게 다음 프롬프트를 전달합니다.

```text
Read ~/.config/herdr-app/AGENTS.md, then add this layout: https://github.com/doppleddiggong/herdr-pokedex/tree/dev
```

현재 개발 대상은 `dev` 브랜치입니다. 비공개 저장소를 설치하려면 해당 저장소에 대한 접근 권한이 필요합니다. 로컬 수정은 원격 브랜치에 반영된 뒤 이 링크로 설치할 수 있습니다.

### Herdr 표준 설치

먼저 현재 PC의 `~/.config/herdr-app/AGENTS.md`와 이 저장소의 [RECIPE.md](RECIPE.md)를 읽습니다. 아래 파일과 폴더를 Herdr 앱 홈의 같은 상대 경로에 복사합니다.

| 경로 | 역할 |
| --- | --- |
| `layouts/herdr-pokedex.json` | 전체 레이아웃 |
| `themes/pokemon-black.json`, `themes/pokemon-white.json` | 제크로무 다크 / 레시라무 라이트 테마와 ANSI 팔레트 |
| `mods/pokedex-agents/` | 에이전트 카드와 이름·아바타 편집 |
| `mods/pokedex-spaces/` | Space 목록과 볼 선택 |
| `mods/pokedex-status/` | 상태 요약 |
| `mods/pokedex-pane/` | 터미널 헤더 |
| `mods/usage-limits/` | 원본 Usage Limits 모드 |

같은 이름의 설치가 있으면 기존 파일을 백업하고 현재 Herdr 지침의 이름 충돌 처리 절차를 따릅니다. 이름을 바꿀 때는 레이아웃의 모드·테마 참조, 자산 경로와 모드가 여는 편집 창의 참조도 함께 수정합니다.

설치한 모드 5개에 각각 `herdr-app check <모드 폴더>`를 실행한 뒤 레이아웃을 전환합니다.

```powershell
herdr-app do layout.switch --name herdr-pokedex
```

이 저장소의 다른 레이아웃과 모드는 기반 프로젝트의 참고 파일입니다. 이 빌드는 Windows의 Herdr 0.1.20에서 검증했습니다.

두 테마가 함께 설치되며 기본값은 `pokemon-black`(제크로무)입니다. Settings에서 `pokemon-white`(레시라무)를 선택할 수 있습니다. 기존 레이아웃의 테마만 갱신하려면 `node tools/install-pokedex.mjs install-themes`를 실행합니다. 개발 설치는 끝에 `herdr-pokedex-dev`를 붙입니다. 덮어쓰기 전 설치본을 백업하며, 기존 `herdr-pokedex` 테마는 호환용으로 유지합니다.

Herdr는 밝은 테마와 어두운 테마 선택을 각각 저장합니다. Appearance가 Dark로 고정되어 있다면 Light로 전환한 뒤 `pokemon-white`를 선택합니다.

일반 설치의 표시 이름은 **Pokémon Pixel Skin**입니다. 이 PC의 개발 복사본에만 `(Dev)`가 붙습니다. Settings의 레이아웃 목록과 컬러 테마 목록은 별개이며, `agent-identity` 같은 별도 레이아웃은 이 패키지의 설치 대상이 아닙니다.

### Node.js 보조 설치기

Node.js 22 이상과 PATH에서 실행 가능한 Herdr CLI가 필요합니다. 저장소 루트에서 필요한 명령을 실행합니다.

```powershell
# 신규 설치
node tools/install-pokedex.mjs install

# 기존 설치 업데이트
node tools/install-pokedex.mjs update

# 설치 제거
node tools/install-pokedex.mjs remove
```

설치기는 파일을 복사하고 모드 5개를 검사하며 백업을 기록합니다. 실행 중인 Herdr를 감지하면 이전 레이아웃도 기록합니다. 설치 후 활성화되지 않으면 Herdr의 레이아웃 선택기에서 `herdr-pokedex`를 선택합니다.

| 환경 변수 | 용도 |
| --- | --- |
| `HERDR_APP_HOME` | 기본 `~/.config/herdr-app` 대신 사용할 앱 홈 |
| `HERDR_APP_EXE` | Herdr CLI 실행 파일 위치 |
| `POKEDEX_SPRITE_DIR` | 가져올 PNG·GIF 팩 폴더 |
| `POKEDEX_PYTHON` | 스프라이트 가져오기에 사용할 Python 실행 파일 |
| `POKEDEX_SPACE_ICON_DIR` | Space 아이콘 팩 폴더 |

## 에이전트와 Space 사용법

에이전트를 좌클릭하면 해당 터미널에 포커스합니다. 우클릭하면 이름 입력란과 포켓몬 선택 목록이 함께 열립니다. **Save**로 저장하고 **Cancel**로 취소합니다.

기본 이름은 `Pikachu`, `Gengar`, `Eevee` 같은 영어 이름입니다. 직접 지정한 이름은 포켓몬을 바꿔도 유지됩니다. 이름 입력란의 **Reset**을 누르고 저장하면 현재 선택한 포켓몬의 기본 이름으로 복원됩니다. 포켓몬 검색에는 한국어·영어 이름과 `#025` 같은 도감 번호를 사용할 수 있습니다.

카드와 편집 창의 주소는 `hc` 명령에 사용할 실제 터미널 주소입니다. 예를 들어 `hc get t5`로 해당 터미널을 조회할 수 있습니다. 표시 이름을 바꾼 뒤에도 주소를 기준으로 작업을 요청할 수 있습니다.

Space를 우클릭해 Edit Space에서 이름과 볼 아이콘을 함께 저장합니다. 기본 아이콘은 몬스터볼이며 이전 배지 선택도 기본 볼로 표시합니다. 선택창은 스크롤로 볼 26종을 제공합니다. **Space actions**에서 기존 Space 메뉴를 엽니다.

Poké Ball, Great Ball, Ultra Ball, Master Ball, Safari Ball, Net Ball, Dive Ball, Nest Ball, Repeat Ball, Timer Ball, Luxury Ball, Premier Ball, Dusk Ball, Heal Ball, Quick Ball, Cherish Ball, Fast Ball, Level Ball, Lure Ball, Heavy Ball, Love Ball, Friend Ball, Moon Ball, Sport Ball, Park Ball, Dream Ball

## 로컬 스프라이트 팩

이미지를 사용할 권한이 있는 로컬 팩을 준비합니다. 기본 마커로도 레이아웃을 사용할 수 있습니다.

```text
sprite-pack/
  1.png
  2.png
  ...
  151.png
  animated/
    1.gif
    2.gif
    ...
    151.gif
```

GIF를 팩 루트의 `1.gif`부터 `151.gif`로 배치해도 됩니다. 준비 도구는 GIF 첫 프레임에서 같은 캔버스 크기의 PNG를 생성해 정지 상태와 EditAgent에 사용합니다. 기존 PNG 전용 팩도 지원합니다. 다운로드 절차는 [RECIPE.md](RECIPE.md)의 한국어 절을 참고하세요.

가져오기에는 Python 3와 Pillow가 필요합니다. 로컬 파일에서 프로젝트 캐시를 준비합니다.

```powershell
python -m pip install Pillow
$env:POKEDEX_SPRITE_DIR = "C:/path/to/sprite-pack"
python tools/prepare-gen-v.py "$env:POKEDEX_SPRITE_DIR" .pokedex-sprites/black-white
```

준비된 팩은 프로젝트의 `.pokedex-sprites/black-white/`에 저장됩니다. 이 폴더는 Git에서 제외됩니다. 보조 설치기는 신규 설치 시 이 캐시를 사용하고, 환경 변수가 없는 업데이트에서는 설치된 팩을 유지합니다. `POKEDEX_SPRITE_DIR`가 설정되어 있으면 해당 팩을 가져옵니다.

표준 복사 방식으로 설치했다면 준비된 `black-white/` 폴더를 Herdr 앱 홈의 `mods/pokedex-agents/black-white/`로 복사합니다. 설치된 모드에 직접 가져오는 방법도 있습니다.

```powershell
python tools/prepare-gen-v.py "$env:POKEDEX_SPRITE_DIR" "$env:USERPROFILE/.config/herdr-app/mods/pokedex-agents/black-white"
```

다른 앱 홈을 사용한다면 대상 경로를 조정합니다. 가져온 뒤 다른 레이아웃으로 전환했다가 돌아와 다시 읽습니다.

런타임은 로컬 자산을 사용합니다. GIF가 없거나 손상되면 정지 이미지를 사용하고, 정지 이미지도 사용할 수 없으면 기본 마커를 표시합니다. GIF는 원본 프레임 시간, 합성, 투명도와 반복 정보를 유지합니다.

### Space 몬스터볼

도구는 PokéAPI 아이템 이미지에서 5세대까지의 볼 26종을 다운로드합니다. 이전 세대에서 전송된 포켓몬의 볼 종류도 포함합니다. 완료 출력은 `Space Poke Balls ready: 26/26`입니다.

```powershell
$env:POKEDEX_SPACE_ICON_DIR = Join-Path $env:TEMP "pokedex-space-icons"
python tools/prepare-space-icons.py "$env:POKEDEX_SPACE_ICON_DIR"
node tools/install-pokedex.mjs update
```

마지막 명령은 보조 설치기로 관리하는 기존 설치용입니다. 신규 설치에는 `install`을 사용합니다. Space 편집 창은 팩의 9–34번 슬롯을 사용합니다. 기존 `$POKEDEX_SPRITE_DIR/space-icons` 경로도 지원합니다.

## Usage

하단 상태줄에는 원본 Herdr Usage Limits 모드가 연결됩니다. 마우스를 올리면 서비스·모델별 한도, 초기화 시각과 선택된 세션을 볼 수 있습니다. 톱니바퀴에서 Bar와 Panel에 표시할 서비스, 모델, 한도 구간과 세션 수치를 설정합니다. 새로고침 버튼으로 데이터를 다시 조회합니다. 실제 제공되는 항목은 설치된 CLI와 서비스의 응답에 따라 달라집니다. [원본 모드](https://github.com/nozikov/herdr-usage-limits)

이 모드는 로컬 CLI를 실행하고 관련 세션 기록을 읽습니다. OpenCode Go는 기존 계정이나 API 키로 사용량 엔드포인트를 조회합니다. Windows에서는 Git for Windows가 셸을 제공하고, Python 3가 Codex 세션 도구를 실행합니다. [원본의 데이터 접근 설명](https://github.com/nozikov/herdr-usage-limits#what-it-runs) · [MIT 라이선스](mods/usage-limits/LICENSE)

이 환경에서 Codex의 실제 한도 표시를 확인했습니다. Claude Code가 한도 정보를 제공하지 않으면 데이터 없음으로 표시됩니다.

## 터미널 헤더

터미널 헤더는 마지막 명령의 경과 시간과 확인 가능한 소비 토큰을 표시하고, 완료 후에도 기록을 유지합니다. 다음 작업이 시작되면 새로 측정합니다. 시간은 Herdr가 보고한 Working 시작부터 완료 감지까지이며, 앱이 관측한 상태를 기준으로 합니다. 토큰은 Codex 로그의 요청별 누적 차이입니다. 확인 가능한 요청별 값이 없으면 `Tokens —`가 표시되며 툴팁에 `No verified command token reading`이 나타납니다.

Windows에서는 Usage Limits에 마우스를 올리고 **This session → Choose Codex session…**을 클릭한 뒤 현재 대화를 선택합니다. Settings의 Context·Calls·Compactions는 통계 표시 설정입니다. 대화 연결은 세션 선택 목록에서 수행합니다. 선택 후 토큰이 자동 갱신되며, Codex 프로세스를 재시작하면 다시 선택해야 할 수 있습니다. 후보 검색에는 실행 중인 Codex 프로세스의 작업 폴더를 사용합니다. 연결 전 작업의 토큰 복원은 보장하지 않습니다.

## 업데이트와 복원

보조 설치기는 수정된 패키지 파일을 감지하면 충돌을 보고합니다. 기존 수정본을 백업하고 교체하려면 다음 명령을 사용합니다.

```powershell
node tools/install-pokedex.mjs update --replace-modified
```

백업은 Herdr 앱 홈의 `backups/herdr-pokedex/`에 저장됩니다. 이전 버전으로 복원하려면 다른 레이아웃으로 전환한 뒤 해당 트랜잭션의 `previous/` 파일과 저장된 설치 매니페스트를 복원하고 다시 레이아웃을 선택합니다. 설치기는 `settings.json`과 `shared.json`도 존재하면 백업합니다. 해당 시점의 사용자 설정과 매핑까지 복원하려는 경우 이 사본을 사용합니다.

## 출처와 검증 기록

- 레이아웃 기반과 원본 고지 — [Middle-earth for Herdr](https://github.com/joaovitorwoliveira/herdr-middle-earth), [LICENSE](LICENSE)
- Usage 코드와 포함 버전 — [원본 저장소](https://github.com/nozikov/herdr-usage-limits), [UPSTREAM.md](mods/usage-limits/UPSTREAM.md)
- 포켓몬 명칭 — [PokéAPI 종 이름 데이터](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_species_names.csv)
- 이미지 권리 고지 — [PokéAPI 이미지 고지](https://github.com/PokeAPI/sprites/blob/master/LICENCE.txt)
- [PokéAPI ball item sprites](https://github.com/PokeAPI/sprites/tree/master/sprites/items)
- 구현 및 실행 검증 — [작업 보고서](docs/PokemonPixelSkin_Fix1_Report.md)

코드의 MIT 라이선스와 포켓몬 이미지의 사용 권리는 각각의 고지를 따릅니다. 가져온 포켓몬 자산은 로컬 캐시에 보관됩니다.
