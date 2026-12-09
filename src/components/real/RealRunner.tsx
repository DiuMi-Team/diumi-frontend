"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { Button } from "@/components/common/Button";
import { Dialog } from "@/components/common/Dialog";
import { FreshOnReturn } from "@/components/common/FreshOnReturn";
import { Header, HeaderChip } from "@/components/common/Header";
import { NavBar } from "@/components/common/NavBar";
import { MissionProgress } from "@/components/common/Progress";
import { FreeBadge, MissionChip } from "@/components/common/StatusChip";
import { VoiceAssistantSheet } from "@/components/common/VoiceAssistantSheet";
import { VoiceButton } from "@/components/common/VoiceButton";
import { HomeFilledIcon } from "@/components/icons/ui-icons";
import { KIOSK_COPY } from "@/components/practice/kiosk/copy";
import { RealProvider, type MenuCategory } from "@/components/real/RealContext";
import { DEFAULT_CAFE_CATEGORY } from "@/features/cafe/catalog";
import { DEFAULT_FASTFOOD_CATEGORY } from "@/features/fastfood/catalog";
import { RealMissionIntro } from "@/components/real/RealMissionIntro";
import { useRealVoice } from "@/components/real/useRealVoice";
import { useBrowserBack } from "@/components/common/useBrowserBack";
import { RealCartScreen } from "@/components/real/screens/RealCartScreen";
import { RealDineScreen } from "@/components/real/screens/RealDineScreen";
import {
  RealBurgerConfirmScreen,
  RealOrderReviewScreen,
  RealSetChoiceScreen,
  RealSetComposeScreen,
} from "@/components/real/screens/RealFastfoodScreens";
import { RealFreeOptionsScreen } from "@/components/real/screens/RealFreeOptionsScreen";
import { RealSimpleOptionsScreen } from "@/components/real/screens/RealSimpleOptionsScreen";
import { RealMembershipScreen } from "@/components/real/screens/RealMembershipScreen";
import { RealMenuScreen } from "@/components/real/screens/RealMenuScreen";
import { RealOptionsScreen } from "@/components/real/screens/RealOptionsScreen";
import { RealPaidOptionsScreen } from "@/components/real/screens/RealPaidOptionsScreen";
import {
  RealPayCardScreen,
  RealPayGiftCardScreen,
  RealPayMobileScreen,
} from "@/components/real/screens/RealPayScreens";
import { RealDoneScreen } from "@/components/real/screens/RealDoneScreen";
import { RealPaymentMethodScreen } from "@/components/real/screens/RealPaymentMethodScreen";
import { RealFreeResultScreen } from "@/components/real/screens/RealFreeResultScreen";
import { RealResultScreen } from "@/components/real/screens/RealResultScreen";
import { logEvents, type SessionEvent, type SessionResult } from "@/features/api/session";
import {
  EMPTY_ORDER,
  orderReducer,
  type OrderAction,
  type OrderState,
} from "@/features/order/order";
import { FINISHED_SCREENS, realProgress, type RealScreen } from "@/features/real/flow";
import type { RealSetup } from "@/features/real/missions";
import { actionForMove, actionForOrder, type BackendAction } from "@/features/real/actions";
import { screenCode } from "@/features/real/screen-codes";
import { judgementFromServer, type MissionJudgement } from "@/features/real/judge";
import { RealSessionTracker } from "@/features/real/session-tracker";

const SCREENS: Record<Exclude<RealScreen, "intro">, ComponentType> = {
  dine: RealDineScreen,
  menu: RealMenuScreen,
  options: RealOptionsScreen,
  paidOptions: RealPaidOptionsScreen,
  freeOptions: RealFreeOptionsScreen,
  cart: RealCartScreen,
  membership: RealMembershipScreen,
  setChoice: RealSetChoiceScreen,
  setCompose: RealSetComposeScreen,
  burgerConfirm: RealBurgerConfirmScreen,
  simpleOptions: RealSimpleOptionsScreen,
  orderReview: RealOrderReviewScreen,
  paymentMethod: RealPaymentMethodScreen,
  payMobile: RealPayMobileScreen,
  payGiftCard: RealPayGiftCardScreen,
  payCard: RealPayCardScreen,
  done: RealDoneScreen,
  result: RealResultScreen,
};

