import React, { useMemo } from 'react';
import { MARKET_CARDS } from '../data/cards';
import { createHouseholdOnlyItems, EQUIP_ITEMS } from '../data/items';
import { EquipGroup, EquipId } from '../types/game';

interface AvailableItemsPanelProps {
  availableItems: Record<EquipId, boolean>;
  onChange: (nextItems: Record<EquipId, boolean>) => void;
  persistentHint?: boolean;
}

const EQUIP_GROUPS: EquipGroup[] = [
  'Clothing & Attire',
  'Room & Furniture',
  'Restraints & Bondage',
  'Sensory, Temperature & Kitchen',
  'Impact & Clamps',
  'Vibrators, Toys & Lubricants',
  'Diapers & ABDL Gear',
];

const GROUP_ACCENTS: Record<EquipGroup, string> = {
  'Clothing & Attire': 'text-[var(--theme-gold-text)]',
  'Room & Furniture': 'text-[var(--theme-accent-text)]',
  'Restraints & Bondage': 'text-[var(--theme-violet-text)]',
  'Sensory, Temperature & Kitchen': 'text-[var(--theme-sky-text)]',
  'Impact & Clamps': 'text-[var(--theme-rose-text)]',
  'Vibrators, Toys & Lubricants': 'text-[var(--theme-copper-text)]',
  'Diapers & ABDL Gear': 'text-[var(--theme-sky-text)]',
};

export const AvailableItemsPanel: React.FC<AvailableItemsPanelProps> = ({
  availableItems,
  onChange,
  persistentHint = false,
}) => {
  const itemUsageCounts = useMemo(() => {
    const counts = {} as Record<EquipId, number>;
    for (const item of EQUIP_ITEMS) counts[item.id] = 0;
    for (const card of MARKET_CARDS) {
      if (!card.requiredItems) continue;
      for (const req of card.requiredItems) {
        counts[req] = (counts[req] ?? 0) + 1;
      }
    }
    return counts;
  }, []);

  const enabledCount = useMemo(
    () => EQUIP_ITEMS.filter((it) => availableItems[it.id] !== false).length,
    [availableItems]
  );

  const toggleEquipItem = (itemId: EquipId) => {
    onChange({
      ...availableItems,
      [itemId]: availableItems[itemId] === false,
    });
  };

  const setGroupAll = (group: EquipGroup, value: boolean) => {
    const next = { ...availableItems };
    for (const item of EQUIP_ITEMS) {
      if (item.group === group) next[item.id] = value;
    }
    onChange(next);
  };

  const enableAllEquipment = () => {
    const allOn = EQUIP_ITEMS.reduce(
      (acc, item) => {
        acc[item.id] = true;
        return acc;
      },
      {} as Record<EquipId, boolean>
    );
    onChange(allOn);
  };

  const clearAllEquipment = () => {
    const allOff = EQUIP_ITEMS.reduce(
      (acc, item) => {
        acc[item.id] = false;
        return acc;
      },
      {} as Record<EquipId, boolean>
    );
    onChange(allOff);
  };

  const setHouseholdOnlyEquipment = () => {
    onChange(createHouseholdOnlyItems());
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--theme-heading)]">
            Available Items &amp; Props ({enabledCount} / {EQUIP_ITEMS.length}{' '}
            active)
          </h2>
          <p className="text-xs text-[var(--theme-text-muted)] mt-1">
            {persistentHint
              ? 'Saved automatically to this device — set your available toys, restraints, kitchen items, and room props once and they stay saved every time you open the app.'
              : 'Every single item is toggled individually. Cards needing any unchecked item are excluded.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={setHouseholdOnlyEquipment}
            className="px-3 py-1.5 rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border)] hover:border-[#F4C653] text-xs font-medium text-[var(--theme-text)] transition-colors whitespace-nowrap shrink-0"
          >
            Household Basics Only
          </button>
          <button
            type="button"
            onClick={enableAllEquipment}
            className="px-3 py-1.5 rounded-lg bg-[var(--theme-card-active-bg)] border border-[#FB923C]/60 hover:border-[#FB923C] text-xs font-semibold text-[var(--theme-copper-text)] transition-colors whitespace-nowrap shrink-0"
          >
            Enable All
          </button>
          <button
            type="button"
            onClick={clearAllEquipment}
            className="px-3 py-1.5 rounded-lg bg-[var(--theme-card-bg)] border border-[var(--theme-border)] hover:border-[var(--theme-border-strong)] text-xs font-medium text-[var(--theme-text-soft)] transition-colors whitespace-nowrap shrink-0"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {EQUIP_GROUPS.map((group) => {
          const items = EQUIP_ITEMS.filter((it) => it.group === group);
          const groupOnCount = items.filter(
            (it) => availableItems[it.id] !== false
          ).length;
          const allGroupOn = groupOnCount === items.length;

          return (
            <div
              key={group}
              className="rounded-xl felt-inset border border-[var(--theme-border)] p-4"
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className={`text-xs font-semibold ${GROUP_ACCENTS[group]}`}>
                  {group}{' '}
                  <span className="font-mono-tabular text-[var(--theme-text-soft)] font-normal">
                    ({groupOnCount}/{items.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setGroupAll(group, !allGroupOn)}
                  className="text-[11px] font-medium text-[var(--theme-text-muted)] hover:text-[var(--theme-accent-text)] underline underline-offset-2 whitespace-nowrap shrink-0"
                >
                  {allGroupOn ? 'Turn Group Off' : 'Turn Group On'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {items.map((item) => {
                  const on = availableItems[item.id] !== false;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="switch"
                      aria-checked={on}
                      onClick={() => toggleEquipItem(item.id)}
                      className={`text-left p-3 rounded-xl border transition-colors ${
                        on
                          ? 'bg-[var(--theme-card-active-bg)] border-[#FB923C]/70 text-[var(--theme-text)] shadow-sm'
                          : 'bg-[var(--theme-card-bg)] border-[var(--theme-border)] text-[var(--theme-text-soft)] hover:border-[var(--theme-border-strong)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="text-xs font-semibold">
                          {item.label}
                        </span>
                        <span
                          className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                            on
                              ? 'text-[var(--theme-copper-text)]'
                              : 'text-[var(--theme-text-soft)]'
                          }`}
                        >
                          {on
                            ? `Have · ${itemUsageCounts[item.id]}`
                            : 'Off'}
                        </span>
                      </div>
                      <p className="text-[11px] leading-snug opacity-85">
                        {item.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
