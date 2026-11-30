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
  'Clothing & Attire': 'text-[#FDE68A]',
  'Room & Furniture': 'text-[#F4C653]',
  'Restraints & Bondage': 'text-[#F0ABFC]',
  'Sensory, Temperature & Kitchen': 'text-[#7DD3FC]',
  'Impact & Clamps': 'text-[#FDA4AF]',
  'Vibrators, Toys & Lubricants': 'text-[#6EE7B7]',
  'Diapers & ABDL Gear': 'text-[#93C5FD]',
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
          <h2 className="font-display text-xl font-semibold text-[#FDF8F0]">
            Available Items &amp; Props ({enabledCount} / {EQUIP_ITEMS.length}{' '}
            active)
          </h2>
          <p className="text-xs text-[#CFE2DA] mt-1">
            {persistentHint
              ? 'Saved automatically to this device — set your available toys, restraints, kitchen items, and room props once and they stay saved every time you open the app.'
              : 'Every single item is toggled individually. Cards needing any unchecked item are excluded.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={setHouseholdOnlyEquipment}
            className="px-3 py-1.5 rounded-lg bg-[#0C2A21] border border-white/15 hover:border-[#F4C653]/50 text-xs font-medium text-[#FDF8F0] transition-colors whitespace-nowrap shrink-0"
          >
            Household Basics Only
          </button>
          <button
            type="button"
            onClick={enableAllEquipment}
            className="px-3 py-1.5 rounded-lg bg-[#124234] border border-[#34D399]/50 hover:bg-[#165341] text-xs font-semibold text-[#6EE7B7] transition-colors whitespace-nowrap shrink-0"
          >
            Enable All
          </button>
          <button
            type="button"
            onClick={clearAllEquipment}
            className="px-3 py-1.5 rounded-lg bg-[#0C2A21] border border-white/15 hover:border-white/30 text-xs font-medium text-[#A8C4BA] transition-colors whitespace-nowrap shrink-0"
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
              className="rounded-xl felt-inset border border-white/15 p-4"
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className={`text-xs font-semibold ${GROUP_ACCENTS[group]}`}>
                  {group}{' '}
                  <span className="font-mono-tabular text-[#A8C4BA] font-normal">
                    ({groupOnCount}/{items.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setGroupAll(group, !allGroupOn)}
                  className="text-[11px] font-medium text-[#CFE2DA] hover:text-[#F4C653] underline underline-offset-2 whitespace-nowrap shrink-0"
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
                          ? 'bg-[#124234] border-[#34D399]/55 text-[#FDF8F0]'
                          : 'bg-[#081C16] border-white/10 text-[#89A69B] hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-0.5">
                        <span className="text-xs font-semibold">
                          {item.label}
                        </span>
                        <span
                          className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                            on ? 'text-[#6EE7B7]' : 'text-[#89A69B]'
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
