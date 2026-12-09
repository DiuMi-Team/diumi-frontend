"use client";

import { createContext, use, type ReactNode } from "react";
import type { CafeCategoryId } from "@/features/cafe/catalog";
import type { FastfoodCategoryId } from "@/features/fastfood/catalog";
import type { OrderAction, OrderState } from "@/features/order/order";
import type { RealScreen } from "@/features/real/flow";
import type { MissionJudgement } from "@/features/real/judge";
import type { RealSetup } from "@/features/real/missions";

type RealContextValue = {
  /** 미션 수행이면 setup.mission이 있고, 자유 체험이면 null이다 */
  setup: RealSetup;
  order: OrderState;
  /** 주문 상태를 바꾸고 행동 기록에 남긴다 */
  act: (action: OrderAction, target: string) => void;
  /** 다른 화면으로 간다 (이전으로를 누르면 돌아온다) */
  go: (screen: RealScreen) => void;
  /**
   * 장바구니에 담고 메뉴판으로 돌아간다. 새 화면을 쌓지 않고 지나온 메뉴판으로 되돌아가서,
   * 이전으로를 눌렀을 때 담느라 거친 옵션·구성 화면(이제 고르는 메뉴가 없음)으로 가지 않는다.
   */
  backToMenu: () => void;
  /** 이전 화면으로 돌아간다 (유료·무료 옵션을 다 고르고 옵션 화면으로 돌아갈 때) */
  back: () => void;
  /** 결제를 마친다 (결제 수단 화면의 완료 버튼) */
  finishPayment: (target: string) => void;
  /** 다시 도전하기 */
  restart: () => void;
  /** 결과 화면에 보여 줄 소요 시간과 도움 요청 횟수 */
  stats: { elapsedMs: number; helpCount: number };
  /**
   * 미션 결과 판정 (백엔드). "pending"이면 기다리는 중, "failed"면 받지 못했다.
   * 결과 화면에 가기 전에는 null이다.
   */
  serverJudgement: MissionJudgement | "pending" | "failed" | null;
  /** 결과를 못 받았을 때 다시 불러온다 */
  retryResult: () => void;
  /** 멤버십 적립처럼 아직 만들지 않은 기능 */
  comingSoon: () => void;
  /**
   * 메뉴판에서 고른 분류. 메뉴를 담고 메뉴판으로 돌아와도 그 분류가 그대로 열려 있다 (CN05, CB05).
   * 분류를 누르는 건 백엔드에 행동으로 보내지 않는다 (틀린 행동으로 셀 수 있어서).
   */
  menuCategory: MenuCategory;
  setMenuCategory: (category: MenuCategory) => void;
};

export type MenuCategory = CafeCategoryId | FastfoodCategoryId;

const RealContext = createContext<RealContextValue | null>(null);

export function RealProvider({
  value,
  children,
}: {
  value: RealContextValue;
  children: ReactNode;
}) {
  return <RealContext value={value}>{children}</RealContext>;
}

export function useReal(): RealContextValue {
  const value = use(RealContext);
  if (!value) throw new Error("useReal은 RealProvider 안에서만 쓸 수 있어요");
  return value;
}