/** 화면마다 본문 간격. 칸이 많은 화면은 10px, 나머지는 12px */
const SCREEN_GAP: Partial<Record<RealScreen, string>> = {
  menu: "gap-2.5 short:gap-1.5",
  options: "gap-2.5 short:gap-1.5",
  paidOptions: "gap-2.5 short:gap-1.5",
  freeOptions: "gap-2.5 short:gap-1.5",
  setCompose: "gap-2.5 short:gap-1.5",
  simpleOptions: "gap-2 short:gap-1.5",
  result: "gap-3.5 short:gap-2.5",
};

const NEW_ORDER: OrderState = { ...EMPTY_ORDER, sizeMenu: "real" };

/** 백엔드 결과에서 받은 소요 시간·도움 횟수. 받기 전이나 실패하면 프론트 값을 쓴다 */
type ServerStats = { elapsedMs: number; helpCount: number };

/** 서버 수행 결과를 이 시간까지 기다리고, 넘으면 "불러오지 못했어요"를 보여 준다 */
const RESULT_TIMEOUT_MS = 5_000;

/**
 * 실전모드. 강조·정답 없이 스스로 주문한다.
 * - 미션 수행 (RCM00~14): 미션 확인 → 주문 → 결제 → 결제 완료 → 판정 결과
 * - 자유 체험 (RCF01~13): 바로 주문 → 결제 → 체험 완료 (판정 없음)
 * 패스트푸드 (RBM00~13, RBF01~12)도 같은 흐름이고, 메뉴 이후 화면만 다르다
 *
 * 다른 페이지에 갔다 돌아오면 처음부터 다시 시작한다 (떠날 때 세션을 끝내므로).
 */
export function RealRunner({ setup }: { setup: RealSetup }) {
  return (
    <FreshOnReturn>
      <RealRunnerScreens setup={setup} />
    </FreshOnReturn>
  );
}

