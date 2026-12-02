import * as React from 'react'
import { useDataViewContext } from './DataView'
import { Button } from '../button'
import { Select } from '../form-advanced'
import { Input } from '../input'
import { InputDate } from '../date-time-picker'
import { Icon } from '../../../lib/icon/engine'
import type { FilterNode, FilterGroup, FilterRule, FilterOperator } from '@deweb/dev-kit'

export interface DataViewFilterProps {
  schema?: any; // The DataViewSchema
  value?: FilterNode;
  onChange: (newNode: FilterNode | undefined) => void;
}

// Generate unique ID
const genId = () => Math.random().toString(36).substring(2, 9);

export function DataViewFilter({ schema, value, onChange }: DataViewFilterProps) {
  const defaultNode = React.useMemo(() => {
    return {
      type: 'group' as const,
      id: genId(),
      logicalOperator: 'AND' as const,
      children: []
    };
  }, []);

  const currentNode = value || defaultNode;

  return (
    <div className="w-full flex flex-col gap-4">
      <FilterGroupNode
        node={currentNode as FilterGroup}
        onChange={onChange}
        schema={schema}
        isRoot
      />
    </div>
  );
}

function FilterGroupNode({
  node,
  onChange,
  schema,
  isRoot,
  depth = 0
}: {
  node: FilterGroup,
  onChange: (newNode: FilterNode | undefined) => void,
  schema: any,
  isRoot?: boolean,
  depth?: number
}) {
  const updateNode = (newChildren: FilterNode[]) => {
    onChange({ ...node, children: newChildren });
  };

  const updateChild = (id: string, newChild: FilterNode | undefined) => {
    if (newChild === undefined) {
      updateNode(node.children.filter(c => c.id !== id));
    } else {
      updateNode(node.children.map(c => c.id === id ? newChild : c));
    }
  };

  const addRule = () => {
    const firstField = schema?.fields?.[0]?.id || '';
    updateNode([...node.children, { type: 'rule', id: genId(), field: firstField, operator: '=', value: '' }]);
  };

  const addGroup = () => {
    updateNode([...node.children, { type: 'group', id: genId(), logicalOperator: 'AND', children: [] }]);
  };

  const [draggedId, setDraggedId] = React.useState<string | null>(null);
  const [dragOverId, setDragOverId] = React.useState<string | null>(null);
  const [dropPosition, setDropPosition] = React.useState<'before' | 'after' | null>(null);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedId(id);
    e.stopPropagation();
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    e.stopPropagation();
    
    if (draggedId === targetId) return;
    
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const isAfter = (e.clientY - rect.top) > (rect.height / 2);
    setDragOverId(targetId);
    setDropPosition(isAfter ? 'after' : 'before');
  };

  const handleDragLeave = () => {
    setDragOverId(null);
    setDropPosition(null);
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const sourceId = e.dataTransfer.getData('text/plain');
    setDragOverId(null);
    setDropPosition(null);
    setDraggedId(null);

    if (!sourceId || sourceId === targetId) return;

    const sourceIndex = node.children.findIndex(c => c.id === sourceId);
    const targetIndex = node.children.findIndex(c => c.id === targetId);

    if (sourceIndex >= 0 && targetIndex >= 0) {
      const newChildren = [...node.children];
      const [movedItem] = newChildren.splice(sourceIndex, 1);
      
      const newTargetIndex = newChildren.findIndex(c => c.id === targetId);
      const insertIndex = dropPosition === 'after' ? newTargetIndex + 1 : newTargetIndex;
      
      newChildren.splice(insertIndex, 0, movedItem);
      updateNode(newChildren);
    }
  };

  return (
    <div className={`relative flex flex-col gap-3 ${!isRoot ? 'p-4 rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-input)]/30' : ''}`}>
      {isRoot && (
        <>
          {/* Left Bracket */}
          <div className="absolute -left-4 top-[15px] bottom-[14px] w-4 border-l border-t border-b border-[color:var(--color-border)] rounded-l-lg pointer-events-none z-0"></div>
          {/* Right Bracket */}
          <div className="absolute -right-4 top-[15px] bottom-[14px] w-4 border-r border-t border-b border-[color:var(--color-border)] rounded-r-lg pointer-events-none z-0"></div>
        </>
      )}
      <div className="flex items-center gap-2 min-h-[30px] relative z-10">
        <div className="flex-1 h-px bg-[color:var(--color-border)]"></div>
        
        {node.children.length > 1 && (
          <Select
            size="sm"
            className="min-w-[200px]"
            value={node.logicalOperator}
            onChange={(val) => onChange({ ...node, logicalOperator: val as 'AND' | 'OR' })}
            options={[
              { value: 'AND', name: 'Semua Kondisi (AND)' },
              { value: 'OR', name: 'Salah Satu Kondisi (OR)' }
            ]}
          />
        )}
        
        {!isRoot && (
          <Button variant="ghost" size="icon-sm" onClick={() => onChange(undefined)} className="text-[color:var(--color-danger)]">
            <Icon name="trash" size={14} />
          </Button>
        )}
      </div>

      {node.children.length === 0 && (
        <div className="flex flex-col items-center justify-center py-6 text-center text-[color:var(--color-muted-foreground)]  rounded-lg bg-[color:var(--color-secondary)]/10">
          <Icon name="filter" size={24} className="mb-2 opacity-50" />
          <span className="text-[13px] font-medium text-[color:var(--color-foreground)]">Belum ada kondisi filter</span>
          <span className="text-xs mt-1">Klik tombol di bawah untuk mulai menambahkan kondisi pencarian Anda.</span>
        </div>
      )}

      {node.children.length > 0 && (
        <div className="flex flex-col gap-3">
          {node.children.map(child => {
            const isDragging = draggedId === child.id;
            const isDragOver = dragOverId === child.id;
            return (
              <div
                key={child.id}
                draggable
                onDragStart={(e) => handleDragStart(e, child.id)}
                onDragOver={(e) => handleDragOver(e, child.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, child.id)}
                className={`flex items-start gap-2 relative transition-opacity ${isDragging ? 'opacity-50' : ''} ${isDragOver && dropPosition === 'before' ? 'before:absolute before:-top-1.5 before:left-0 before:right-0 before:h-0.5 before:bg-[color:var(--color-primary)] before:rounded-full before:z-10' : ''} ${isDragOver && dropPosition === 'after' ? 'after:absolute after:-bottom-1.5 after:left-0 after:right-0 after:h-0.5 after:bg-[color:var(--color-primary)] after:rounded-full after:z-10' : ''}`}
              >
                <div className="pt-2 cursor-move opacity-50 hover:opacity-100 shrink-0 text-[color:var(--color-text-color)]">
                  <Icon name="gripVertical" size={14} />
                </div>
                <div className="flex-1 w-full min-w-0">
                  {child.type === 'group'
                    ? <FilterGroupNode node={child} onChange={(c) => updateChild(child.id, c)} schema={schema} depth={depth + 1} />
                    : <FilterRuleNode node={child} onChange={(c) => updateChild(child.id, c)} schema={schema} />}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-4 mt-1">
        <div className="h-px flex-1 bg-[color:var(--color-border)]"></div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[color:var(--color-text-color)]">Tambahkan</span>
          <Button variant="soft" size="xs" onClick={addRule} className="gap-1.5">
            Kondisi
          </Button>
          {depth < 3 && (
            <>
              <span className="text-xs font-medium text-[color:var(--color-text-color)]">atau buat </span>
              <Button variant="soft" size="xs" onClick={addGroup} className="gap-1.5">
                Grup
              </Button>
            </>
          )}
        </div>
        <div className="h-px flex-1 bg-[color:var(--color-border)]"></div>
      </div>
    </div>
  );
}

function FilterRuleNode({
  node,
  onChange,
  schema
}: {
  node: FilterRule,
  onChange: (newNode: FilterNode | undefined) => void,
  schema: any
}) {
  const fields = schema?.fields || [];
  const fieldOptions = fields.filter((f: any) => f.filterable !== false).map((f: any) => ({ value: f.id, name: f.label }));

  const currentField = fields.find((f: any) => f.id === node.field);

  let operatorOptions = [
    { value: '=', name: 'Sama Dengan (=)' },
    { value: '!=', name: 'Tidak Sama (!=)' },
    { value: 'ilike', name: 'Mengandung' },
    { value: 'not ilike', name: 'Tidak Mengandung' },
  ];

  if (currentField?.type === 'number' || currentField?.type === 'date') {
    operatorOptions = [
      { value: '=', name: 'Sama Dengan (=)' },
      { value: '!=', name: 'Tidak Sama (!=)' },
      { value: '>', name: 'Lebih Dari (>)' },
      { value: '<', name: 'Kurang Dari (<)' },
      { value: '>=', name: 'Lebih atau Sama (>=)' },
      { value: '<=', name: 'Kurang atau Sama (<=)' },
      { value: 'between', name: 'Antara (Between)' },
    ];
  } else if (currentField?.type === 'enum') {
    operatorOptions = [
      { value: '=', name: 'Adalah (=)' },
      { value: '!=', name: 'Bukan (!=)' },
    ];
  }

  return (
    <div className="flex flex-col gap-2 w-full relative pr-8">
      <div className="flex flex-wrap items-center gap-2">
        <Select
          size="sm"
          className="flex-[1.5] min-w-[160px]"
          value={node.field}
          onChange={(val) => onChange({ ...node, field: val, operator: '=', value: '' })}
          options={fieldOptions}
        />
        <Select
          size="sm"
          className="flex-[2] min-w-[190px]"
          value={node.operator}
          onChange={(val) => onChange({ ...node, operator: val as FilterOperator })}
          options={operatorOptions}
        />

        {node.operator !== 'between' && (
          currentField?.type === 'enum' ? (
            <Select
              size="sm"
              className="flex-[2] min-w-[160px]"
              value={node.value}
              onChange={(val) => onChange({ ...node, value: val })}
              options={(currentField.options || []).map((o: any) => ({ value: o.value, name: o.label || o.name }))}
            />
          ) : (
            <div className="flex-[2] min-w-[150px]">
              {currentField?.type === 'date' ? (
                <InputDate
                  size="sm"
                  className="w-full"
                  value={node.value ? new Date(node.value) : null}
                  onChange={(d) => {
                    const str = d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '';
                    onChange({ ...node, value: str });
                  }}
                  placeholder="Nilai..."
                />
              ) : (
                <Input
                  size="sm"
                  className="w-full"
                  type={currentField?.type === 'number' ? 'number' : 'text'}
                  value={node.value}
                  onChange={(e) => {
                    let val: any = e.target.value;
                    if (currentField?.type === 'number' && val !== '') {
                      val = Number(val);
                    }
                    onChange({ ...node, value: val });
                  }}
                  placeholder="Nilai..."
                />
              )}
            </div>
          )
        )}
      </div>

      {node.operator === 'between' && (
        <div className="flex flex-wrap sm:flex-nowrap gap-2 w-full mt-1">
          {currentField?.type === 'date' ? (
            <>
              <InputDate
                size="sm"
                className="flex-1 min-w-[160px]"
                value={Array.isArray(node.value) && node.value[0] ? new Date(node.value[0]) : null}
                onChange={(d) => {
                  const str = d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '';
                  onChange({ ...node, value: [str, Array.isArray(node.value) ? node.value[1] : ''] });
                }}
                placeholder="Min..."
              />
              <InputDate
                size="sm"
                className="flex-1 min-w-[160px]"
                value={Array.isArray(node.value) && node.value[1] ? new Date(node.value[1]) : null}
                onChange={(d) => {
                  const str = d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : '';
                  onChange({ ...node, value: [Array.isArray(node.value) ? node.value[0] : '', str] });
                }}
                placeholder="Max..."
              />
            </>
          ) : (
            <>
              <Input
                size="sm"
                className="flex-1 min-w-[160px]"
                type={currentField?.type === 'number' ? 'number' : 'text'}
                value={Array.isArray(node.value) ? node.value[0] : ''}
                onChange={(e) => {
                  let val: any = e.target.value;
                  if (currentField?.type === 'number' && val !== '') val = Number(val);
                  onChange({ ...node, value: [val, Array.isArray(node.value) ? node.value[1] : ''] });
                }}
                placeholder="Min..."
              />
              <span className="text-[color:var(--color-muted-foreground)] font-medium mt-1.5 px-2">-</span>
              <Input
                size="sm"
                className="flex-1 min-w-[160px]"
                type={currentField?.type === 'number' ? 'number' : 'text'}
                value={Array.isArray(node.value) ? node.value[1] : ''}
                onChange={(e) => {
                  let val: any = e.target.value;
                  if (currentField?.type === 'number' && val !== '') val = Number(val);
                  onChange({ ...node, value: [Array.isArray(node.value) ? node.value[0] : '', val] });
                }}
                placeholder="Max..."
              />
            </>
          )}
        </div>
      )}

      <Button variant="ghost" size="icon-sm" onClick={() => onChange(undefined)} className="absolute top-0 right-0 text-[color:var(--color-danger)]">
        <Icon name="trash" size={14} />
      </Button>
    </div>
  );
}
