"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/common/Button";
import { Dialog } from "@/components/common/Dialog";
import { FreshOnReturn } from "@/components/common/FreshOnReturn";
import { GuideBubble } from "@/components/common/GuideBubble";
import { Header, HeaderChip } from "@/components/common/Header";
import { NavBar } from "@/components/common/NavBar";
import { useBrowserBack } from "@/components/common/useBrowserBack";
import { PracticeProgress } from "@/components/common/Progress";
import { HomeFilledIcon } from "@/components/icons/ui-icons";
import { KIOSK_COPY } from "@/components/practice/kiosk/copy";
import { KIOSK_SCREENS, SCREEN_GAP } from "@/components/practice/kiosk/screens";
import { MissionComplete } from "@/components/practice/MissionComplete";
import { MissionIntro } from "@/components/practice/MissionIntro";
import { PracticeProvider } from "@/components/practice/PracticeContext";
import {
  activeStep,
  defaultMissGuide,
  nextPosition,
  orderAt,
  previousPosition,
  START_POSITION,
  tap,
  type PracticePosition,
} from "@/features/practice/engine";
import type { PracticeMission } from "@/features/practice/types";

/**
 * 미션 데이터 하나로 오늘의 미션 → 단계별 화면 → 연습 완료를 그린다.
 * 다른 페이지에 갔다 돌아오면 하던 단계가 아니라 처음부터 다시 시작한다.
 */
export function PracticeRunner({ mission }: { mission: PracticeMission }) {
  return (
    <FreshOnReturn>
      <PracticeRunnerScreens mission={mission} />
    </FreshOnReturn>
  );
}

function PracticeRunnerScreens({ mission }: { mission: PracticeMission }) {
  const router = useRouter();
  const [position, setPosition] = useState<PracticePosition>(START_POSITION);
  /** 잘못 눌렀을 때 보여 줄 빨간 안내. null이면 평소 안내 */
  const [miss, setMiss] = useState<{ title: string; detail?: string } | null>(null);
  const [quitOpen, setQuitOpen] = useState(false);
  const focusRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const movedRef = useRef(false);

  /*
   * 화면이 바뀌거나 빨간 안내가 뜨면:
   * - 누른 버튼이 사라지므로 새 안내 문구로 포커스를 옮겨 화면 낭독기가 읽게 하고
   * - 본문을 맨 위로 올린 뒤, 눌러야 할 곳이 화면 밖이면 보이는 만큼만 내려 준다
   */
  useEffect(() => {
    if (!movedRef.current) return;
    focusRef.current?.focus({ preventScroll: true });
    const main = mainRef.current;
    if (!main) return;
    main.scrollTo({ top: 0 });
    main
      .querySelector("[data-practice-target]")
      ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [position, miss]);

  const move = (next: PracticePosition) => {
    movedRef.current = true;
    setPosition(next);
    setMiss(null);
  };

  const goBack = () => {
    const previous = previousPosition(mission, position);
    if (previous) move(previous);
    else router.push(mission.selectHref);
  };

  /* 휴대폰 뒤로 가기도 "이전으로"처럼 한 단계씩 돌아간다. 오늘의 미션·연습 완료 화면에서는 원래대로 나간다 */
  useBrowserBack(position.kind === "step", goBack);

  const header = (
    <Header
      right={<HeaderChip compact>연습 · {KIOSK_COPY[mission.service].serviceName}</HeaderChip>}
    />
  );

  if (position.kind === "intro") {
    return (
      <>
        {header}
        <NavBar back={mission.selectHref} />
        <MissionIntro mission={mission} onStart={() => move(nextPosition(mission, position))} />
      </>
    );
  }

  if (position.kind === "complete") {
    return (
      <>
        {header}
        <div ref={focusRef} tabIndex={-1} className="flex min-h-0 flex-1 flex-col outline-none">
          <MissionComplete mission={mission} />
        </div>
      </>
    );
  }

  const step = activeStep(mission, position)!;
  const Screen = KIOSK_SCREENS[step.screen];

  return (
    <>
      {header}
      <NavBar home={() => setQuitOpen(true)} back={goBack} />
      <main
        ref={mainRef}
        className={`flex min-h-0 flex-1 flex-col overflow-y-auto px-5 *:shrink-0 pt-3.5 pb-4 short:pt-2 short:pb-2 ${
          SCREEN_GAP[step.screen] ?? "gap-3 short:gap-2"
        }`}
      >
        <PracticeProgress
          step={step.progress.stage}
          total={mission.totalStages}
          detail={step.progress.detail}
        />
        <div ref={focusRef} tabIndex={-1} className="outline-none">
          {miss ? (
            <GuideBubble variant="error" detail={miss.detail}>
              {miss.title}
            </GuideBubble>
          ) : step.correcting ? (
            <GuideBubble variant="error" detail={step.guide.detail}>
              {step.guide.title}
            </GuideBubble>
          ) : (
            <GuideBubble detail={step.guide.detail}>{step.guide.title}</GuideBubble>
          )}
        </div>
        <PracticeProvider
          value={{
            mission,
            step,
            order: orderAt(mission, position),
            tap: (targetId) => {
              const result = tap(mission, position, targetId);
              if (result.kind === "move") move(result.position);
              else {
                movedRef.current = true;
                setMiss(result.guide ?? defaultMissGuide(step));
              }
            },
          }}
        >
          <Screen />
        </PracticeProvider>
      </main>
      <Dialog
        open={quitOpen}
        onClose={() => setQuitOpen(false)}
        title="연습을 그만할까요?"
        description="지금까지 담은 메뉴는 사라져요."
        icon={<HomeFilledIcon size={40} />}
      >
        <Button onClick={() => setQuitOpen(false)}>계속 연습하기</Button>
        <Button variant="outline" onClick={() => router.push("/")}>
          처음으로 가기
        </Button>
      </Dialog>
    </>
  );
}