function RealRunnerScreens({ setup }: { setup: RealSetup }) {
  const router = useRouter();
  const mission = setup.mission;
  const firstScreen: RealScreen = mission ? "intro" : "dine";
  const [history, setHistory] = useState<RealScreen[]>([firstScreen]);
  const [order, setOrder] = useState<OrderState>(NEW_ORDER);
  /** 음성 도우미를 연 횟수 */
  const [helpCount, setHelpCount] = useState(0);
  /** 미션 시작부터 결제를 마칠 때까지 걸린 시간. 결제 전에는 null */
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [quitOpen, setQuitOpen] = useState(false);
  const [comingSoonOpen, setComingSoonOpen] = useState(false);
  const firstCategory: MenuCategory =
    setup.service === "cafe" ? DEFAULT_CAFE_CATEGORY : DEFAULT_FASTFOOD_CATEGORY;
  const [menuCategory, setMenuCategory] = useState<MenuCategory>(firstCategory);
  const [serverStats, setServerStats] = useState<ServerStats | null>(null);
  const [serverJudgement, setServerJudgement] = useState<
    MissionJudgement | "pending" | "failed" | null
  >(null);
  const newTracker = () => new RealSessionTracker(setup.service, mission?.apiMissionId);
  const [initialTracker] = useState(newTracker);
  const tracker = useRef(initialTracker);
  /** 메뉴·옵션 같은 나머지 행동 기록 (mock). 화면이 바뀔 때 모아서 보낸다 */
  const eventBuffer = useRef<SessionEvent[]>([]);
  const mainRef = useRef<HTMLElement>(null);
  const screen = history[history.length - 1];
  const voice = useRealVoice(
    tracker,
    voiceOpen,
    screenCode(setup.service, screen, order, menuCategory),
  );

  const abandonTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  /*
   * 중간에 떠나면 세션을 ABANDONED로 끝낸다.
   * - 화면을 벗어날 때(처음으로 가기, 뒤로 나가기, 헤더 로고): 컴포넌트가 사라질 때
   * - 탭을 닫거나 새로고침할 때: pagehide (keepalive로 끝까지 보낸다)
   * 개발 모드 StrictMode는 바로 다시 마운트하므로, 타이머로 미뤘다가 다시 마운트되면 취소한다.
   */
  useEffect(() => {
    clearTimeout(abandonTimer.current);
    const onPageHide = () => tracker.current.abandon(true);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      const leaving = tracker.current;
      abandonTimer.current = setTimeout(() => leaving.abandon(true), 0);
    };
  }, []);

  const record = (type: string, target?: string) => {
    if (!tracker.current.sessionId) return;
    eventBuffer.current.push({
      type,
      screen,
      target,
      elapsedMs: Date.now() - tracker.current.startedAt,
    });
  };

  /*
   * 화면이 바뀌면 본문을 맨 위로 올린다.
   * 진행 단계가 바뀌었으면 지나온 백엔드 단계를 완료하고, 모아 둔 행동 기록(mock)을 보낸다.
   */
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
    const current = tracker.current;
    if (screen !== "intro" && screen !== "result") {
      current.enterProgress(realProgress(screen, order, setup.service).step);
    }
    const sessionId = current.sessionId;
    if (!sessionId || current.isEnded) return;
    eventBuffer.current.push({
      type: "screen_view",
      screen,
      elapsedMs: Date.now() - current.startedAt,
    });
    logEvents(sessionId, eventBuffer.current.splice(0)).catch(() => {});
    // order는 화면이 바뀐 그 순간의 값만 쓴다 (장바구니가 차 있는지로 메뉴 화면의 단계를 가른다)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, history.length]);

  /** 지금 화면의 진행 단계(1~9). 미션 확인·결과 화면은 단계가 없다 */
  const currentProgress =
    screen === "intro" || screen === "result"
      ? null
      : realProgress(screen, order, setup.service).step;

  /** 백엔드에 행동을 기록한다. 행동이 일어난 지금 화면의 단계로 보낸다 */
  const track = (action: BackendAction | null) => {
    if (!action || currentProgress === null) return;
    // 패스트푸드 단품 옵션 화면(3단계)의 장바구니 담기는 연동 코드표대로 ADD_TO_CART(5단계)에 기록한다
    const isSimpleAdd = screen === "simpleOptions" && action.targetCode === "BUTTON_ADD_TO_CART";
    tracker.current.record(isSimpleAdd ? 5 : currentProgress, action);
  };

  /**
   * 백엔드 수행 결과를 기다린다. 받으면 서버 판정·소요 시간·도움 횟수를 보여 주고,
   * 못 받거나 오래 걸리면 결과 화면이 "불러오지 못했어요"를 보여 준다(늦게 오면 그때 바꾼다).
   * 프론트에서 따로 판정하지 않는다.
   */
  const awaitResult = (request: Promise<SessionResult | null>) => {
    const current = tracker.current;
    if (mission) setServerJudgement("pending");
    const giveUp = setTimeout(() => {
      if (tracker.current === current) {
        setServerJudgement((value) => (value === "pending" ? "failed" : value));
      }
    }, RESULT_TIMEOUT_MS);
    request
      .then((result) => {
        if (tracker.current !== current) return;
        setServerJudgement((result && judgementFromServer(result)) ?? "failed");
        if (result) {
          setServerStats({
            elapsedMs: result.elapsedSeconds * 1000,
            helpCount: result.aiHelpCount,
          });
        }
      })
      .catch(() => setServerJudgement("failed"))
      .finally(() => clearTimeout(giveUp));
  };

  /** 결제까지 마친 세션을 끝내고 수행 결과를 받는다 */
  const completeSession = () => awaitResult(tracker.current.complete());

  /** 결과를 못 불러왔을 때 다시 받는다 */
  const retryResult = () => awaitResult(tracker.current.fetchResult());

  /** 다른 화면으로 간다. 화면만 바뀌는 버튼(담기 안 하고 주문하러 가기, 주문하기 등)은 행동으로 기록한다 */
  const go = (next: RealScreen) => {
    track(actionForMove(setup.service, screen, next, order));
    /* 미션 수행은 결제 완료 화면의 확인 버튼(BUTTON_DONE)까지 기록한 뒤 끝낸다 */
    if (screen === "done" && next === "result") completeSession();
    setHistory((items) => [...items, next]);
  };

  /** 장바구니에 담은 뒤 메뉴판으로 돌아간다. 지나온 메뉴판 뒤의 화면은 방문 기록에서 지운다 */
  const backToMenu = () => {
    track(actionForMove(setup.service, screen, "menu", order));
    setHistory((items) => {
      const index = items.lastIndexOf("menu");
      return index >= 0 ? items.slice(0, index + 1) : [...items, "menu"];
    });
  };

  /* 자유 체험은 미션 확인 없이 바로 시작한다 (한 번만 시작된다) */
  useEffect(() => {
    if (!mission) tracker.current.start();
  });

  const start = () => {
    tracker.current.start();
    go("dine");
  };

  /** 화면 안에서 앞 화면으로 돌아간다 (유료·무료 옵션을 다 고르고 옵션 화면으로 돌아갈 때) */
  const back = () => {
    if (history.length > 1) setHistory((items) => items.slice(0, -1));
    else router.push(setup.typeHref);
  };

  /** 사용자가 "이전으로"를 눌렀다. 실전 유형 선택으로 나가는 게 아니면 뒤로 가기로 기록한다 */
  const userBack = () => {
    if (history.length > 1) track({ actionType: "BACK" });
    back();
  };

  /* 휴대폰 뒤로 가기도 "이전으로"처럼 한 화면씩 돌아간다. 결제를 마친 뒤에는 되돌아가지 않는다 */
  useBrowserBack(history.length > 1 && !FINISHED_SCREENS.includes(screen), userBack);

  /* 도움 요청 횟수는 백엔드가 AI 연결 횟수로 센다. AI_HELP 행동을 따로 보내면 두 번 세진다 */
  const openVoice = () => {
    record("help_open");
    setHelpCount((count) => count + 1);
    setVoiceOpen(true);
  };

  /**
   * 결제를 마친다. 걸린 시간을 재고 결제(PAY)를 기록한다.
   * 미션 수행은 결제 완료 화면에서 확인을 누를 때 세션을 끝내고 판정 결과로 간다.
   * 자유 체험은 결제 완료 화면 없이 바로 끝내고 체험 완료 화면으로 간다.
   */
  const finishPayment = (target: string) => {
    record("tap", target);
    track(actionForOrder({ type: "completePayment" }, order));
    const current = tracker.current;
    current.markPaid();
    setOrder(orderReducer(order, { type: "completePayment" }));
    setElapsedMs(Date.now() - current.startedAt);
    if (mission) {
      go("done");
    } else {
      completeSession();
      setHistory((items) => [...items, "result"]);
    }
  };

  /** 다시 도전하기·한 번 더 체험: 처음 상태로 되돌린다 (자유 체험은 새 세션이 바로 시작된다) */
  const restart = () => {
    tracker.current.abandon();
    tracker.current = newTracker();
    eventBuffer.current = [];
    setOrder(NEW_ORDER);
    setHelpCount(0);
    setElapsedMs(null);
    setServerStats(null);
    setServerJudgement(null);
    setMenuCategory(firstCategory);
    setHistory([firstScreen]);
  };

  const act = (action: OrderAction, target: string) => {
    record("tap", target);
    track(actionForOrder(action, order));
    setOrder((current) => orderReducer(current, action));
  };

  const finished = FINISHED_SCREENS.includes(screen);
  const progress =
    !mission || screen === "intro" || screen === "result"
      ? null
      : realProgress(screen, order, setup.service);
  const Screen =
    screen === "intro"
      ? null
      : screen === "result" && !mission
        ? RealFreeResultScreen
        : SCREENS[screen];
  const serviceName = KIOSK_COPY[setup.service].serviceName;

  return (
    <>
      <Header
        right={<HeaderChip compact={setup.service === "fastfood"}>실전 · {serviceName}</HeaderChip>}
      />
      {!finished && (
        <NavBar home={screen === "intro" ? "/" : () => setQuitOpen(true)} back={userBack} />
      )}
      <main
        ref={mainRef}
        className={`flex min-h-0 flex-1 flex-col overflow-y-auto px-5 *:shrink-0 short:pt-2 ${
          screen === "intro"
            ? "gap-3 pt-[18px] [--real-pb:12px] short:gap-2"
            : screen === "result"
              ? "pt-6 [--real-pb:20px] short:pt-4 short:[--real-pb:16px]"
              : finished
                ? "pt-3.5 [--real-pb:20px] short:[--real-pb:16px]"
                : "pt-3.5 [--real-pb:12px]"
        } pb-(--real-pb) ${SCREEN_GAP[screen] ?? "gap-3 short:gap-2"}`}
      >
        {progress && <MissionProgress step={progress.step} label={progress.label} />}
        {/* 미션은 진행바가 있는 모든 화면(1/9~9/9)에서 계속 보여준다 */}
        {mission
          ? progress && <MissionChip>{mission.chip}</MissionChip>
          : screen === "dine" && <FreeBadge />}
        <RealProvider
          value={{
            setup,
            order,
            act,
            go,
            backToMenu,
            back,
            finishPayment,
            restart,
            stats: serverStats ?? { elapsedMs: elapsedMs ?? 0, helpCount },
            serverJudgement,
            retryResult,
            comingSoon: () => setComingSoonOpen(true),
            menuCategory,
            setMenuCategory: (category) => {
              record("tap", `category:${category}`);
              setMenuCategory(category);
            },
          }}
        >
          {Screen ? <Screen /> : mission && <RealMissionIntro mission={mission} onStart={start} />}
        </RealProvider>
      </main>
      {/* 미션 확인 화면은 아직 주문 전이라 음성 도우미를 두지 않는다 */}
      {!finished && screen !== "intro" && (
        <div className="flex-none px-5 pb-4 short:pb-2.5">
          <VoiceButton onClick={openVoice} />
        </div>
      )}

      <VoiceAssistantSheet
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        status={voice.status}
        errorKind={voice.errorKind}
        question={voice.question}
        answer={voice.answer}
        onMicClick={voice.onMicClick}
      />
      <Dialog
        open={quitOpen}
        onClose={() => setQuitOpen(false)}
        title={mission ? "미션을 그만할까요?" : "체험을 그만할까요?"}
        description="지금까지 담은 메뉴는 사라져요."
        icon={<HomeFilledIcon size={40} />}
      >
        <Button onClick={() => setQuitOpen(false)}>계속하기</Button>
        <Button variant="outline" onClick={() => router.push("/")}>
          처음으로 가기
        </Button>
      </Dialog>
      <Dialog
        open={comingSoonOpen}
        onClose={() => setComingSoonOpen(false)}
        title="준비 중이에요"
        description="조금만 기다려 주세요."
      >
        <Button onClick={() => setComingSoonOpen(false)}>확인</Button>
      </Dialog>
    </>
  );
}
