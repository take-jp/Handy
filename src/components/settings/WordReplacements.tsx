// 2026-10-02 rev.1 - 「読み→表記」置換辞書の設定 UI を追加
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useSettings } from "../../hooks/useSettings";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { SettingContainer } from "../ui/SettingContainer";

interface WordReplacementsProps {
  descriptionMode?: "inline" | "tooltip";
  grouped?: boolean;
}

const MAX_LENGTH = 50;

export const WordReplacements: React.FC<WordReplacementsProps> = React.memo(
  ({ descriptionMode = "tooltip", grouped = false }) => {
    const { t } = useTranslation();
    const { getSetting, updateSetting, isUpdating } = useSettings();
    const [newFrom, setNewFrom] = useState("");
    const [newTo, setNewTo] = useState("");
    const replacements = getSetting("word_replacements") || [];
    const from = newFrom.trim();
    const to = newTo.trim();
    const canAdd =
      from.length > 0 &&
      from.length <= MAX_LENGTH &&
      to.length <= MAX_LENGTH &&
      !isUpdating("word_replacements");

    const handleAdd = () => {
      if (!canAdd) return;
      if (replacements.some((rule) => rule.from === from)) {
        toast.error(
          t("settings.advanced.wordReplacements.duplicate", { from }),
        );
        return;
      }
      updateSetting("word_replacements", [...replacements, { from, to }]);
      setNewFrom("");
      setNewTo("");
    };

    const handleRemove = (target: string) => {
      updateSetting(
        "word_replacements",
        replacements.filter((rule) => rule.from !== target),
      );
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleAdd();
      }
    };

    return (
      <>
        <SettingContainer
          title={t("settings.advanced.wordReplacements.title")}
          description={t("settings.advanced.wordReplacements.description")}
          descriptionMode={descriptionMode}
          grouped={grouped}
        >
          <div className="flex items-center gap-2">
            <Input
              type="text"
              className="max-w-28"
              value={newFrom}
              onChange={(e) => setNewFrom(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t(
                "settings.advanced.wordReplacements.fromPlaceholder",
              )}
              variant="compact"
              disabled={isUpdating("word_replacements")}
            />
            <span aria-hidden="true">→</span>
            <Input
              type="text"
              className="max-w-28"
              value={newTo}
              onChange={(e) => setNewTo(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t(
                "settings.advanced.wordReplacements.toPlaceholder",
              )}
              variant="compact"
              disabled={isUpdating("word_replacements")}
            />
            <Button
              onClick={handleAdd}
              disabled={!canAdd}
              variant="primary"
              size="md"
            >
              {t("settings.advanced.wordReplacements.add")}
            </Button>
          </div>
        </SettingContainer>
        {replacements.length > 0 && (
          <div
            className={`px-4 p-2 ${grouped ? "" : "rounded-lg border border-mid-gray/20"} flex flex-wrap gap-1`}
          >
            {replacements.map((rule) => (
              <Button
                key={rule.from}
                onClick={() => handleRemove(rule.from)}
                disabled={isUpdating("word_replacements")}
                variant="secondary"
                size="sm"
                className="inline-flex items-center gap-1 cursor-pointer"
                aria-label={t("settings.advanced.wordReplacements.remove", {
                  from: rule.from,
                  to: rule.to,
                })}
              >
                <span>
                  {rule.from} → {rule.to}
                </span>
                <svg
                  className="w-3 h-3"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </Button>
            ))}
          </div>
        )}
      </>
    );
  },
);
