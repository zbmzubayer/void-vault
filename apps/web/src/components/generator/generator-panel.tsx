"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { IconEye, IconEyeOff, IconHelpCircle, IconRefresh } from "@tabler/icons-react";

import { cn } from "@/lib/cn";
import {
  DEFAULT_GENERATOR_SETTINGS,
  type GeneratorSettings,
  generatePassphrase,
  generatePassword,
  loadGeneratorSettings,
  type PasswordOptions,
  passphraseEntropyBits,
  passwordEntropyBits,
  type SymbolSet,
  saveGeneratorSettings,
} from "@/lib/generator";
import { useVaultKey } from "@/providers/vault-key-provider";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { toastManager } from "@/components/ui/toast";
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip";
import { CopyButton } from "@/components/vault/copy-button";

import { GeneratorHistory } from "./generator-history";
import { clearGeneratorHistory, recordGeneration } from "./generator-history-store";
import { StrengthMeter } from "./strength-meter";

type GeneratorMode = "password" | "passphrase";

type CharacterClasses = Pick<PasswordOptions, "lowercase" | "uppercase" | "digits" | "symbols">;

const SEPARATOR_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "-", label: "Hyphen (-)" },
  { value: " ", label: "Space ( )" },
  { value: ".", label: "Period (.)" },
  { value: ",", label: "Comma (,)" },
  { value: "", label: "None" },
];

interface GeneratorPanelProps {
  /** When provided, a primary "Use this password" action is shown. */
  onUse?: (value: string) => void;
}

