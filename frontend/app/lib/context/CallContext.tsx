"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";
import { toast } from "react-toastify";
import { useChat } from "@/app/lib/context/ChatContext";
import { useLanguage } from "@/app/contexts/LanguageContext";
import "@/app/contexts/translations/chat";
import { playTone } from "@/app/lib/call/tones";
import type { ChatParticipant, Conversation, SocketAck } from "@/app/lib/api/chat.api";
import type {
  CallAcceptAck,
  CallEndedEvent,
  CallIdEvent,
  CallIncomingEvent,
  CallMedia,
  CallSignal,
  CallSignalEvent,
  CallStartAck,
} from "@/app/lib/api/call.api";
import CallOverlay from "@/app/components/call/CallOverlay";

export type CallStatus =
  | "calling" // placing the call; the callee has no open connection yet
  | "ringing" // the callee's device is ringing
  | "incoming" // someone is calling us
  | "connecting" // answered; WebRTC is connecting
  | "connected"
  | "reconnecting" // media path dropped; trying to recover
  | "rejected"
  | "missed"
  | "busy"
  | "ended"
  | "disconnected"
  | "failed"
  | "unavailable";

export type ActiveCall = {
  callId: string | null; // null until the server has accepted call:start
  conversationId: string;
  media: CallMedia;
  direction: "outgoing" | "incoming";
  peer: ChatParticipant;
  status: CallStatus;
  connectedAt: number | null;
  error?: string;
};

const TERMINAL: CallStatus[] = [
  "rejected",
  "missed",
  "busy",
  "ended",
  "disconnected",
  "failed",
  "unavailable",
];
export const isTerminal = (status: CallStatus) => TERMINAL.includes(status);

// After answering, give WebRTC this long to connect
const CONNECT_TIMEOUT_MS = 30_000;
// A dropped media path may recover (network switch); end it after this
const RECONNECT_GRACE_MS = 15_000;
// How long the final state ("Call ended", "No answer"…) stays on screen
const DISMISS_AFTER_MS = 3_000;

class CallError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

interface CallContextProps {
  call: ActiveCall | null;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  micOn: boolean;
  camOn: boolean;
  remoteMicOn: boolean;
  remoteCamOn: boolean;
  hasLocalVideo: boolean;
  startCall: (conversation: Conversation, media: CallMedia) => void;
  acceptCall: () => void;
  rejectCall: () => void;
  hangUp: () => void;
  toggleMic: () => void;
  toggleCam: () => void;
  dismiss: () => void;
}

const CallContext = createContext<CallContextProps | undefined>(undefined);

/**
 * One-to-one audio/video calls between a donor and an NGO.
 *
 * Signalling (offer/answer/ICE candidates) goes over the existing chat
 * Socket.IO connection; audio and video flow peer-to-peer over WebRTC.
 * The caller always creates the offer; the callee answers. Mounted inside
 * ChatProvider in the donor and NGO layouts, so calls can ring on any
 * dashboard page.
 */
