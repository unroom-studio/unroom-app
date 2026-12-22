import { useEffect, useRef } from "react";
import { AppState, Animated } from "react-native";
import { useAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import type { GameProps, Progress } from "./GameTypes";

export const duration = (s: number) =>
  [Math.floor(s / 3600), Math.floor(s / 60) % 60, Math.floor(s) % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
const music = {
  night: require("./nightLoop.wav"),
  sugar: require("./sugarLoop.wav"),
  summer: require("./summerLoop.wav"),
};
export function useSession(
  props: GameProps,
  p: Progress,
  theme: keyof typeof music,
  paused: boolean,
) {
  const bg = useAudioPlayer(music[theme]);
  const sounds = {
    tap: useAudioPlayer(require("./switch.wav")),
    find: useAudioPlayer(require("./collect.wav")),
    miss: useAudioPlayer(require("./miss.wav")),
    knock: useAudioPlayer(require("./knock.wav")),
    call: useAudioPlayer(require("./call.wav")),
    step: useAudioPlayer(require("./foot.wav")),
  };
  const shake = useRef(new Animated.Value(0)).current;
  const clock = useRef({
    ms: p.elapsed * 1000,
    since: Date.now(),
    active: AppState.currentState !== "background",
    paused,
    finished: false,
  }).current;
  const latest = useRef({ p, props, sounds });
  latest.current = { p, props, sounds };
  function read() {
    const now = Date.now();
    if (clock.active && !clock.paused && !clock.finished)
      clock.ms += Math.max(0, now - clock.since);
    clock.since = now;
    return clock.ms / 1000;
  }
  function save(state = latest.current.p) {
    if (!clock.finished)
      latest.current.props.save({
        ...state,
        updated: Date.now(),
        elapsed: read(),
      });
  }
  const generation = useRef(0);
  function silence() {
    generation.current++;
    for (const player of Object.values(latest.current.sounds)) player.pause?.();
  }
  useEffect(() => {
    if (!props.sound) silence();
  }, [props.sound]);
  function sync() {
    if (!latest.current.props.music) {
      bg.pause?.();
      return;
    }
    if (clock.active && !clock.paused) {
      bg.loop = true;
      bg.volume = theme === "night" ? 0.22 : 0.34;
      bg.play();
    } else bg.pause();
  }
  useEffect(() => {
    read();
    clock.paused = paused;
    sync();
  }, [paused, props.music]);
  useEffect(() => {
    clock.active = AppState.currentState !== "background";
    const sub = AppState.addEventListener("change", (state) => {
      read();
      clock.active = state === "active";
      sync();
      if (!clock.active) {
        save();
        silence();
      }
    });
    const interval = setInterval(() => {
      if (clock.active && !clock.paused) save();
    }, 15000);
    return () => {
      sub.remove();
      clearInterval(interval);
      clock.active = false;
    };
  }, []);
  function finish(name: string) {
    if (clock.finished) return;
    const elapsed = Math.round(read());
    clock.finished = true;
    props.finish(name, elapsed);
  }
  function cue(key: keyof typeof sounds) {
    if (!clock.active || clock.finished) return;
    const heavy = key === "step" || key === "knock" || key === "miss";
    if (latest.current.props.sound) {
      const sound = sounds[key],
        request = generation.current;
      if (sound.seekTo)
        void sound
          .seekTo(0)
          .then(() => {
            if (
              request === generation.current &&
              latest.current.props.sound &&
              clock.active &&
              !clock.finished
            )
              sound.play();
          })
          .catch(() => {});
    }
    if (latest.current.props.vibration)
      void (
        heavy
          ? Haptics.impactAsync(
              key === "knock"
                ? Haptics.ImpactFeedbackStyle.Heavy
                : Haptics.ImpactFeedbackStyle.Medium,
            )
          : Haptics.selectionAsync()
      ).catch(() => {});
    if (heavy && latest.current.props.motion && Animated.sequence) {
      const distance = key === "knock" ? 7 : key === "step" ? 4 : 2;
      Animated.sequence(
        [distance, -distance * 0.8, 0].map((toValue, i) =>
          Animated.timing(shake, {
            toValue,
            duration: [42, 55, 80][i],
            useNativeDriver: true,
          }),
        ),
      ).start();
    }
  }
  return { save, finish, cue, shake, clock };
}
