# Pokémon Pixel Skin for Herdr

## 한국어

### 현재 프로젝트 구성

268px 왼쪽 사이드바에 Spaces와 Agents, 중앙에 탭과 터미널 분할 화면 및 Files/Changes 패널, 하단 28px 바에 상태 요약과 Usage Limits를 표시합니다. 기본 테마는 `pokemon-black`이며 Settings에서 `pokemon-white`로 전환할 수 있습니다.

| 설치 경로 | 역할 |
| --- | --- |
| layouts/herdr-pokedex.json | 레이아웃과 모드 연결 |
| themes/pokemon-black.json, themes/pokemon-white.json | 다크·라이트 배경, 상태 색상, ANSI 팔레트 |
| mods/pokedex-agents/ | 에이전트 목록과 EditAgent 이름·포켓몬 편집 |
| mods/pokedex-spaces/ | Space 목록과 이름·볼 편집 |
| mods/pokedex-status/ | 상태 요약 |
| mods/pokedex-pane/ | 터미널 헤더, Working 경과 시간과 토큰 정보 |
| mods/usage-limits/ | 제공자·모델 사용량과 세션 설정 |

Herdr 기본 모드 `workspace-chrome`, `tabs`, `files`, `changes`도 사용합니다. Middle-earth 실행 자산은 포함하지 않으며 원본 출처와 라이선스는 README와 LICENSE에 유지합니다.

Working 상태는 151종 Black/White 정면 GIF를 재생합니다. 정지 상태와 EditAgent는 같은 GIF의 첫 프레임에서 생성한 PNG를 사용해 이미지와 캔버스 크기를 맞춥니다. 에이전트 왼쪽 클릭은 터미널 선택, 오른쪽 클릭은 이름·포켓몬 편집입니다. 검색은 한국어·영어 이름과 도감 번호를 지원합니다. 이름 Reset 후 저장하면 선택한 포켓몬의 영어 기본 이름으로 돌아갑니다. 카드와 편집창은 실제 터미널 주소를 표시하며 편집창에서 복사할 수 있습니다.

Space 오른쪽 클릭으로 Edit Space를 열어 이름과 볼 아이콘을 함께 저장합니다. 기본 아이콘은 Poké Ball이며 이전 배지 선택은 기본 볼로 표시됩니다. 볼 26종은 슬롯 9–34를 사용합니다. 선택 데이터는 `pokedex.agents`와 `pokedex.spaces.icons` 공유 키에 저장되며 이름 변경은 `pane.rename`을 사용합니다.

Poké Ball, Great Ball, Ultra Ball, Master Ball, Safari Ball, Net Ball, Dive Ball, Nest Ball, Repeat Ball, Timer Ball, Luxury Ball, Premier Ball, Dusk Ball, Heal Ball, Quick Ball, Cherish Ball, Fast Ball, Level Ball, Lure Ball, Heavy Ball, Love Ball, Friend Ball, Moon Ball, Sport Ball, Park Ball, Dream Ball

### 준비와 PokéAPI 다운로드

먼저 설치 대상의 `~/.config/herdr-app/AGENTS.md` 및 존재하는 `AGENTS.local.md`를 읽습니다. Node.js 22 이상, Python 3, Pillow, PATH에서 실행 가능한 Herdr CLI가 필요합니다. 아래 PowerShell 명령은 저장소 루트에서 실행합니다. Windows의 `py`는 환경에 따라 `python` 또는 `python3`로 바꿉니다.

```powershell
py -m pip install Pillow
New-Item -ItemType Directory -Force -Path .pokedex-sprites/original/animated | Out-Null
curl.exe --parallel --parallel-max 10 --fail --fail-early --silent --show-error --retry 2 --connect-timeout 12 --max-time 45 --output '.pokedex-sprites/original/animated/#1.gif' 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/[1-151].gif'
if ($LASTEXITCODE -ne 0) { throw 'Sprite download failed' }
py tools/prepare-gen-v.py .pokedex-sprites/original .pokedex-sprites/black-white
if ($LASTEXITCODE -ne 0) { throw 'Sprite preparation failed' }
```

