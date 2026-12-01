"use client";

import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * 다른 페이지에 갔다가 돌아오면 안쪽을 처음부터 다시 그린다.
 *
 * cacheComponents를 켜 두어 페이지를 떠나도 사라지지 않고 숨겨졌다가(React Activity) 돌아오면 그대로 보인다.
 * 연습·실전은 떠날 때 세션을 끝내므로, 돌아왔을 때 하던 화면이 남아 있으면 끝난 세션으로 이어 하게 된다.
 * 그래서 숨겨졌다가 다시 보이면 key를 바꿔 새로 시작한다(링크로 오든 뒤로 가기로 오든 같다).
 *
 * 숨겨질 때는 정리 함수만 돌고 다시 보일 때 설정 함수가 돈다. 개발 모드 StrictMode는 정리 직후 바로
 * 설정을 다시 돌리므로, 정리 뒤 타이머가 돌 만큼 숨겨져 있었을 때만 돌아온 것으로 본다.
 */
export function FreshOnReturn({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0);
  const hidden = useRef(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useLayoutEffect(() => {
    clearTimeout(hideTimer.current);
    if (hidden.current) {
      hidden.current = false;
      setVisit((count) => count + 1);
    }
    return () => {
      hideTimer.current = setTimeout(() => {
        hidden.current = true;
      }, 0);
    };
  }, []);

  return <Fragment key={visit}>{children}</Fragment>;
}
