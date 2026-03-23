import { Component, input } from '@angular/core';

interface ColumnDefinition {
  readonly key: string;
  readonly label: string;
}

type RowData = Record<string, string | number | boolean>;

@Component({
  selector: 'shared-ui-data-table',
  imports: [],
  templateUrl: './data-table.html',
  styleUrl: './data-table.css',
})
export class DataTable {
  columns = input.required<readonly ColumnDefinition[]>();
  rows = input.required<readonly RowData[]>();

  getCellValue(row: RowData, key: string): string {
    const value = row[key];
    if (value === undefined) {
      return '';
    }
    return String(value);
  }
}
