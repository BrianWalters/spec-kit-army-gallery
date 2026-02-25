export interface FormField {
  name: string;
  label: string;
  type: string;
  value?: string;
  attr?: Record<string, string>;
  help?: string;
  options?: { value: string; label: string }[];
}