PokéAPI 공식 이미지 저장소에서 1–151번 GIF를 다운로드합니다. 준비 도구는 GIF를 검증하고 애니메이션 바이트를 보존하며 첫 프레임 PNG를 생성합니다. 출력은 `1.gif`, `1.png`부터 `151.gif`, `151.png`, 크기·체크섬을 담은 `index.json`입니다. 완료 출력에서 `151/151 PNG, 151/151 GIF`를 확인합니다. 별도 정면 PNG 다운로드 없이 같은 리소스로 정지 이미지를 만듭니다. 기존 PNG 전용 팩도 지원합니다. 손상된 GIF는 정지 이미지로, 사용할 정지 이미지도 없으면 기본 마커로 대체됩니다. 실행 중에는 로컬 리소스를 사용합니다.

Space 아이콘 도구는 PokéAPI 아이템 이미지에서 5세대까지의 볼 26종을 다운로드합니다. BW에서 직접 입수하는 볼과 이전 세대에서 전송된 포켓몬의 볼을 표시할 때 필요한 종류를 포함합니다. 완료 출력은 `Space Poke Balls ready: 26/26`입니다.

```powershell
$env:POKEDEX_SPACE_ICON_DIR = Join-Path (Get-Location) '.pokedex-sprites/space-icons'
py tools/prepare-space-icons.py "$env:POKEDEX_SPACE_ICON_DIR"
if ($LASTEXITCODE -ne 0) { throw 'Space icon preparation failed' }
```

### 설치와 갱신

```powershell
$env:POKEDEX_PYTHON = 'py'
$env:POKEDEX_SPRITE_DIR = Join-Path (Get-Location) '.pokedex-sprites/original'
node tools/install-pokedex.mjs install
# 설치 도구로 관리하는 기존 설치 갱신
node tools/install-pokedex.mjs update
# 기존 레이아웃의 테마만 설치 (모드·스프라이트 보존)
node tools/install-pokedex.mjs install-themes
# 이 PC의 개발 복사본
node tools/install-pokedex.mjs install-themes herdr-pokedex-dev
```

설치 도구는 표의 파일을 복사하고 다섯 모드를 검사하며 백업과 설치 기록을 저장합니다. 실행 중인 창을 감지하면 이전 레이아웃을 기록하고 `herdr-pokedex`로 전환합니다. 필요하면 Herdr 레이아웃 선택창에서 선택합니다.

| 환경 변수 | 용도 |
| --- | --- |
| HERDR_APP_HOME | 기본 ~/.config/herdr-app 대신 사용할 앱 폴더 |
| HERDR_APP_EXE | Herdr CLI 실행 파일 |
| POKEDEX_SPRITE_DIR | 가져올 원본 PNG/GIF 팩 |
| POKEDEX_PYTHON | 가져오기용 Python 실행 파일 |
| POKEDEX_SPACE_ICON_DIR | 준비한 Space 아이콘 폴더 |

`POKEDEX_SPRITE_DIR`를 지정하면 해당 팩을 다시 가져옵니다. 생략하면 기존 설치 팩을 우선 보존하고 프로젝트 캐시 `.pokedex-sprites/black-white`를 다음 후보로 사용합니다. 기존 설치에 GIF 첫 프레임 PNG 변경을 반영할 때는 위처럼 원본 경로를 지정합니다. 캐시는 Git에서 제외됩니다.

수동 설치는 표의 경로를 앱 폴더 아래로 복사하고 준비한 `black-white/`를 `mods/pokedex-agents/black-white/`에 복사합니다. 이름 충돌 시 로컬 Herdr 지침에 따라 백업하고 레이아웃·테마·모드 이름, 이미지 경로와 편집창 자기 참조를 함께 수정합니다. 현재 머신의 `herdr-pokedex-dev` 및 `pokedex-agents-dev` 개발 설치는 해당 레이아웃의 참조 경로에 적용합니다. 설치 도구 기본 대상은 `herdr-pokedex`입니다.

### 마지막 명령 시간과 Codex 세션

