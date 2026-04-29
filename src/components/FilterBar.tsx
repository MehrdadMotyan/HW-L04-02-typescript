import { useState, useEffect, type ChangeEvent } from "react";
import type { ProjectFilters, PriorityValue } from "../types";

interface FilterBarProps {
  currentFilters: ProjectFilters;
  onFilterChange: (filters: ProjectFilters) => void;
}

const priorities: { label: string; value?: PriorityValue; color: string }[] = [
  { label: "All", color: "bg-gray-200 text-gray-700" },
  { label: "Low", value: "low", color: "bg-green-100 text-green-700" },
  { label: "Medium", value: "medium", color: "bg-yellow-100 text-yellow-700" },
  { label: "High", value: "high", color: "bg-red-100 text-red-700" },
];

const FilterBar = ({ currentFilters, onFilterChange }: FilterBarProps) => {
  const [search, setSearch] = useState(currentFilters.search ?? "");
  const [priority, setPriority] = useState<PriorityValue | undefined>(
    currentFilters.priority
  );

  useEffect(() => {
    setSearch(currentFilters.search ?? "");
    setPriority(currentFilters.priority);
  }, [currentFilters]);

  function updateFilters<Key extends keyof ProjectFilters>(
    key: Key,
    value: ProjectFilters[Key] | ""
  ) {
    const newFilters: ProjectFilters = { ...currentFilters };

    if (value === "" || value === undefined) {
      delete newFilters[key];
    } else {
      newFilters[key] = value;
    }

    onFilterChange(newFilters);
  }

  const handleSearch = (value: string) => {
    setSearch(value);
    updateFilters("search", value === "" ? "" : value);
  };

  const handlePriority = (value: PriorityValue | undefined) => {
    setPriority(value);
    updateFilters("priority", value ?? "");
  };

  return (
    <div className="flex flex-col gap-3 mb-4">

      <input
        type="text"
        placeholder="Search projects..."
        value={search}
        onChange={(e) => handleSearch(e.target.value)}
        className="border p-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      <div className="flex gap-2 flex-wrap">
        {priorities.map((item) => {
          const isActive = priority === item.value;

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => handlePriority(item.value)}
              className={`
                px-3 py-1 rounded-full text-sm font-medium transition
                ${item.color}
                ${isActive ? "ring-2 ring-blue-500 scale-105" : "opacity-80 hover:opacity-100"}
              `}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FilterBar;
