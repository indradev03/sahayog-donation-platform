"use client";

import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  Mic,
  MicOff,
  Phone,
  PhoneIncoming,
  PhoneOff,
  Video,
  VideoOff,
  WifiOff,
  X,
} from "lucide-react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/chat";
import { isTerminal, useCall, type ActiveCall } from "@/app/lib/context/CallContext";
import ChatAvatar from "@/app/components/chat/ChatAvatar";

const formatDuration = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(h ? 2 : 1, "0");
  return `${h ? `${h}:` : ""}${mm}:${String(s).padStart(2, "0")}`;
};

// Ticking call duration
function Duration({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <>{formatDuration(now - since)}</>;
}

// <video>/<audio> bound to a MediaStream
function MediaElement({
  stream,
  kind,
  muted = false,
  className,
}: {
  stream: MediaStream | null;
  kind: "video" | "audio";
  muted?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement & HTMLAudioElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (el.srcObject !== stream) el.srcObject = stream;
    if (stream) el.play().catch(() => undefined);
  }, [stream]);

  return kind === "video" ? (
    <video ref={ref} autoPlay playsInline muted={muted} className={className} />
  ) : (
    <audio ref={ref} autoPlay />
  );
}

function useStatusText(call: ActiveCall) {
  const { t } = useLanguage();
  switch (call.status) {
    case "calling":
      return t("call.status.calling");
    case "ringing":
      return t("call.status.ringing");
    case "incoming":
      return t(call.media === "video" ? "call.incomingVideo" : "call.incomingAudio");
    case "connecting":
      return t("call.status.connecting");
    case "reconnecting":
      return t("call.status.reconnecting");
    case "rejected":
      return t("call.status.rejected");
    case "missed":
      return t(call.direction === "outgoing" ? "call.status.noAnswer" : "call.status.missed");
    case "busy":
      return call.error || t("call.status.busy");
    case "disconnected":
      return t("call.status.disconnected");
    case "failed":
      return call.error || t("call.status.failed");
    case "unavailable":
      return call.error || t("call.error.generic");
    case "ended":
      return t("call.status.ended");
    default:
      return "";
  }
}

