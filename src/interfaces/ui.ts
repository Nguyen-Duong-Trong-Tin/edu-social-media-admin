import type { Component } from 'vue';

export interface IColumn {
  key: string;
  label: string;
  // The field to sort by, when the API can
  sortBy?: string;
  class?: string;
}

export interface IRowAction {
  label: string;
  icon?: Component;
  // Not shown to whoever lacks it
  permission?: string;
  isHidden?: boolean;
  isDangerous?: boolean;
  onSelect: () => void;
}

export interface ITab {
  key: string;
  label: string;
  // Any of them is enough
  permissions?: readonly string[];
  count?: number | null;
}

export interface IOption {
  value: string;
  label: string;
}

export interface IRemoteOption {
  id: number;
  label: string;
  subtitle?: string | null;
  avatar?: string | null;
}
