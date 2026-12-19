import { EASE } from "../theme/theme";

const stagger = (delay) => ({
  animation: `fadeUp 500ms ${EASE} both`,
  animationDelay: `${delay}ms`,
});

export function SplashScreen({ t, title, sub }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 300,
        background: t.bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        padding: "0 32px",
        textAlign: "center",
      }}
    >
      <img
        src="/favicon.png"
        alt="Зубрилка"
        width={72}
        height={72}
        style={{
          width: 72,
          height: 72,
          borderRadius: 20,
          objectFit: "cover",
          marginBottom: 20,
          display: "block",
        }}
      />
      <div style={{ color: t.text, fontSize: 21, fontWeight: 700, letterSpacing: "-0.02em" }}>
        {title}
      </div>
      <div style={{ color: t.sub, fontSize: 14, lineHeight: 1.5, marginTop: 4 }}>
        {sub}
      </div>
      <div style={{ width: 24, height: 24, marginTop: 24 }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 999,
            border: `2.5px solid ${t.border}`,
            borderTopColor: t.invBg,
            animation: "spin 800ms linear infinite",
          }}
        />
      </div>
    </div>
  );
}

export function BootScreen({ t, userName, bootPhase }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 300,
        background: t.bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        padding: "0 32px",
        textAlign: "center",
        pointerEvents: bootPhase === 1 ? "none" : "auto",
        animation: bootPhase === 1 ? `fadeUpOut 380ms ${EASE} forwards` : undefined,
      }}
    >
      <img
        src="/favicon.png"
        alt="Зубрилка"
        width={72}
        height={72}
        style={{
          width: 72,
          height: 72,
          borderRadius: 20,
          objectFit: "cover",
          marginBottom: 20,
          display: "block",
          animation: `fadeUp 500ms ${EASE} both`,
        }}
      />
      <div style={{ color: t.text, fontSize: 21, fontWeight: 700, letterSpacing: "-0.02em", ...stagger(70) }}>
        {userName ? `Привет, ${userName}!` : "Привет!"}
      </div>
      <div style={{ color: t.sub, fontSize: 14, lineHeight: 1.5, ...stagger(140) }}>
        Собираем твои конспекты и тесты…
      </div>
      <div style={{ width: 24, height: 24, marginTop: 24, ...stagger(210) }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 999,
            border: `2.5px solid ${t.border}`,
            borderTopColor: t.invBg,
            animation: "spin 800ms linear infinite",
          }}
        />
      </div>
    </div>
  );
}
