import { createContext, useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Landscape,
  PaperDialog,
  ProviderActions,
  Text,
  type SignInProvider,
} from "../design-system";

export const SignInContext = createContext<{
  status: "loading" | "ready" | "failed";
  start: (provider: SignInProvider) => void;
  retry: () => void;
}>({
  status: "loading",
  start: () => {},
  retry: () => {},
});

export function SignInOptions() {
  const { t } = useTranslation();
  const { status, start, retry } = useContext(SignInContext);
  const [offline, setOffline] = useState(false);

  if (status === "loading") return <Text role="status">{t("ui.loading")}</Text>;
  return (
    <>
      {status === "failed" ? (
        <Text tone="error" role="alert">
          {t("ui.signInUnavailable")}
        </Text>
      ) : (
        <ProviderActions
          label={(provider) => t("ui.provider", { provider })}
          onSelect={(provider) => {
            const disconnected = !navigator.onLine;
            setOffline(disconnected);
            if (!disconnected) start(provider);
          }}
        />
      )}
      {status === "failed" && (
        <Button onClick={retry}>{t("ui.retrySession")}</Button>
      )}
      {status === "ready" && offline && (
        <Text tone="error" role="alert">
          {t("ui.signInOffline")}
        </Text>
      )}
    </>
  );
}

export function SignInDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  return (
    <PaperDialog
      open={open}
      onClose={onClose}
      title={t("navbar.signin")}
      description={t("ui.signInHistory")}
      closeLabel={t("ui.close")}
      decoration={<Landscape scene="plum" />}
    >
      <SignInOptions />
    </PaperDialog>
  );
}
