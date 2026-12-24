# Research: animation domain

## Scope
39 entries covering Disney's 12 principles, timing and easing, keyframes and interpolation, character motion, camera moves, and UI motion design. Sources verified by fetching (Wikipedia, MDN, GSAP, Motion, React Spring, Material Design, Rive, Lottie).

## Key sources used
- Twelve basic principles of animation (Wikipedia) — https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation
- Easing function and cubic-bezier (MDN) — https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/easing-function
- Easing (GSAP docs) — https://gsap.com/docs/v3/Eases/
- Motion (Framer Motion) — https://www.framer.com/motion/
- React Spring — https://www.react-spring.dev/
- Duration and easing (Material Design) — https://material.io/archive/guidelines/motion/duration-easing.html
- Motion overview (Material Design 3) — https://m3.material.io/styles/motion/overview/specs
- Introducing Lottie (Airbnb) — https://airbnb.design/introducing-lottie
- State machine overview (Rive) — https://rive.app/docs/editor/state-machine/state-machine
- Walk cycle (Wikipedia) — https://en.wikipedia.org/wiki/Walk_cycle
- Lip sync (Wikipedia) — https://en.wikipedia.org/wiki/Lip_sync
- Inbetweening (Wikipedia) — https://en.wikipedia.org/wiki/Inbetweening
- Motion blur (Wikipedia) — https://en.wikipedia.org/wiki/Motion_blur
- Parallax scrolling (Wikipedia) — https://en.wikipedia.org/wiki/Parallax_scrolling

## Context-dependent conversion notes
- Easing keywords map to fixed cubic-bezier values; custom curves need x coordinates in [0, 1].
- Spring motion has no fixed duration; interruption is safe and often preferred for interactive UI.
- Frame rate choices (24/30/60 fps) trade smoothness against cost; mixing on twos and ones is normal.
- Parallax and camera shake should respect prefers-reduced-motion to avoid motion sickness.
- Character principles (squash and stretch, arcs, follow-through) apply to UI motion at smaller amplitudes.
- Lottie delivers portable vector animation; Rive adds runtime state machines for interactivity.

## Entries (39)
squash-and-stretch, anticipation, staging, pose-to-pose, straight-ahead-action, follow-through-and-overlapping-action, slow-in-and-slow-out, arcs, secondary-action, timing-and-spacing, exaggeration, solid-drawing, appeal, easing, ease-in, ease-out, ease-in-out, cubic-bezier, spring-animation, bounce, elastic, keyframe, in-between, on-twos, frame-rate, lerp, tween, motion-blur, parallax-scrolling, stagger, camera-shake, walk-cycle, seamless-loop, lip-sync, micro-interaction, kinetic-typography, morphing, lottie, rive.
