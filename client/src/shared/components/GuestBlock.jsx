import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../../api/firebase";
import { useTheme } from "../theme/ThemeContext";

export default function GuestBlock() {
  const { t } = useTheme();
  const navigate = useNavigate();
  return (
    <div style={{ paddingTop: 48, textAlign: "center" }}>
      <div
        style={{
          width: 60,
          height: 60,
          borderRadius: 20,
          margin: "0 auto 18px",
          background: t.raised,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Lock size={26} color={t.sub} />
      </div>
      <div style={{ color: t.text, fontSize: 17, fontWeight: 700 }}>Нужен аккаунт</div>
      <div style={{ color: t.sub, fontSize: 14, lineHeight: 1.5, marginTop: 8, padding: "0 24px" }}>
        В гостевом режиме нельзя создавать конспекты и тесты. Зарегистрируйся — это бесплатно.
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center", marginTop: 24 }}>
        <button
          className="press"
          onClick={async () => {
            await signOut(auth).catch(() => {});
            navigate("/login");
          }}
          style={{
            padding: "14px 28px",
            borderRadius: 999,
            border: "none",
            background: t.invBg,
            color: t.inv,
            fontSize: 15,
            fontWeight: 600,
            fontFamily: "inherit",
            cursor: "pointer",
            minWidth: 220,
          }}
        >
          Создать аккаунт
        </button>
        <button
          className="press"
          onClick={() => navigate("/library")}
          style={{
            padding: "12px 24px",
            borderRadius: 999,
            border: "none",
            background: "transparent",
            color: t.sub,
            fontSize: 14,
            fontWeight: 600,
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          Поролистать библиотеку
        </button>
      </div>
    </div>
  );
}