export const CallProvider = ({ children }: { children: ReactNode }) => {
  const { socket, connected } = useChat();
  const { t } = useLanguage();

  const [call, setCall] = useState<ActiveCall | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [remoteState, setRemoteState] = useState({ micOn: true, camOn: true });

  // Live mirrors for socket / WebRTC callbacks, which outlive renders
  const callRef = useRef<ActiveCall | null>(null);
  const socketRef = useRef(socket);
  const tRef = useRef(t);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localRef = useRef<MediaStream | null>(null);
  const iceServersRef = useRef<RTCIceServer[]>([]);
  const pendingCandidates = useRef<RTCIceCandidateInit[]>([]);
  const queuedSignals = useRef<CallSignal[]>([]);
  const signalChain = useRef<Promise<void>>(Promise.resolve());
  const stopToneRef = useRef<(() => void) | null>(null);
  const restartTried = useRef(false);
  const mediaRef = useRef({ micOn: true, camOn: true });
  const timers = useRef<{
    connect?: ReturnType<typeof setTimeout>;
    reconnect?: ReturnType<typeof setTimeout>;
    dismiss?: ReturnType<typeof setTimeout>;
  }>({});

  useEffect(() => {
    socketRef.current = socket;
    tRef.current = t;
  });

  // ── State helpers
  const update = useCallback((next: ActiveCall | null) => {
    callRef.current = next;
    setCall(next);
  }, []);

  const patch = useCallback(
    (changes: Partial<ActiveCall>) => {
      if (callRef.current) update({ ...callRef.current, ...changes });
    },
    [update],
  );

  const stopTone = () => {
    stopToneRef.current?.();
    stopToneRef.current = null;
  };

  // ── Socket helpers
  const request = <T,>(event: string, payload: unknown): Promise<T> =>
    new Promise((resolve, reject) => {
      const s = socketRef.current;
      if (!s || !s.connected) {
        reject(new CallError(0, tRef.current("call.error.offline")));
        return;
      }
      s.timeout(10_000).emit(event, payload, (err: Error | null, ack: SocketAck<T>) => {
        if (err) reject(new CallError(0, tRef.current("call.error.offline")));
        else if (ack?.ok) resolve(ack.data);
        else reject(new CallError(ack?.status ?? 0, ack?.error ?? tRef.current("call.error.generic")));
      });
    });

  const sendSignal = (signal: CallSignal) => {
    const callId = callRef.current?.callId;
    if (!callId) return;
    socketRef.current?.emit("call:signal", { callId, signal }, (ack: SocketAck<unknown>) => {
      if (ack && !ack.ok) console.warn(`Call signal "${signal.type}" rejected:`, ack.error);
    });
  };

  const sendMediaState = () =>
    sendSignal({ type: "state", micOn: mediaRef.current.micOn, camOn: mediaRef.current.camOn });

  // ── Teardown: stop every track and timer, close the connection
  const teardown = useCallback(() => {
    stopTone();
    clearTimeout(timers.current.connect);
    clearTimeout(timers.current.reconnect);
    const pc = pcRef.current;
    if (pc) {
      pc.ontrack = null;
      pc.onicecandidate = null;
      pc.onconnectionstatechange = null;
      pc.close();
    }
    pcRef.current = null;
    localRef.current?.getTracks().forEach((track) => track.stop());
    localRef.current = null;
    pendingCandidates.current = [];
    queuedSignals.current = [];
    restartTried.current = false;
    setLocalStream(null);
    setRemoteStream(null);
    setRemoteState({ micOn: true, camOn: true });
  }, []);

  // End locally and show the final state for a moment
  const finish = useCallback(
    (status: CallStatus, error?: string) => {
      teardown();
      if (!callRef.current) return;
      patch({ status, error });
      clearTimeout(timers.current.dismiss);
      timers.current.dismiss = setTimeout(() => update(null), DISMISS_AFTER_MS);
    },
    [teardown, patch, update],
  );

  const dismiss = useCallback(() => {
    clearTimeout(timers.current.dismiss);
    teardown();
    update(null);
  }, [teardown, update]);

  // ── Media
  const getMedia = async (media: CallMedia): Promise<{ stream: MediaStream; video: boolean }> => {
    const tr = tRef.current;
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      // Also the case on plain http:// (getUserMedia needs a secure context)
      throw new CallError(0, tr("call.error.unsupported"));
    }
    const audio = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio,
        video:
          media === "video"
            ? { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" }
            : false,
      });
      return { stream, video: media === "video" };
    } catch (err) {
      const name = (err as DOMException)?.name;
      // No usable camera: carry on with audio only
      if (media === "video" && ["NotFoundError", "NotReadableError", "OverconstrainedError"].includes(name)) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio });
          toast.info(tr("call.error.noCamera"));
          return { stream, video: false };
        } catch {
          // fall through to the generic mapping below
        }
      }
      if (name === "NotAllowedError" || name === "SecurityError") {
        throw new CallError(0, tr(media === "video" ? "call.error.permissionVideo" : "call.error.permission"));
      }
      if (name === "NotFoundError") throw new CallError(0, tr("call.error.noMic"));
      if (name === "NotReadableError") throw new CallError(0, tr("call.error.deviceBusy"));
      throw new CallError(0, tr("call.error.media"));
    }
  };

  const adoptLocalStream = (stream: MediaStream, video: boolean) => {
    localRef.current = stream;
    setLocalStream(stream);
    mediaRef.current = { micOn: true, camOn: video };
    setMicOn(true);
    setCamOn(video);
  };

  // ── WebRTC
  const restartIce = async () => {
    const pc = pcRef.current;
    if (!pc || restartTried.current || callRef.current?.direction !== "outgoing") return;
    restartTried.current = true;
    try {
      const offer = await pc.createOffer({ iceRestart: true });
      await pc.setLocalDescription(offer);
      sendSignal({ type: "offer", sdp: offer.sdp! });
    } catch {
      // The grace timer ends the call if this doesn't recover
    }
  };

  const onConnectionState = (pc: RTCPeerConnection) => {
    if (pcRef.current !== pc || !callRef.current) return;
    const state = pc.connectionState;

    if (state === "connected") {
      clearTimeout(timers.current.connect);
      clearTimeout(timers.current.reconnect);
      restartTried.current = false;
      patch({
        status: "connected",
        connectedAt: callRef.current.connectedAt ?? Date.now(),
      });
      sendMediaState();
    } else if (state === "disconnected") {
      patch({ status: "reconnecting" });
      clearTimeout(timers.current.reconnect);
      timers.current.reconnect = setTimeout(() => {
        if (pcRef.current?.connectionState !== "connected") {
          socketRef.current?.emit("call:end", { callId: callRef.current?.callId });
          finish("disconnected");
        }
      }, RECONNECT_GRACE_MS);
      restartIce();
    } else if (state === "failed") {
      if (callRef.current.direction === "outgoing" && !restartTried.current) {
        patch({ status: "reconnecting" });
        restartIce();
      } else {
        socketRef.current?.emit("call:end", { callId: callRef.current.callId });
        finish("failed", tRef.current("call.error.network"));
      }
    }
  };

  const flushCandidates = async (pc: RTCPeerConnection) => {
    const queued = pendingCandidates.current;
    pendingCandidates.current = [];
    for (const candidate of queued) {
      await pc.addIceCandidate(candidate).catch(() => undefined);
    }
  };

  const handleSignal = async (signal: CallSignal) => {
    const pc = pcRef.current;
    if (!pc) {
      queuedSignals.current.push(signal);
      return;
    }
    switch (signal.type) {
      case "offer": {
        await pc.setRemoteDescription({ type: "offer", sdp: signal.sdp });
        await flushCandidates(pc);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        sendSignal({ type: "answer", sdp: answer.sdp! });
        break;
      }
      case "answer":
        if (pc.signalingState === "have-local-offer") {
          await pc.setRemoteDescription({ type: "answer", sdp: signal.sdp });
          await flushCandidates(pc);
        }
        break;
      case "candidate":
        if (pc.remoteDescription) await pc.addIceCandidate(signal.candidate).catch(() => undefined);
        else pendingCandidates.current.push(signal.candidate);
        break;
      case "state":
        setRemoteState({ micOn: signal.micOn, camOn: signal.camOn });
        break;
    }
  };

  // Signals are applied strictly in order (an ICE candidate must not race
  // ahead of the description it belongs to)
  const enqueueSignal = (signal: CallSignal) => {
    signalChain.current = signalChain.current
      .then(() => handleSignal(signal))
      .catch((err) => console.error("Call signalling failed:", err));
  };

  const createPeer = () => {
    const pc = new RTCPeerConnection({ iceServers: iceServersRef.current });
    const stream = localRef.current;
    stream?.getTracks().forEach((track) => pc.addTrack(track, stream));

    pc.ontrack = (event) => {
      const [remote] = event.streams;
      setRemoteStream(new MediaStream(remote ? remote.getTracks() : [event.track]));
    };
    pc.onicecandidate = (event) => {
      if (event.candidate) sendSignal({ type: "candidate", candidate: event.candidate.toJSON() });
    };
    pc.onconnectionstatechange = () => onConnectionState(pc);
    pcRef.current = pc;

    clearTimeout(timers.current.connect);
    timers.current.connect = setTimeout(() => {
      if (pcRef.current === pc && pc.connectionState !== "connected") {
        socketRef.current?.emit("call:end", { callId: callRef.current?.callId });
        finish("failed", tRef.current("call.error.network"));
      }
    }, CONNECT_TIMEOUT_MS);

    // Anything that arrived before the connection existed
    const queued = queuedSignals.current;
    queuedSignals.current = [];
    queued.forEach(enqueueSignal);
    return pc;
  };

  // ── Actions
  const startCall = (conversation: Conversation, media: CallMedia) => {
    if (callRef.current && !isTerminal(callRef.current.status)) return;
    if (!socketRef.current?.connected) {
      toast.error(tRef.current("call.error.offline"));
      return;
    }
    clearTimeout(timers.current.dismiss);
    teardown();
    setRemoteState({ micOn: true, camOn: true });
    update({
      callId: null,
      conversationId: conversation._id,
      media,
      direction: "outgoing",
      peer: conversation.participant,
      status: "calling",
      connectedAt: null,
    });

    (async () => {
      const isStillPlacing = () =>
        callRef.current?.conversationId === conversation._id &&
        callRef.current.direction === "outgoing" &&
        callRef.current.status === "calling";
      try {
        const { stream, video } = await getMedia(media);
        if (!isStillPlacing()) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        adoptLocalStream(stream, video);

        const ack = await request<CallStartAck>("call:start", {
          conversationId: conversation._id,
          media,
        });
        if (!isStillPlacing()) {
          // Hung up while the request was in flight
          socketRef.current?.emit("call:end", { callId: ack.callId });
          return;
        }
        iceServersRef.current = ack.iceServers;
        patch({ callId: ack.callId, status: ack.calleeOnline ? "ringing" : "calling" });
        stopToneRef.current = playTone("ringback");
      } catch (err) {
        if (!isStillPlacing()) return;
        const error = err instanceof CallError ? err : new CallError(0, tRef.current("call.error.generic"));
        if (error.status === 409) finish("busy", error.message);
        else finish("unavailable", error.message);
      }
    })();
  };

  const acceptCall = () => {
    const current = callRef.current;
    if (!current || current.status !== "incoming" || !current.callId) return;
    const { callId, media } = current;
    stopTone();
    patch({ status: "connecting" });

    (async () => {
      let stream: MediaStream | null = null;
      try {
        const result = await getMedia(media);
        stream = result.stream;
        if (callRef.current?.callId !== callId) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        adoptLocalStream(stream, result.video);
        const ack = await request<CallAcceptAck>("call:accept", { callId });
        if (callRef.current?.callId !== callId) return;
        iceServersRef.current = ack.iceServers;
        createPeer();
      } catch (err) {
        if (callRef.current?.callId !== callId) return;
        // Couldn't answer (no permission, device busy, call gone): decline so
        // the caller isn't left waiting
        socketRef.current?.emit("call:reject", { callId });
        const message = err instanceof CallError ? err.message : tRef.current("call.error.generic");
        toast.error(message);
        finish("failed", message);
      }
    })();
  };

  const rejectCall = () => {
    const current = callRef.current;
    if (!current || current.status !== "incoming") return;
    if (current.callId) socketRef.current?.emit("call:reject", { callId: current.callId });
    dismiss();
  };

  const hangUp = () => {
    const current = callRef.current;
    if (!current) return;
    if (isTerminal(current.status)) {
      dismiss();
      return;
    }
    if (current.status === "incoming") {
      rejectCall();
      return;
    }
    if (current.callId) socketRef.current?.emit("call:end", { callId: current.callId });
    finish("ended");
  };

  const toggleMic = () => {
    const tracks = localRef.current?.getAudioTracks() ?? [];
    if (!tracks.length) return;
    const next = !mediaRef.current.micOn;
    tracks.forEach((track) => (track.enabled = next));
    mediaRef.current = { ...mediaRef.current, micOn: next };
    setMicOn(next);
    sendMediaState();
  };

  const toggleCam = () => {
    const tracks = localRef.current?.getVideoTracks() ?? [];
    if (!tracks.length) {
      toast.info(tRef.current("call.error.noCamera"));
      return;
    }
    const next = !mediaRef.current.camOn;
    tracks.forEach((track) => (track.enabled = next));
    mediaRef.current = { ...mediaRef.current, camOn: next };
    setCamOn(next);
    sendMediaState();
  };

  // ── Server events
  useEffect(() => {
    if (!socket) return;

    const isCurrent = (callId: string) => callRef.current?.callId === callId;

    const onIncoming = (event: CallIncomingEvent) => {
      // Already ringing for this call, or busy here (the server normally
      // prevents the latter)
      if (callRef.current && !isTerminal(callRef.current.status)) return;
      clearTimeout(timers.current.dismiss);
      teardown();
      update({
        callId: event.callId,
        conversationId: event.conversationId,
        media: event.media,
        direction: "incoming",
        peer: event.from,
        status: "incoming",
        connectedAt: null,
      });
      stopToneRef.current = playTone("ringtone");
    };

    const onAccepted = async ({ callId }: CallIdEvent) => {
      if (!isCurrent(callId) || callRef.current?.direction !== "outgoing") return;
      stopTone();
      patch({ status: "connecting" });
      try {
        const pc = createPeer();
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        sendSignal({ type: "offer", sdp: offer.sdp! });
      } catch {
        socketRef.current?.emit("call:end", { callId });
        finish("failed", tRef.current("call.error.network"));
      }
    };

    // The callee came online after we started calling
    const onRinging = ({ callId }: CallIdEvent) => {
      if (isCurrent(callId) && callRef.current?.status === "calling") patch({ status: "ringing" });
    };

    const onRejected = ({ callId }: CallIdEvent) => {
      if (isCurrent(callId)) finish("rejected");
    };

    const onMissed = ({ callId }: CallIdEvent) => {
      if (isCurrent(callId)) finish("missed");
    };

    const onEnded = ({ callId, reason }: CallEndedEvent) => {
      if (!isCurrent(callId)) return;
      // Answered or declined on another of our tabs/devices: just stop ringing
      if (reason === "answered_elsewhere" || reason === "rejected_elsewhere") dismiss();
      else finish(reason === "disconnected" ? "disconnected" : "ended");
    };

    const onSignal = ({ callId, signal }: CallSignalEvent) => {
      if (isCurrent(callId)) enqueueSignal(signal);
    };

    // Once listening (and after every reconnect), ask whether a call is
    // already ringing for us — e.g. it started while this page was loading
    const sync = () => socket.emit("call:sync", {});

    socket.on("call:incoming", onIncoming);
    socket.on("call:ringing", onRinging);
    socket.on("call:accepted", onAccepted);
    socket.on("call:rejected", onRejected);
    socket.on("call:missed", onMissed);
    socket.on("call:ended", onEnded);
    socket.on("call:signal", onSignal);
    socket.on("connect", sync);
    if (socket.connected) sync();
    return () => {
      socket.off("connect", sync);
      socket.off("call:ringing", onRinging);
      socket.off("call:incoming", onIncoming);
      socket.off("call:accepted", onAccepted);
      socket.off("call:rejected", onRejected);
      socket.off("call:missed", onMissed);
      socket.off("call:ended", onEnded);
      socket.off("call:signal", onSignal);
    };
    // Handlers read live state through refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket]);

  // The server ends calls on a dropped socket, so mirror that locally
  useEffect(() => {
    const current = callRef.current;
    if (!connected && current && !isTerminal(current.status)) {
      finish(current.status === "incoming" ? "missed" : "disconnected");
    }
  }, [connected, finish]);

  // Closing the tab hangs up; unmounting (logout) cleans everything up
  useEffect(() => {
    const onUnload = () => {
      const current = callRef.current;
      if (current?.callId && !isTerminal(current.status)) {
        socketRef.current?.emit(
          current.status === "incoming" ? "call:reject" : "call:end",
          { callId: current.callId },
        );
      }
    };
    window.addEventListener("beforeunload", onUnload);
    const pending = timers.current;
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      onUnload();
      clearTimeout(pending.dismiss);
      teardown();
    };
  }, [teardown]);

  const hasLocalVideo = !!localStream?.getVideoTracks().length;

  return (
    <CallContext.Provider
      value={{
        call,
        localStream,
        remoteStream,
        micOn,
        camOn,
        remoteMicOn: remoteState.micOn,
        remoteCamOn: remoteState.camOn,
        hasLocalVideo,
        startCall,
        acceptCall,
        rejectCall,
        hangUp,
        toggleMic,
        toggleCam,
        dismiss,
      }}
    >
      {children}
      <CallOverlay />
    </CallContext.Provider>
  );
};

export const useCall = () => {
  const context = useContext(CallContext);
  if (context === undefined) {
    throw new Error("useCall must be used within a CallProvider");
  }
  return context;
};
