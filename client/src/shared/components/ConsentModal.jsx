import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import Modal from "./Modal";
import { useTheme } from "../theme/ThemeContext";

export default function ConsentModal({ onAccept, onDecline, readTerms, readPrivacy, readCookies }) {
  const { t } = useTheme();
  const navigate = useNavigate();
  const allRead = readTerms && readPrivacy && readCookies;
  const docBtn = {
    display: "flex",
    alignItems: "center",
    width: "100%",
    padding: "12px 16px",
    borderRadius: 14,
    border: `1px solid ${t.border}`,
    background: t.raised,
    color: t.text,
    fontSize: 14,
    fontWeight: 600,
    fontFamily: "inherit",
    cursor: "pointer",
    textAlign: "left",
  };
  const readBadge = {
    width: 22,
    height: 22,
    borderRadius: 999,
    background: t.invBg,
    color: t.inv,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: "auto",
    flexShrink: 0,
  };
  const docItem = (label, path, read) => (
    <button className="press" onClick={() => navigate(path)} style={{ ...docBtn }}>
      {label}
      {read && (
        <span style={readBadge}>
          <Check size={14} strokeWidth={3} />
        </span>
      )}
    </button>
  );
  return (
    <Modal
      open
      onClose={() => {}}
      allowClose={() => false}
      maxWidth={360}
      radius={24}
      pad="26px 22px 20px"
      zIndex={150}
      backdrop="rgba(0,0,0,0.5)"
      backdropPad="0 24px"
    >
      <div style={{ color: t.text, fontSize: 21, fontWeight: 700 }}>Добро пожаловать</div>
      <div style={{ color: t.sub, fontSize: 14, lineHeight: 1.45, marginTop: 10 }}>
        Чтобы согласиться, прочитай все документы до конца.
      </div>
      <div style={{ margin: "18px 0" }}>
        {docItem("Условия использования", "/terms", readTerms)}
        <div style={{ marginTop: 8 }}>{docItem("Политика конфиденциальности", "/privacy", readPrivacy)}</div>
        <div style={{ marginTop: 8 }}>{docItem("Политика cookies", "/cookies", readCookies)}</div>
      </div>
      <button
        className="press"
        onClick={onAccept}
        disabled={!allRead}
        style={{
          width: "100%",
          padding: "14px 0",
          borderRadius: 999,
          border: "none",
          background: t.invBg,
          color: t.inv,
          fontSize: 15,
          fontWeight: 600,
          fontFamily: "inherit",
          cursor: allRead ? "pointer" : "default",
          opacity: allRead ? 1 : 0.4,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        Принимаю
        {allRead && <Check size={16} strokeWidth={3} />}
      </button>
      <button
        className="press"
        onClick={onDecline}
        style={{
          width: "100%",
          marginTop: 6,
          padding: "10px 0",
          borderRadius: 999,
          border: "none",
          background: "transparent",
          color: t.danger,
          fontSize: 14,
          fontWeight: 600,
          fontFamily: "inherit",
          cursor: "pointer",
        }}
      >
        Отклонить и удалить аккаунт
      </button>
    </Modal>
  );
}
