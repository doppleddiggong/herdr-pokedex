# Herdr Pokémon Pixel Skin 미니 도트 애니메이션

이 문서는 [기존 턴키](./PokemonPixelSkin_Turnkey.md)의 에이전트 스프라이트와 상태 표시 요구사항을 갱신한다. 구현 대상은 `C:\111p\dopple\herdr-pokedex`다.

## 적용 동작

- Agents 목록에 5세대 블랙·화이트의 32×32 애니메이션 메뉴 아이콘을 사용한다. PokeAPI의 경로는 `sprites/pokemon/versions/generation-v/icons/animated/{pokemon_id}.png`다.
- 화면에 보이는 Working 에이전트만 원본 프레임으로 반복 재생한다. Idle·Resting을 포함한 다른 상태와 픽커 미리보기는 같은 이미지의 첫 프레임을 표시한다. Working을 벗어나면 첫 프레임으로 즉시 돌아간다.
- 파일이 누락되거나 디코딩에 실패하면 기존 정적 아이콘 또는 기본 표시로 대체한다. 로컬 에셋 로딩, 기존 포켓몬 ID와 사용자 선택, 한국어 이름, 목록 크기, 상태 문구 및 Codex Pet 보존 요구사항을 그대로 적용한다.

## 구현 및 검수

1. [이상해씨 원본](https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/icons/animated/1.png)으로 실제 파일의 프레임과 Herdr의 재생 지원을 먼저 검증한다.
2. Herdr가 해당 포맷을 직접 재생하지 못하면 실제 지원되는 프레임·이미지 렌더링 방법을 확인한다. 필요시 설치 전 원본을 정적 프레임으로 분리해 프레임 타이밍과 투명도를 보존한다. 목록 전체를 주기적으로 다시 그리는 방식은 피한다.
3. 이상해씨가 Working일 때만 움직이고 Idle로 바뀌면 첫 프레임으로 돌아오는지 확인한 뒤 관동 151종으로 확대한다. 종별 누락과 대체 동작을 확인하고 배포 리소스의 출처, 사용 조건 및 실제 재생 검증 결과를 기록한다.
