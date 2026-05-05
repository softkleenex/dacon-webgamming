# 🚀 최종 제출(배포 및 영상) 가이드

기획서 작성이 완료되었다면, **6월 8일 10:00 마감**인 최종 산출물 제출을 진행해야 합니다. 
현재 코드는 완벽하게 작동하는 상태이므로 아래 순서대로 10분만 투자하시면 제출이 완료됩니다.

---

## 1. 깃허브(GitHub) 업로드 (필수)
제출 규정상 소스 코드가 포함된 GitHub Repository 링크가 필요합니다.

1. [GitHub](https://github.com/new)에 접속하여 새로운 Public Repository를 생성합니다. (이름 예시: `dacon-webgamming`)
2. 로컬 터미널에서 현재 프로젝트 폴더(`/Volumes/samsd/workspace_v2/dacon/dacon-webgamming`)를 열고 아래 명령어를 순서대로 입력하세요.

```bash
git init
git add .
git commit -m "feat: 완료된 원 버튼 보스 킬러 미니게임"
git branch -M main
git remote add origin https://github.com/[본인계정명]/[저장소이름].git
git push -u origin main
```

---

## 2. 웹 배포 (필수 URL)
심사위원이 클릭 한 번으로 게임을 해볼 수 있는 링크를 제출해야 합니다. (Vercel 추천)

**방법 A. Vercel을 통한 1분 배포 (가장 추천)**
1. [Vercel](https://vercel.com/) 에 접속하여 회원가입/로그인 (GitHub 계정 연동)
2. `Add New...` -> `Project` 클릭
3. 방금 만든 GitHub 저장소(`dacon-webgamming`)를 `Import` 합니다.
4. **Framework Preset**이 `Vite`로 자동 인식됩니다. (인식 안 될 시 수동으로 Vite 선택)
5. `Deploy` 버튼을 누릅니다.
6. 1분 뒤 발급되는 배포 URL(예: `https://dacon-webgamming.vercel.app`)을 복사해 제출합니다.

**방법 B. GitHub Pages를 통한 배포**
- 코드가 GitHub에 올라가 있다면, 레포지토리 Settings -> Pages 탭에서 Source를 GitHub Actions나 특정 브랜치로 설정하여 무료 호스팅이 가능합니다. (Vite + Github Pages 구성을 위해선 `vite.config.ts` 설정이 필요할 수 있으므로 Vercel을 더 추천합니다.)

---

## 3. 플레이 시연 영상 촬영 (필수)
심사 규정상 영상 제출이 필수입니다. 화면 녹화 프로그램을 켜고 게임을 플레이하세요.

**녹화 체크리스트 (1~2분 분량):**
- [ ] 게임 시작 화면 (JUST ONE CLICK 타이틀)
- [ ] 일반 투사체 패링 성공 장면 (콤보 쌓이는 모습)
- [ ] 보스 2페이즈, 3페이즈 넘어가는 모습 (시간이 안 되면 점수 많이 얻어서 피 깎기)
- [ ] **가장 화려한 장면:** 보스가 쏘는 거대 레이저(Laser)를 패링하여 반격하는 모습
- [ ] 사망(Game Over) 후 스페이스바 눌러서 즉각 재시작하는 모습 (빠른 재시작 어필)
- [ ] 보스 클리어(Victory) 화면

녹화된 영상을 유튜브에 **"일부 공개"** 또는 **"공개"**로 업로드하고, 해당 영상 링크를 제출폼에 입력하세요.

---

모든 과정을 마치시면 대망의 미니게임 챌린지 제출이 완벽하게 끝납니다. 수고하셨습니다!
