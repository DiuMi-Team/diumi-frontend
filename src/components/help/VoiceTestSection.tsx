"use client";

import { useEffect, useRef, useState } from "react";
import { BottomSheet } from "@/components/common/BottomSheet";
import { VoiceOrb } from "@/components/common/VoiceOrb";
import { CloseIcon, MicIcon, SpeakerIcon } from "@/components/icons/ui-icons";
import { useRealVoice } from "@/components/real/useRealVoice";
import { RealSessionTracker } from "@/features/real/session-tracker";
import type { VoiceErrorKind, VoiceStatus } from "@/features/voice/conversation";

/** 눌러서 바로 물어볼 수 있는 예시 질문. 말로 하기 어려울 때 AI에 글자로 보낸다 */
const EXAMPLES = ["카드는 어디에 넣나요?", "포장은 어떻게 해요?", "주문을 취소하고 싶어요"];

const PROMPT: Record<VoiceStatus, string> = {
  connecting: "연결하고 있어요…",
  ready: "“무엇이 궁금하세요?”",
  listening: "듣고 있어요…",
  thinking: "답변을 준비하고 있어요…",
  answering: "답변하고 있어요",
  error: "",
};

const ERROR_TEXT: Record<VoiceErrorKind, { title: string; detail: string }> = {
  "mic-denied": {
    title: "마이크를 쓸 수 없어요",
    detail: "브라우저 설정에서 마이크 사용을 허용하면 말로 물어볼 수 있어요.",
  },
  unavailable: {
    title: "지금은 AI 도우미에 연결할 수 없어요",
    detail: "닫고 잠시 후 다시 열어 주세요.",
  },
};

/** 테스트용 세션. AI 연결은 세션이 있어야 열려서 카페 자유 체험 세션을 잠깐 쓴다 */
const newTracker = () => new RealSessionTracker("cafe", undefined);

/**
 * 도움말의 음성 도우미 테스트 (XHelp, XHelpVoice).
 * 실전과 같은 AI 음성 도우미에 실제로 연결해 말로 물어보고 음성·글자로 답을 듣는다.
 * 백엔드 AI 연결은 세션이 필요해서, 시트를 열 때 카페 자유 체험 세션을 시작하고
 * 닫거나 화면을 떠나면 중도 포기(ABANDONED)로 끝낸다. 예시 질문을 누르면 글자로 물어본다.
 */
export function VoiceTestSection() {
  const [open, setOpen] = useState(false);
  const tracker = useRef<RealSessionTracker>(newTracker());
  const voice = useRealVoice(tracker, open, "COMMON");
  const { status, errorKind, question, answer } = voice;

  useEffect(() => {
    if (!open) return;
    const current = tracker.current;
    const onPageHide = () => current.abandon(true);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      current.abandon();
    };
  }, [open]);

  const show = () => {
    tracker.current = newTracker();
    tracker.current.start();
    setOpen(true);
  };

  const close = () => setOpen(false);

  const listening = status === "listening";
  const canAsk = status === "ready" || status === "listening";
  const error = status === "error" ? ERROR_TEXT[errorKind ?? "unavailable"] : null;

  return (
    <>
      <p className="-mb-1 text-center text-16 font-bold">지금 이 버튼으로 연습해 보세요</p>
      <button
        type="button"
        onClick={show}
        className="flex h-[60px] items-center justify-center gap-2.5 rounded-full bg-orange text-19 font-bold short:h-14"
      >
        <span className="flex size-[38px] items-center justify-center rounded-full bg-white-pure">
          <MicIcon size={22} />
        </span>
        음성 도우미 테스트해 보기
      </button>

      <BottomSheet open={open} onClose={close} label="음성 도우미 테스트" heightClass="h-[660px]">
        <div className="flex items-center justify-between gap-2">
          <span className="flex flex-col">
            <h2 className="text-22 font-bold">음성 도우미 테스트</h2>
            <span className="text-16 text-text-sub">편하게 말해 보세요. 연습이에요.</span>
          </span>
          <button
            type="button"
            onClick={close}
            className="flex h-12 flex-none items-center gap-1.5 rounded-full border-2 border-text bg-white-pure px-5 text-18 font-bold"
          >
            <CloseIcon size={18} />
            닫기
          </button>
        </div>
        <div className="-mt-[18px] flex flex-col items-center">
          <VoiceOrb
            listening={listening}
            pressed={listening}
            disabled={status === "connecting" || status === "error"}
            onClick={voice.onMicClick}
            marginClass=""
          />
          {error ? (
            <div role="alert" className="-mt-[18px] flex flex-col items-center gap-1 text-center">
              <p className="text-20 leading-[1.3] font-bold">{error.title}</p>
              <p className="text-16 text-text-sub">{error.detail}</p>
            </div>
          ) : (
            <p aria-live="polite" className="-mt-[18px] text-20 font-bold">
              {PROMPT[status]}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <span className="text-16 font-bold text-text-sub">이렇게 말해 보세요</span>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                disabled={!canAsk}
                onClick={() => voice.askText(example)}
                className="relative h-10 rounded-full border-2 border-gray-2 bg-white-pure px-3.5 text-16 font-semibold after:absolute after:-inset-y-1 after:inset-x-0 disabled:opacity-45"
              >
                “{example}”
              </button>
            ))}
          </div>
        </div>
        {question && (
          <p className="max-w-[80%] self-end rounded-[20px_20px_6px_20px] bg-gray-1 px-4 py-2.5 text-17 leading-[1.4]">
            {question}
          </p>
        )}
        {answer && (
          <div className="flex flex-col gap-1.5 rounded-[22px_22px_22px_6px] bg-mint-light px-[18px] py-3.5">
            <p aria-live="polite" className="text-19 leading-[1.45] font-bold">
              {answer}
            </p>
            <p className="flex items-center gap-1.5 text-16 font-medium">
              <SpeakerIcon size={18} />
              소리로도 들려 드려요
            </p>
          </div>
        )}
      </BottomSheet>
    </>
  );
}
