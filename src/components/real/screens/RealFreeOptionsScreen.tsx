"use client";

import { ScreenHeading, Spacer } from "@/components/practice/kiosk/parts";
import { useReal } from "@/components/real/RealContext";
import {
  OptionLabel,
  REAL_PRIMARY_CLASS,
  RealBottomBar,
  SelectTile,
} from "@/components/real/parts";
import { FREE_OPTIONS, getCafeMenu } from "@/features/cafe/catalog";

/**
 * 무료 옵션 (RCM05, CN04, CB04). 고르지 않으면 기본값으로 만든다.
 * 메뉴마다 고르는 옵션이 다르다(메뉴 데이터의 freeOptions). 커피가 아닌 음료는 커피 농도 대신 단맛.
 */
export function RealFreeOptionsScreen() {
  const { order, act, back } = useReal();
  const draft = order.draft;
  if (draft?.type !== "drink") return null;

  const keys = getCafeMenu(draft.menuId).freeOptions;
  const groups = FREE_OPTIONS.filter((group) => keys.includes(group.key));

  return (
    <>
      <ScreenHeading
        title="무료 옵션을 선택해 주세요"
        sub="취향에 맞게 바꾸거나 기본값으로 진행해요"
      />
      {groups.map((group) => (
        <div
          key={group.key}
          role="group"
          aria-label={group.label}
          className="flex flex-col gap-2.5 short:gap-1"
        >
          <OptionLabel>{group.label}</OptionLabel>
          <div
            className={`grid gap-2.5 ${group.choices.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}
          >
            {group.choices.map((choice) => (
              <SelectTile
                key={choice.id}
                selected={draft.freeOptions[group.key] === choice.id}
                onClick={() =>
                  act(
                    { type: "setFreeOption", key: group.key, value: choice.id },
                    `free:${group.key}:${choice.id}`,
                  )
                }
                className="h-[60px] gap-1.5 text-18 short:h-12"
              >
                {choice.name}
                {choice.note && (
                  <span className="text-16 font-medium text-text-sub">{choice.note}</span>
                )}
              </SelectTile>
            ))}
          </div>
        </div>
      ))}
      <Spacer />
      <RealBottomBar>
        <button type="button" onClick={back} className={REAL_PRIMARY_CLASS}>
          무료 옵션 선택 완료
        </button>
      </RealBottomBar>
    </>
  );
}
