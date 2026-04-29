export const saveData = (key: string, value: unknown): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving data for key "${key}":`, error);
  }
};

export const loadData = <T = unknown>(key: string): T | null => {
  try {
    const data = localStorage.getItem(key);
    return data ? (JSON.parse(data) as T) : null;
  } catch (error) {
    console.error(`Error loading data for key "${key}":`, error);
    return null;
  }
};

export const loadDataWithDefault = <T>(key: string, defaultValue: T): T => {
  const data = loadData<T>(key);
  return data ?? defaultValue;
};
