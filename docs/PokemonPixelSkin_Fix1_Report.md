# Pokémon Pixel Skin Fix1 검증 보고서

## 이상해씨 파일럿

- 기본 턴키를 먼저 읽고 Fix1의 5세대 미니 도트와 Working 전용 재생 규칙을 우선 적용했다.
- PokéAPI의 이상해씨 원본은 32×32 RGBA APNG다. 서로 다른 두 프레임이 각각 170ms로 기록돼 있고 반복 횟수는 무한이다. 두 프레임이 캔버스 전체를 덮으므로 원본 압축 픽셀을 재인코딩하거나 확대하지 않고 32×32 정적 PNG 두 장으로 분리했다. 두 파일을 Windows 이미지 디코더로 열고 해시가 다른 것을 확인했다. [원본 APNG](https://github.com/PokeAPI/sprites/blob/master/sprites/pokemon/versions/generation-v/icons/animated/1.png)
- 에이전트 카드의 Working 경로만 Herdr 네이티브 opacity 루프로 두 원본 프레임을 교대하도록 구성했다. 한 주기는 원본 두 프레임의 합인 340ms다. 실제 전환은 opacity 보간을 이용하므로 프레임 경계와 재진입 시 시작 프레임은 실기 검증이 필요하다. Idle·Resting·그 외 상태와 픽커는 첫 프레임을 사용한다. 기존 바운스는 제거했다. [Herdr 모드 API](https://github.com/herdrdev/herdr-app/blob/master/defaults/AGENTS.md)
- 파일럿 PNG 두 장이 설치 시 누락되거나 검사를 통과하지 못하면 기존 정적 아이콘을 사용한다. 나머지 150종은 기존 정적 아이콘을 사용한다. 아바타 선택 저장 키, 한국어 카탈로그, 레이아웃과 Codex Pet 관련 설정을 수정하지 않았다.

## 검증 결과와 제약

- Windows 임시 설정 홈 설치에서 기존 아이콘 151개와 Spaces 아이콘 12개, 이상해씨 파일럿 2장이 설치됐다. JavaScript 구문 검사와 기존 테스트 16개가 통과했다.
- 이 작업 세션은 실행 중인 Windows Herdr 프로세스를 찾았지만 설치 실행 파일을 호출하지 못했고 설정 홈의 생성 지침 접근도 거부됐다. 따라서 설치 버전, 실제 APNG 직접 재생 지원, `herdr-app check`, Working → Idle 즉시 복귀, 픽커 정지 상태와 Codex Pet 화면은 확인하지 못했다.
- 실제 Herdr 재생 확인 조건을 충족하지 못해 151종으로 확대하지 않았다. 로컬 작업용 원본과 분리 프레임은 Git에서 제외되는 `.pokedex-sprites`에 있다. PokéAPI의 이미지 저작권 고지를 따라 공개 패키지에 동봉하지 않았다. [이미지 저작권 고지](https://github.com/PokeAPI/sprites/blob/master/LICENCE.txt)

## 실제 앱 확인 절차

후속 확인에서 Windows Herdr 창의 PowerShell에 `5th-generation animation pilot: Bulbasaur (2 frames)`가 출력되고 업데이트가 완료된 것을 확인했다. 화면에는 Working 상태의 이상해꽃, Idle 상태의 이상해씨, 우측 하단 Codex Pet이 표시됐다. 이상해씨가 Working인 구간은 관찰되지 않아 재생과 첫 프레임 복귀는 아직 판정할 수 없다.

현재 프로젝트 PowerShell에서 아래 명령으로 파일럿을 적용한다. 기존 에이전트 하나를 이상해씨로 선택한 다음 Working에서 두 프레임 반복, Idle 또는 입력 대기에서 첫 프레임 고정, 픽커에서 같은 첫 프레임을 확인한다.

```powershell
$env:POKEDEX_SPRITE_DIR = (Resolve-Path .\.pokedex-sprites).Path
node .\tools\install-pokedex.mjs update --replace-modified
```

## 관동 151종 확대

- 사용자가 실제 Herdr에서 이상해씨의 Working 재생과 Idle 정지를 확인했다고 보고한 뒤 전체 적용으로 진행했다.
- PokéAPI의 5세대 메뉴 APNG 151개를 확보했다. 모두 32×32 프레임 두 장이며, 150종은 170ms씩, 이브이는 170ms와 250ms다. 프레임 PNG 302장과 타이밍을 로컬 `.pokedex-sprites/gen-v/`에 저장했다. [PokéAPI 5세대 애니메이션 아이콘](https://github.com/PokeAPI/sprites/tree/master/sprites/pokemon/versions/generation-v/icons/animated)
- 전체 카탈로그가 이상해씨와 같은 Working 전용 재생 경로를 사용한다. Working 외 상태와 픽커에는 각 종의 첫 프레임을 사용한다. 설치 시 프레임 쌍과 타이밍을 확인하며, 사용할 수 없는 종은 기존 정적 아바타로 표시한다.
- 임시 설정 홈의 신규 설치와 업데이트에서 각각 `5th-generation animation coverage: 151/151`을 확인했다. 설치된 PNG 302장과 이브이 타이밍을 검증했고 자동 테스트 16개가 통과했다. 이상해씨 실기 결과는 사용자 확인에 근거하며, 다른 종의 실제 Herdr 재생은 아직 검증하지 않았다.
- 위 업데이트 명령을 다시 실행하면 현재 Herdr에 전체 팩이 적용된다. 설치 출력에서 `5th-generation animation coverage: 151/151`을 확인할 수 있다.