터미널 헤더는 마지막 명령의 경과 시간과 확인 가능한 소비 토큰을 표시하고, 완료 후에도 기록을 유지합니다. 다음 작업이 시작되면 새로 측정합니다. 시간은 Herdr가 보고한 Working 시작부터 완료 감지까지이며, 앱이 관측한 상태를 기준으로 합니다. 토큰은 Codex 로그의 요청별 누적 차이입니다. 확인 가능한 요청별 값이 없으면 `Tokens —`가 표시되며 툴팁에 `No verified command token reading`이 나타납니다.

Windows에서는 Usage Limits에 마우스를 올리고 **This session → Choose Codex session…**을 클릭한 뒤 현재 대화를 선택합니다. Settings의 Context·Calls·Compactions는 통계 표시 설정입니다. 대화 연결은 세션 선택 목록에서 수행합니다. 선택 후 토큰이 자동 갱신되며, Codex 프로세스를 재시작하면 다시 선택해야 할 수 있습니다. 후보 검색에는 실행 중인 Codex 프로세스의 작업 폴더를 사용합니다. 연결 전 작업의 토큰 복원은 보장하지 않습니다.

### 검증과 복구

색상 대비는 `node tools/check-theme-contrast.mjs`로 검증합니다. text는 배경 대비 7:1, muted·상태·accent는 4.5:1, ANSI brightBlack·white·brightWhite는 3:1 이상이어야 합니다. 화이트 테마의 ANSI brightWhite는 이 기준에 맞춰 `#858E98`로 조정했습니다. 테마 JSON에는 이미지 미리보기 키가 없으며, `preview`는 레이아웃에서만 지원됩니다.

일반 설치 이름은 **Pokémon Pixel Skin**이며 `(Dev)`는 로컬 개발 복사본 이름입니다. 상태 문구는 `Idle`, `Working`, `Needs you`, `Done`을 사용합니다. Light 테마를 보려면 Appearance를 Light로 바꾼 뒤 `pokemon-white`를 선택합니다.

다섯 설치 모드 각각에 `herdr-app check <mod folder>`를 실행합니다. 레이아웃을 다시 선택하고 Working 애니메이션, 정지 상태와 EditAgent 크기, 이름·포켓몬 선택 유지, 볼 선택, 터미널 분할 및 Usage Limits를 확인합니다.

Usage Limits는 로컬 제공자 CLI와 세션 기록을 읽으며 OpenCode Go는 계정 정보로 사용량 엔드포인트를 호출합니다. Windows에서는 Git for Windows 셸과 Codex 세션 도우미용 Python이 필요합니다. 사용량과 헤더 토큰 정보는 서비스 응답 및 연결된 세션의 가용 데이터에 따릅니다.

```powershell
# 수정된 설치 파일을 백업하고 교체
node tools/install-pokedex.mjs update --replace-modified
# 설치 도구가 관리하는 설치 제거
node tools/install-pokedex.mjs remove
```

백업은 앱 폴더의 `backups/herdr-pokedex/`에 저장됩니다. 수동 복구 시 다른 레이아웃으로 전환하고 트랜잭션의 `previous/` 파일과 저장된 manifest를 복원합니다. 설정과 선택 데이터 복구에는 함께 백업된 `settings.json`, `shared.json`을 확인합니다.

## English

### Current project

The 268px sidebar contains Spaces and Agents. The main column contains tabs, terminal splits and a Files/Changes panel. A 28px bottom bar shows status and Usage Limits. The default theme is `pokemon-black`; choose `pokemon-white` in Settings for the light theme.

| Installation path | Purpose |
| --- | --- |
| layouts/herdr-pokedex.json | Layout and mod references |
| themes/pokemon-black.json, themes/pokemon-white.json | Dark/light backgrounds, status colors and ANSI palettes |
| mods/pokedex-agents/ | Agent cards and EditAgent name/avatar editor |
| mods/pokedex-spaces/ | Spaces and name/ball editor |
| mods/pokedex-status/ | Status summary |
| mods/pokedex-pane/ | Terminal header, Working elapsed time and tokens |
| mods/usage-limits/ | Provider/model usage and session settings |

