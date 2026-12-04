import { AppWindowIcon, SearchIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Separator } from "@/components/ui/separator";
import { LanguageSelect } from "./language-select";

const FAKE_USER = { name: "Tevrat Gündoğdu", initials: "TG" };

type HeaderProps = { onSearch: () => void };

export const Header = ({ onSearch }: HeaderProps) => {
  const { t } = useTranslation();

  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b px-4">
      <div className="flex items-center gap-2 font-semibold">
        <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <AppWindowIcon className="size-4" />
        </span>
        react-web-windows
      </div>

      <Button
        variant="outline"
        className="mx-auto w-full max-w-md justify-start text-muted-foreground"
        onClick={onSearch}
      >
        <SearchIcon />
        {t("header.search")}
        <Kbd className="ml-auto">Ctrl K</Kbd>
      </Button>

      <div className="flex items-center gap-3">
        <LanguageSelect />
        <Separator orientation="vertical" className="h-6!" />
        <div className="flex items-center gap-2">
          <div className="text-right leading-tight">
            <div className="text-sm font-medium">{FAKE_USER.name}</div>
            <div className="text-xs text-muted-foreground">{t("header.userRole")}</div>
          </div>
          <Avatar>
            <AvatarFallback>{FAKE_USER.initials}</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
};