export function GeneratorPanel({ onUse }: GeneratorPanelProps) {
  const defaults = DEFAULT_GENERATOR_SETTINGS;
  const [mode, setMode] = useState<GeneratorMode>(defaults.mode);

  // Password mode. `length` tracks the slider live; `committedLength` drives
  // generation so dragging doesn't regenerate on every tick.
  const [length, setLength] = useState(defaults.length);
  const [committedLength, setCommittedLength] = useState(defaults.length);
  const [classes, setClasses] = useState<CharacterClasses>({
    lowercase: defaults.lowercase,
    uppercase: defaults.uppercase,
    digits: defaults.digits,
    symbols: defaults.symbols,
  });
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(defaults.excludeAmbiguous);
  const [symbolSet, setSymbolSet] = useState<SymbolSet>(defaults.symbolSet);

  // Passphrase mode. Same live/committed split for the word-count slider.
  const [wordCount, setWordCount] = useState(defaults.wordCount);
  const [committedWordCount, setCommittedWordCount] = useState(defaults.wordCount);
  const [separator, setSeparator] = useState<GeneratorSettings["separator"]>(defaults.separator);
  const [capitalize, setCapitalize] = useState(defaults.capitalize);
  const [includeNumber, setIncludeNumber] = useState(defaults.includeNumber);

  const [result, setResult] = useState("");
  const [revealed, setRevealed] = useState(true);

  const generate = useCallback((): string => {
    const value =
      mode === "password"
        ? generatePassword({
            length: committedLength,
            ...classes,
            symbolSet,
            excludeAmbiguous,
          })
        : generatePassphrase({
            wordCount: committedWordCount,
            separator,
            capitalize,
            includeNumber,
          });
    setResult(value);
    return value;
  }, [
    mode,
    committedLength,
    classes,
    symbolSet,
    excludeAmbiguous,
    committedWordCount,
    separator,
    capitalize,
    includeNumber,
  ]);

  // Regenerate immediately when any committed option changes.
  useEffect(() => {
    generate();
  }, [generate]);

  // Settings persist per-client (localStorage) — hydrate after mount so we
  // never read browser storage during render. Generated values are never
  // persisted; only this configuration is.
  const [settingsHydrated, setSettingsHydrated] = useState(false);
  useEffect(() => {
    const saved = loadGeneratorSettings();
    if (saved) {
      setMode(saved.mode);
      setLength(saved.length);
      setCommittedLength(saved.length);
      setClasses({
        lowercase: saved.lowercase,
        uppercase: saved.uppercase,
        digits: saved.digits,
        symbols: saved.symbols,
      });
      setSymbolSet(saved.symbolSet);
      setExcludeAmbiguous(saved.excludeAmbiguous);
      setWordCount(saved.wordCount);
      setCommittedWordCount(saved.wordCount);
      setSeparator(saved.separator);
      setCapitalize(saved.capitalize);
      setIncludeNumber(saved.includeNumber);
    }
    setSettingsHydrated(true);
  }, []);

  useEffect(() => {
    if (!settingsHydrated) {
      return;
    }
    saveGeneratorSettings({
      mode,
      length: committedLength,
      lowercase: classes.lowercase,
      uppercase: classes.uppercase,
      digits: classes.digits,
      symbols: classes.symbols,
      symbolSet,
      excludeAmbiguous,
      wordCount: committedWordCount,
      separator,
      capitalize,
      includeNumber,
    });
  }, [
    settingsHydrated,
    mode,
    committedLength,
    classes,
    symbolSet,
    excludeAmbiguous,
    committedWordCount,
    separator,
    capitalize,
    includeNumber,
  ]);

  // Session history is in-memory only — clear it the moment the vault locks.
  const { isUnlocked } = useVaultKey();
  const wasUnlocked = useRef(isUnlocked);
  useEffect(() => {
    if (wasUnlocked.current && !isUnlocked) {
      clearGeneratorHistory();
    }
    wasUnlocked.current = isUnlocked;
  }, [isUnlocked]);

  const bits =
    mode === "password"
      ? passwordEntropyBits({ length: committedLength, ...classes, symbolSet, excludeAmbiguous })
      : passphraseEntropyBits({ wordCount: committedWordCount, includeNumber });

  function handleRegenerate() {
    recordGeneration(generate());
  }

  function handleUse() {
    if (!result) {
      return;
    }
    recordGeneration(result);
    onUse?.(result);
  }

  function toggleClass(key: keyof CharacterClasses, next: boolean) {
    if (!next && Object.values(classes).filter(Boolean).length === 1) {
      toastManager.add({ title: "At least one character class must stay on", type: "warning" });
      return;
    }
    setClasses((previous) => ({ ...previous, [key]: next }));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl border bg-muted/30 p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="min-h-7 flex-1 break-all leading-7" aria-live="polite">
            {revealed ? (
              <TintedResult value={result} mode={mode} />
            ) : (
              "•".repeat(Math.min(result.length, 32))
            )}
          </p>
          <div className="flex shrink-0 items-center gap-0.5">
            <Tooltip>
              <TooltipTrigger
                type="button"
                aria-label={revealed ? "Hide result" : "Reveal result"}
                aria-pressed={revealed}
                className={buttonVariants({ variant: "ghost", size: "icon" })}
                onClick={() => setRevealed((previous) => !previous)}
              >
                {revealed ? <IconEyeOff /> : <IconEye />}
              </TooltipTrigger>
              <TooltipPopup>{revealed ? "Hide" : "Reveal"}</TooltipPopup>
            </Tooltip>
            <CopyButton value={result} variant="ghost" size="icon" />
            <Tooltip>
              <TooltipTrigger
                type="button"
                aria-label="Regenerate"
                className={buttonVariants({ variant: "ghost", size: "icon" })}
                onClick={handleRegenerate}
              >
                <IconRefresh />
              </TooltipTrigger>
              <TooltipPopup>Regenerate</TooltipPopup>
            </Tooltip>
          </div>
        </div>
        <StrengthMeter bits={bits} />
      </div>

      <Tabs value={mode} onValueChange={(value) => setMode(value as GeneratorMode)}>
        <TabsList className="w-full">
          <TabsTab value="password">Password</TabsTab>
          <TabsTab value="passphrase">Passphrase</TabsTab>
        </TabsList>

        <TabsPanel value="password" className="flex flex-col gap-3 pt-3">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-medium text-sm">Length</span>
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs tabular-nums">
                {length}
              </span>
            </div>
            <Slider
              value={[length]}
              min={8}
              max={64}
              aria-label="Password length"
              onValueChange={(value) => setLength(sliderValue(value))}
              onValueCommitted={(value) => setCommittedLength(sliderValue(value))}
            />
          </div>

          <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
            <OptionSwitch
              label="Lowercase (a-z)"
              checked={classes.lowercase}
              onCheckedChange={(next) => toggleClass("lowercase", next)}
            />
            <OptionSwitch
              label="Uppercase (A-Z)"
              checked={classes.uppercase}
              onCheckedChange={(next) => toggleClass("uppercase", next)}
            />
            <OptionSwitch
              label="Numbers (0-9)"
              checked={classes.digits}
              onCheckedChange={(next) => toggleClass("digits", next)}
            />
            <OptionSwitch
              label="Symbols (!@#$…)"
              checked={classes.symbols}
              onCheckedChange={(next) => toggleClass("symbols", next)}
            />
            <OptionSwitch
              label="Exclude ambiguous"
              checked={excludeAmbiguous}
              tooltip="Removes characters that are easy to misread: 0, O, o, l, 1, I"
              className="sm:col-span-2"
              onCheckedChange={setExcludeAmbiguous}
            />
          </div>

          {classes.symbols && (
            <OptionSwitch
              label="Extended symbols"
              checked={symbolSet === "extended"}
              tooltip="Adds brackets and punctuation for more entropy per character."
              onCheckedChange={(next) => setSymbolSet(next ? "extended" : "safe")}
            />
          )}
        </TabsPanel>

        <TabsPanel value="passphrase" className="flex flex-col gap-3 pt-3">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-medium text-sm">Words</span>
              <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs tabular-nums">
                {wordCount}
              </span>
            </div>
            <Slider
              value={[wordCount]}
              min={4}
              max={10}
              aria-label="Number of words"
              onValueChange={(value) => setWordCount(sliderValue(value))}
              onValueCommitted={(value) => setCommittedWordCount(sliderValue(value))}
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="font-medium text-sm">Separator</span>
            <Select
              items={SEPARATOR_OPTIONS}
              value={separator}
              onValueChange={(value) => setSeparator(value as GeneratorSettings["separator"])}
            >
              <SelectTrigger className="w-40" aria-label="Word separator">
                <SelectValue />
              </SelectTrigger>
              <SelectPopup>
                {SEPARATOR_OPTIONS.map((option) => (
                  <SelectItem key={option.label} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
            <OptionSwitch
              label="Capitalize words"
              checked={capitalize}
              tooltip="Uppercases each word's first letter. Cosmetic only — adds no entropy."
              onCheckedChange={setCapitalize}
            />
            <OptionSwitch
              label="Include number"
              checked={includeNumber}
              tooltip="Appends a random digit to a random word — adds ≈ 3.3 bits of entropy."
              onCheckedChange={setIncludeNumber}
            />
          </div>
        </TabsPanel>
      </Tabs>

      {onUse && (
        <Button type="button" disabled={!result} onClick={handleUse}>
          Use this password
        </Button>
      )}

      <GeneratorHistory />
    </div>
  );
}

/** Base UI slider callbacks can deliver a bare number or an array of thumb values. */
function sliderValue(value: number | readonly number[]): number {
  return typeof value === "number" ? value : (value[0] ?? 0);
}

interface OptionSwitchProps {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  tooltip?: string;
  className?: string;
}

function OptionSwitch({ label, checked, onCheckedChange, tooltip, className }: OptionSwitchProps) {
  return (
    <div className={cn("flex items-center justify-between gap-2 py-1", className)}>
      <span className="flex items-center gap-1 text-muted-foreground text-sm">
        {label}
        {tooltip && (
          <Tooltip>
            <TooltipTrigger
              type="button"
              aria-label={`About ${label}`}
              className="text-muted-foreground/60 transition-colors hover:text-foreground"
            >
              <IconHelpCircle className="size-3.5" />
            </TooltipTrigger>
            <TooltipPopup>{tooltip}</TooltipPopup>
          </Tooltip>
        )}
      </span>
      <Switch checked={checked} aria-label={label} onCheckedChange={onCheckedChange} />
    </div>
  );
}

/** Optional character-class tinting for the password-mode result. */
function TintedResult({ value, mode }: { value: string; mode: GeneratorMode }) {
  if (mode !== "password" || !value) {
    return <>{value}</>;
  }
  return (
    <>
      {[...value].map((character, index) => {
        let className: string | undefined;
        if (/[0-9]/.test(character)) {
          className = "text-warning tabular-nums";
        } else if (!/[a-zA-Z]/.test(character)) {
          className = "text-info";
        }
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: characters repeat within a password, so the index disambiguates
          <span key={`${character}-${index}`} className={className}>
            {character}
          </span>
        );
      })}
    </>
  );
}