The layout also uses Herdr's built-in `workspace-chrome`, `tabs`, `files` and `changes` mods. Middle-earth runtime assets are not included; original attribution is retained in the README and LICENSE.

Working agents play Black/White front GIFs for the original 151 Pokémon. Idle states and EditAgent use PNGs extracted from those GIFs' first frames, matching artwork and canvas dimensions. Left-click focuses a terminal. Right-click edits its name and Pokémon. Search accepts Korean names, English names and Pokédex numbers. Reset the name and save to restore the selected Pokémon's English default name. Cards and the editor show the real terminal address, which the editor can copy.

Right-click a Space to open Edit Space and save its name and ball icon together. Poké Ball is the default, including for previous badge selections. The 26 balls use slots 9–34. Choices use shared `pokedex.agents` and `pokedex.spaces.icons` keys. Renaming uses `pane.rename`.

Poké Ball, Great Ball, Ultra Ball, Master Ball, Safari Ball, Net Ball, Dive Ball, Nest Ball, Repeat Ball, Timer Ball, Luxury Ball, Premier Ball, Dusk Ball, Heal Ball, Quick Ball, Cherish Ball, Fast Ball, Level Ball, Lure Ball, Heavy Ball, Love Ball, Friend Ball, Moon Ball, Sport Ball, Park Ball, Dream Ball

### Requirements and PokéAPI download

Read the destination's `~/.config/herdr-app/AGENTS.md` and any `AGENTS.local.md`. Use Node.js 22+, Python 3, Pillow and a Herdr CLI on PATH. Run these PowerShell commands from the repository root. Substitute `python` or `python3` for Windows `py` as needed.

```powershell
py -m pip install Pillow
New-Item -ItemType Directory -Force -Path .pokedex-sprites/original/animated | Out-Null
curl.exe --parallel --parallel-max 10 --fail --fail-early --silent --show-error --retry 2 --connect-timeout 12 --max-time 45 --output '.pokedex-sprites/original/animated/#1.gif' 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/[1-151].gif'
if ($LASTEXITCODE -ne 0) { throw 'Sprite download failed' }
py tools/prepare-gen-v.py .pokedex-sprites/original .pokedex-sprites/black-white
if ($LASTEXITCODE -ne 0) { throw 'Sprite preparation failed' }
```

This downloads GIFs 1–151 from PokéAPI's official sprite repository. The preparation tool validates GIFs, preserves animation bytes and creates first-frame PNGs. Output includes `1.gif`, `1.png` through `151.gif`, `151.png`, plus `index.json` with dimensions and checksums. Confirm `151/151 PNG, 151/151 GIF`. Separate front PNG downloads are optional. Existing PNG-only packs remain supported. Invalid GIFs fall back to still images, then the default marker when no still is available. Runtime assets are local.

The Space tool downloads 26 ball item sprites from PokéAPI, covering ball types through Generation V, including types retained by Pokémon transferred from earlier games. Confirm `Space Poke Balls ready: 26/26`.

```powershell
$env:POKEDEX_SPACE_ICON_DIR = Join-Path (Get-Location) '.pokedex-sprites/space-icons'
py tools/prepare-space-icons.py "$env:POKEDEX_SPACE_ICON_DIR"
if ($LASTEXITCODE -ne 0) { throw 'Space icon preparation failed' }
```

### Installation and updates

```powershell
$env:POKEDEX_PYTHON = 'py'
$env:POKEDEX_SPRITE_DIR = Join-Path (Get-Location) '.pokedex-sprites/original'
node tools/install-pokedex.mjs install
# Update an installation managed by the helper
node tools/install-pokedex.mjs update
# Update only themes, preserving mods and sprites
node tools/install-pokedex.mjs install-themes
# Local development copy
node tools/install-pokedex.mjs install-themes herdr-pokedex-dev
```

The helper copies the listed paths, checks all five mods and records backups and an installation manifest. When it detects a running window, it records the previous layout and switches to `herdr-pokedex`. Select it in the layout picker if needed.

