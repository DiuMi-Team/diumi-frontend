import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * open 값에 맞춰 <dialog>를 모달로 열고 닫는다. 포커스 가두기와 Esc는 브라우저가 처리한다.
 *
 * cacheComponents를 켜 두어 다른 페이지로 가면 이 페이지는 사라지지 않고 숨겨진다(React Activity).
 * 열린 채로 숨겨지면 모달이 아닌 열린 dialog로 남아(배경 없이 위쪽에 붙음) 돌아와도 그대로 떠 있다.
 * 그래서 숨겨질 때 dialog를 닫고 onClose로 열림 상태도 끈다.
 */
export function useNativeDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  /* 페이지가 숨겨지거나 사라질 때 (화면을 그리기 전에 닫히도록 layout effect) */
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => {
      if (!dialog?.open) return;
      dialog.close();
      onCloseRef.current();
    };
  }, []);

  return ref;
}