function ControlButton({
  label,
  onClick,
  active = true,
  danger = false,
  children,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={danger ? undefined : !active}
      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
        danger
          ? "bg-red-600 hover:bg-red-700 text-white"
          : active
            ? "bg-white/15 hover:bg-white/25 text-white"
            : "bg-white text-slate-900 hover:bg-white/90"
      }`}
    >
      {children}
    </button>
  );
}

// ── Incoming call card (any dashboard page)
function IncomingCall({ call }: { call: ActiveCall }) {
  const { t } = useLanguage();
  const { acceptCall, rejectCall } = useCall();
  const status = useStatusText(call);
  const isVideo = call.media === "video";

  return (
    <div
      role="alertdialog"
      aria-labelledby="incoming-call-name"
      aria-describedby="incoming-call-status"
      className="theme-fixed fixed z-[70] inset-x-3 top-3 sm:inset-x-auto sm:right-5 sm:top-20 sm:w-[360px] rounded-2xl bg-slate-900 text-white shadow-2xl shadow-slate-900/40 p-4"
    >
      <div className="flex items-center gap-3">
        <div className="relative shrink-0">
          <span className="absolute inset-0 rounded-full bg-emerald-400/40 animate-ping" aria-hidden="true" />
          <ChatAvatar name={call.peer.name} image={call.peer.profileImage} size="md" />
        </div>
        <div className="min-w-0 flex-1">
          <p id="incoming-call-name" className="font-semibold truncate flex items-center gap-1">
            {call.peer.name}
            {call.peer.role === "ngo" && call.peer.isVerified && (
              <BadgeCheck size={14} className="text-emerald-400 shrink-0" aria-label={t("chat.verified")} />
            )}
          </p>
          <p id="incoming-call-status" className="text-xs text-white/70 flex items-center gap-1">
            {isVideo ? <Video size={12} /> : <PhoneIncoming size={12} />}
            {status}
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={rejectCall}
          className="flex items-center justify-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 py-2.5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <PhoneOff size={16} /> {t("call.reject")}
        </button>
        <button
          type="button"
          onClick={acceptCall}
          autoFocus
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          {isVideo ? <Video size={16} /> : <Phone size={16} />} {t("call.accept")}
        </button>
      </div>
    </div>
  );
}

// ── Calling / in-call / final-state screen
function CallScreen({ call }: { call: ActiveCall }) {
  const { t } = useLanguage();
  const {
    localStream,
    remoteStream,
    micOn,
    camOn,
    remoteMicOn,
    remoteCamOn,
    hasLocalVideo,
    hangUp,
    toggleMic,
    toggleCam,
    dismiss,
  } = useCall();
  const status = useStatusText(call);
  const terminal = isTerminal(call.status);
  const isVideo = call.media === "video";
  const live = call.status === "connected" || call.status === "reconnecting";

  const remoteHasVideo = !!remoteStream?.getVideoTracks().length;
  const showRemoteVideo = isVideo && live && remoteHasVideo && remoteCamOn;
  const showLocalVideo = !terminal && hasLocalVideo && camOn;

  // Escape hangs up only on the final screen (closing it); never mid-call
  useEffect(() => {
    if (!terminal) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dismiss();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [terminal, dismiss]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("call.with", { name: call.peer.name })}
      className="theme-fixed fixed inset-0 z-[70] bg-slate-950/90 backdrop-blur-sm flex items-center justify-center md:p-6"
    >
      <div className="relative w-full h-full md:h-auto md:max-h-[90vh] md:max-w-4xl md:aspect-video md:rounded-3xl overflow-hidden bg-gradient-to-b from-slate-800 to-slate-950 text-white shadow-2xl">
        {/* Remote audio always plays, even when their video is hidden */}
        <MediaElement kind="audio" stream={remoteStream} />

        {showRemoteVideo ? (
          <MediaElement
            kind="video"
            stream={remoteStream}
            muted
            className="absolute inset-0 w-full h-full object-cover bg-black"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
            <div className={`relative ${!terminal && !live ? "animate-pulse" : ""}`}>
              <div className="rounded-full ring-4 ring-white/10 p-1">
                <ChatAvatar name={call.peer.name} image={call.peer.profileImage} size="lg" />
              </div>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-semibold flex items-center justify-center gap-1.5">
                {call.peer.name}
                {call.peer.role === "ngo" && call.peer.isVerified && (
                  <BadgeCheck size={20} className="text-emerald-400" aria-label={t("chat.verified")} />
                )}
              </p>
              <p className="mt-1 text-sm text-white/70" role="status" aria-live="polite">
                {call.status === "connected" && call.connectedAt ? (
                  <Duration since={call.connectedAt} />
                ) : (
                  status
                )}
              </p>
              {isVideo && live && !remoteCamOn && (
                <p className="mt-2 inline-flex items-center gap-1 text-xs text-white/60">
                  <VideoOff size={12} /> {t("call.remoteCameraOff")}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Top bar over remote video: name + timer/status */}
        {showRemoteVideo && (
          <div className="absolute top-0 inset-x-0 p-4 bg-gradient-to-b from-black/60 to-transparent">
            <p className="font-semibold">{call.peer.name}</p>
            <p className="text-xs text-white/80" role="status" aria-live="polite">
              {call.status === "connected" && call.connectedAt ? <Duration since={call.connectedAt} /> : status}
            </p>
          </div>
        )}

        {live && !remoteMicOn && (
          <span className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-xs">
            <MicOff size={12} /> {t("call.remoteMuted")}
          </span>
        )}

        {call.status === "reconnecting" && (
          <span className="absolute top-14 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-amber-500/90 text-slate-900 px-3 py-1 text-xs font-medium">
            <WifiOff size={12} /> {t("call.status.reconnecting")}
          </span>
        )}

        {/* Self view */}
        {showLocalVideo && (
          <div className="absolute right-3 bottom-24 sm:right-4 sm:bottom-24 w-24 sm:w-40 aspect-[3/4] sm:aspect-video rounded-xl overflow-hidden border border-white/20 shadow-lg bg-black">
            <MediaElement
              kind="video"
              stream={localStream}
              muted
              className="w-full h-full object-cover -scale-x-100"
            />
          </div>
        )}

        {/* Controls */}
        <div className="absolute bottom-0 inset-x-0 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6 bg-gradient-to-t from-black/60 to-transparent flex items-center justify-center gap-3 sm:gap-4">
          {terminal ? (
            <ControlButton label={t("call.close")} onClick={dismiss}>
              <X size={22} />
            </ControlButton>
          ) : (
            <>
              <ControlButton
                label={micOn ? t("call.mute") : t("call.unmute")}
                onClick={toggleMic}
                active={micOn}
              >
                {micOn ? <Mic size={22} /> : <MicOff size={22} />}
              </ControlButton>
              {isVideo && (
                <ControlButton
                  label={camOn ? t("call.cameraOff") : t("call.cameraOn")}
                  onClick={toggleCam}
                  active={camOn && hasLocalVideo}
                >
                  {camOn && hasLocalVideo ? <Video size={22} /> : <VideoOff size={22} />}
                </ControlButton>
              )}
              <ControlButton label={t("call.end")} onClick={hangUp} danger>
                <PhoneOff size={22} />
              </ControlButton>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CallOverlay() {
  const { call } = useCall();
  if (!call) return null;
  return call.status === "incoming" ? <IncomingCall call={call} /> : <CallScreen call={call} />;
}