| Environment variable | Purpose |
| --- | --- |
| HERDR_APP_HOME | Override ~/.config/herdr-app |
| HERDR_APP_EXE | Herdr CLI executable |
| POKEDEX_SPRITE_DIR | Source PNG/GIF pack |
| POKEDEX_PYTHON | Python executable for imports |
| POKEDEX_SPACE_ICON_DIR | Prepared Space icon folder |

Setting `POKEDEX_SPRITE_DIR` imports that pack again. Otherwise, the helper prefers the installed pack, then `.pokedex-sprites/black-white`. Set the source explicitly as above to apply the first-frame PNG change to an existing installation. The cache is Git-ignored.

For manual installation, copy the listed paths under the app home and copy prepared `black-white/` into `mods/pokedex-agents/black-white/`. Handle collisions following the local Herdr guide, backing up files and updating layout/theme/mod names, image paths and editor self-references together. This machine's `herdr-pokedex-dev` and `pokedex-agents-dev` development installation uses the paths referenced by that layout. The helper's default target is `herdr-pokedex`.

### Latest command and Codex session

The terminal header shows elapsed time and verified token consumption for the latest command, retaining the result after completion. A new command starts a new measurement. Time runs from the Working start reported by Herdr until completion is detected, based on states observed by the app. Tokens are the per-request cumulative delta in the Codex log. When a verified request reading is unavailable, the header shows `Tokens —` with the tooltip `No verified command token reading`.

On Windows, hover over Usage Limits, click **This session → Choose Codex session…**, and select the current conversation. Context, Calls and Compactions in Settings control statistics visibility. Use the session picker to bind the conversation. Token readings then refresh automatically. Restarting the Codex process may require selecting the session again. Candidate discovery uses the running Codex process working directory. Token recovery for commands completed before binding is not guaranteed.

### Verification and recovery

Run `node tools/check-theme-contrast.mjs` to check text against the background at 7:1, muted/status/accent at 4.5:1, and ANSI brightBlack/white/brightWhite at 3:1. White's ANSI brightWhite is adjusted to `#858E98` to meet the threshold. Theme JSON has no image preview field; `preview` is supported only for layouts.

The standard layout is named **Pokémon Pixel Skin**; `(Dev)` is a local development-copy label. Status labels are `Idle`, `Working`, `Needs you` and `Done`. To view the light theme, set Appearance to Light and choose `pokemon-white`.

Run `herdr-app check <mod folder>` for each of the five installed mods. Reselect the layout and verify Working animations, idle/EditAgent sizes, persisted names and avatar choices, balls, terminal splits and Usage Limits.

Usage Limits reads local provider CLIs and session records. OpenCode Go queries its usage endpoint using account credentials. Windows requires the Git for Windows shell and Python for the Codex session helper. Usage and header token readings depend on service responses and available data from the associated session.

```powershell
# Back up and replace modified installation files
node tools/install-pokedex.mjs update --replace-modified
# Remove an installation managed by the helper
node tools/install-pokedex.mjs remove
```

Backups live under `backups/herdr-pokedex/` in the app home. To restore manually, select another layout and restore the transaction's `previous/` files and saved manifest. Review backed-up `settings.json` and `shared.json` to restore preferences and selections.

## 출처 / Credits

- [Base layout and license](https://github.com/joaovitorwoliveira/herdr-middle-earth), [LICENSE](LICENSE)
- [Usage Limits upstream](https://github.com/nozikov/herdr-usage-limits), [included revision](mods/usage-limits/UPSTREAM.md), [license](mods/usage-limits/LICENSE)
- [PokéAPI Black/White animations](https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/versions/generation-v/black-white/animated)
- [PokéAPI species names](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_species_names.csv)
- [PokéAPI image rights notice](https://github.com/PokeAPI/sprites/blob/master/LICENCE.txt)
- [PokéAPI ball item sprites](https://github.com/PokeAPI/sprites/tree/master/sprites/items)

코드와 이미지에는 각각의 라이선스·권리 고지가 적용됩니다. Code and images follow their respective license and rights notices.
